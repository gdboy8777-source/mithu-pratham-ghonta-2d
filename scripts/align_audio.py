#!/usr/bin/env python3
"""
Audio-first timing map for the Mithu film.

Runs on a GitHub Actions CPU runner (never locally). Uses the supplied narration
audio as the timing authority and the supplied script as the transcript:

  * torchaudio MMS_FA (multilingual wav2vec2 CTC forced aligner) + uroman
    romanisation of the Bengali script -> word- and character-level timestamps
  * energy-based pause detection -> pauses / breaths
  * ordered dialogue span map -> speaker turns (DIALOGUE / POV_DIALOGUE /
    WRITTEN_TEXT / NARRATION)
  * character spans -> Bengali viseme cue track for DIALOGUE spans only

Outputs (production/):
  words.json, sentence_times.json, dialogue_map.json, visemes.json,
  pauses.json, transcript.md, audio_analysis.md, alignment_report.json
"""
import argparse
import hashlib
import json
import math
import re
import sys
import time
import unicodedata
import wave
from pathlib import Path

import numpy as np
import torch
import torchaudio
import torchaudio.functional as AF

FPS = 30
SR = 16000
HOP = 320  # wav2vec2 frame hop at 16 kHz -> 20 ms
FRAME_SEC = HOP / SR

SENT_END = re.compile(r"(?<=[।?!])\s+")


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def load_script(path: Path):
    """Return cleaned full text and a list of paragraphs (title removed)."""
    raw = path.read_text(encoding="utf-8")
    paras = []
    for line in raw.splitlines():
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        s = unicodedata.normalize("NFC", s.replace("\\", "").replace("**", "").strip())
        if s:
            paras.append(s)
    return paras


def load_wav(path: Path):
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        sw = w.getsampwidth()
        n = w.getnframes()
        data = w.readframes(n)
    assert sw == 2, "expected 16-bit PCM"
    x = np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    info = {"sample_rate": sr, "channels": ch, "sample_width_bytes": sw,
            "num_samples": n, "duration_sec": n / sr}
    return x, sr, info


def detect_pauses(x, sr, thr_db=-45.0, min_dur=0.18, hop_sec=0.01):
    hop = int(sr * hop_sec)
    nwin = len(x) // hop
    frames = x[: nwin * hop].reshape(nwin, hop)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    silent = db < thr_db
    pauses = []
    start = None
    for i, s in enumerate(silent):
        if s and start is None:
            start = i
        elif not s and start is not None:
            if (i - start) * hop_sec >= min_dur:
                pauses.append((start * hop_sec, i * hop_sec))
            start = None
    if start is not None and (nwin - start) * hop_sec >= min_dur:
        pauses.append((start * hop_sec, nwin * hop_sec))
    peak = float(np.max(np.abs(x)))
    stats = {
        "peak_dbfs": 20 * math.log10(peak + 1e-12),
        "rms_dbfs": 20 * math.log10(float(np.sqrt((x ** 2).mean())) + 1e-12),
        "pause_threshold_db": thr_db,
        "pause_min_duration_sec": min_dur,
    }
    return pauses, db, stats


def romanize_words(words, uroman_obj):
    out = []
    for w in words:
        r = uroman_obj.romanize_string(w, lcode="ben")
        r = r.lower()
        r = re.sub(r"[^a-z' ]", "", r).replace(" ", "")
        out.append(r)
    return out


def compute_emission(model, wav16, device="cpu", chunk_sec=20.0, ctx_sec=2.0):
    total = wav16.shape[0]
    chunk = int(chunk_sec * SR)
    ctx = int(ctx_sec * SR)
    n_frames_total = total // HOP
    pieces = []
    pos = 0
    with torch.inference_mode():
        while pos < total:
            a = max(0, pos - ctx)
            b = min(total, pos + chunk + ctx)
            seg = torch.from_numpy(wav16[a:b]).unsqueeze(0).to(device)
            em, _ = model(seg)
            em = torch.log_softmax(em, dim=-1)[0]
            # keep frames belonging to [pos, pos+chunk)
            f0 = (pos - a) // HOP
            f1 = f0 + (min(pos + chunk, total) - pos) // HOP
            f1 = min(f1, em.shape[0])
            pieces.append(em[f0:f1].cpu())
            pos += chunk
    em = torch.cat(pieces, dim=0)
    if em.shape[0] > n_frames_total:
        em = em[:n_frames_total]
    return em


VISEME_OF = {
    "m": "CLOSED_MBP", "b": "CLOSED_MBP", "p": "CLOSED_MBP",
    "f": "FV", "v": "FV",
    "a": "OPEN_A_AA",
    "i": "WIDE_I_EE", "y": "WIDE_I_EE",
    "e": "MID_E",
    "o": "ROUND_O_U", "u": "ROUND_O_U", "w": "ROUND_O_U",
}


def char_viseme(ch, nxt):
    if ch in ("p", "b") and nxt == "h":
        return "FV" if ch == "p" else "CLOSED_MBP"
    if ch in VISEME_OF:
        return VISEME_OF[ch]
    if ch in "tdnlrszjckgqx'":
        return "TONGUE_ALVEOLAR"
    if ch == "h":
        return "OPEN_A_AA"
    return "TONGUE_ALVEOLAR"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--audio", required=True)
    ap.add_argument("--spans", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    t0 = time.time()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    paras = load_script(Path(args.script))
    spans_cfg = json.loads(Path(args.spans).read_text(encoding="utf-8"))

    # ---- build sentences & words with char offsets in a joined text ----
    joined = ""
    sentences = []
    words = []
    for pi, p in enumerate(paras):
        parts = [s.strip() for s in SENT_END.split(p) if s.strip()]
        for s in parts:
            if joined:
                joined += "\n"
            s_off = len(joined)
            joined += s
            sid = len(sentences)
            sentences.append({"id": sid, "para": pi, "text": s, "char_start": s_off,
                              "char_end": s_off + len(s), "word_ids": []})
            for m in re.finditer(r"\S+", s):
                wid = len(words)
                words.append({"id": wid, "text": m.group(0), "sentence": sid, "para": pi,
                              "char_start": s_off + m.start(), "char_end": s_off + m.end()})
                sentences[sid]["word_ids"].append(wid)

    # ---- audio ----
    audio_path = Path(args.audio)
    x, sr, info = load_wav(audio_path)
    info["sha256"] = sha256(audio_path)
    info["file"] = audio_path.name
    pauses, _, stats = detect_pauses(x, sr)
    wav = torch.from_numpy(x).unsqueeze(0)
    wav16 = AF.resample(wav, sr, SR)[0].numpy()

    # ---- romanise ----
    import uroman as ur
    u = ur.Uroman()
    romans = romanize_words([w["text"] for w in words], u)

    bundle = torchaudio.pipelines.MMS_FA
    model = bundle.get_model(with_star=False)
    model.eval()
    dictionary = bundle.get_dict(star=None)
    tokenizer = bundle.get_tokenizer()
    aligner = bundle.get_aligner()

    valid_ids = []
    valid_tokens = []
    for w, r in zip(words, romans):
        r2 = "".join(c for c in r if c in dictionary)
        w["roman"] = r2
        if r2:
            valid_ids.append(w["id"])
            valid_tokens.append(r2)

    print(f"[align] {len(words)} words, {len(valid_tokens)} alignable, "
          f"{sum(len(t) for t in valid_tokens)} chars; audio {info['duration_sec']:.2f}s", flush=True)

    emission = compute_emission(model, wav16)
    print(f"[align] emission {tuple(emission.shape)} in {time.time()-t0:.1f}s", flush=True)

    token_ids = tokenizer(valid_tokens)
    spans = aligner(emission, token_ids)
    print(f"[align] forced alignment done in {time.time()-t0:.1f}s", flush=True)

    for wid, tspans, rtxt in zip(valid_ids, spans, valid_tokens):
        w = words[wid]
        w["start"] = round(tspans[0].start * FRAME_SEC, 3)
        w["end"] = round(tspans[-1].end * FRAME_SEC, 3)
        w["score"] = round(float(np.mean([s.score for s in tspans])), 4)
        w["chars"] = [{"c": rtxt[k], "start": round(s.start * FRAME_SEC, 3),
                       "end": round(s.end * FRAME_SEC, 3)} for k, s in enumerate(tspans)]
    # fill unalignable words (punctuation-only) from neighbours
    for i, w in enumerate(words):
        if "start" not in w:
            prev_end = next((words[j]["end"] for j in range(i - 1, -1, -1) if "end" in words[j]), 0.0)
            w["start"] = w["end"] = prev_end
            w["score"] = None
            w["chars"] = []

    # ---- sentences ----
    for s in sentences:
        ws = [words[i] for i in s["word_ids"] if words[i].get("chars")]
        s["start"] = ws[0]["start"] if ws else words[s["word_ids"][0]]["start"]
        s["end"] = ws[-1]["end"] if ws else words[s["word_ids"][-1]]["end"]
        sc = [w["score"] for w in ws if w["score"] is not None]
        s["mean_score"] = round(float(np.mean(sc)), 4) if sc else None
        s["start_frame"] = int(round(s["start"] * FPS))
        s["end_frame"] = int(round(s["end"] * FPS))

    # ---- dialogue map (sequential exact-substring search) ----
    cursor = 0
    dmap = []
    for sp in spans_cfg["spans"]:
        sp = {**sp, "text": unicodedata.normalize("NFC", sp["text"])}
        idx = joined.find(sp["text"], cursor)
        if idx < 0:
            # allow sentence-join newline differences
            alt = sp["text"]
            idx = joined.replace("\n", " ").find(alt, cursor)
        if idx < 0:
            print(f"[warn] span {sp['id']} not found: {sp['text']}", file=sys.stderr)
            dmap.append({**sp, "found": False})
            continue
        end = idx + len(sp["text"])
        cursor = end
        wids = [w["id"] for w in words if w["char_start"] >= idx and w["char_end"] <= end + 1]
        ws = [words[i] for i in wids if words[i].get("chars")]
        st = ws[0]["start"] if ws else None
        en = ws[-1]["end"] if ws else None
        dmap.append({**sp, "found": True, "char_start": idx, "char_end": end, "word_ids": wids,
                     "start": st, "end": en,
                     "start_frame": int(round(st * FPS)) if st is not None else None,
                     "end_frame": int(round(en * FPS)) if en is not None else None})
    covered = set()
    for d in dmap:
        for i in d.get("word_ids", []):
            covered.add(i)
    for w in words:
        w["mode"] = "NARRATION"
        w["speaker"] = "narrator"
    for d in dmap:
        for i in d.get("word_ids", []):
            words[i]["mode"] = d["mode"]
            words[i]["speaker"] = d["speaker"]

    # ---- viseme cues for DIALOGUE spans only ----
    vis = []
    for d in dmap:
        if d.get("mode") != "DIALOGUE" or not d.get("found"):
            continue
        cues = []
        for i in d["word_ids"]:
            w = words[i]
            ch = w.get("chars", [])
            for k, c in enumerate(ch):
                nxt = ch[k + 1]["c"] if k + 1 < len(ch) else ""
                v = char_viseme(c["c"], nxt)
                f0 = int(round(c["start"] * FPS))
                f1 = max(f0 + 1, int(round(c["end"] * FPS)))
                if cues and cues[-1]["viseme"] == v and cues[-1]["end_frame"] >= f0:
                    cues[-1]["end_frame"] = max(cues[-1]["end_frame"], f1)
                else:
                    cues.append({"viseme": v, "start_frame": f0, "end_frame": f1})
            # word gap -> rest if the following word starts later than 4 frames
        # insert REST in gaps >= 4 frames
        filled = []
        for c in cues:
            if filled and c["start_frame"] - filled[-1]["end_frame"] >= 4:
                filled.append({"viseme": "REST", "start_frame": filled[-1]["end_frame"],
                               "end_frame": c["start_frame"]})
            filled.append(c)
        vis.append({"span_id": d["id"], "speaker": d["speaker"],
                    "start_frame": d["start_frame"], "end_frame": d["end_frame"], "cues": filled})

    # ---- reports ----
    low_words = [w for w in words if w["score"] is not None and w["score"] < 0.15]
    low_sents = [s for s in sentences if s["mean_score"] is not None and s["mean_score"] < 0.35]
    monotonic_ok = all(words[i]["start"] <= words[i + 1]["start"] + 1e-6 for i in range(len(words) - 1))
    report = {
        "method": "torchaudio MMS_FA forced alignment of supplied script (uroman romanisation, lcode=ben)",
        "torch": torch.__version__, "torchaudio": torchaudio.__version__,
        "num_words": len(words), "num_alignable_words": len(valid_ids),
        "num_sentences": len(sentences), "num_dialogue_spans": len(dmap),
        "spans_not_found": [d["id"] for d in dmap if not d.get("found")],
        "monotonic_word_starts": monotonic_ok,
        "first_word_start": words[0]["start"], "last_word_end": max(w["end"] for w in words),
        "audio_duration_sec": info["duration_sec"],
        "mean_word_score": round(float(np.mean([w["score"] for w in words if w["score"] is not None])), 4),
        "low_confidence_word_count": len(low_words),
        "low_confidence_sentences": [{"id": s["id"], "text": s["text"], "mean_score": s["mean_score"],
                                      "start": s["start"], "end": s["end"]} for s in low_sents],
        "runtime_sec": round(time.time() - t0, 1),
    }

    def dump(name, obj):
        (out / name).write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")

    dump("words.json", words)
    dump("sentence_times.json", [{k: s[k] for k in ("id", "para", "text", "start", "end", "start_frame",
                                                     "end_frame", "mean_score", "word_ids")} for s in sentences])
    dump("dialogue_map.json", dmap)
    dump("visemes.json", {"fps": FPS, "viseme_set": ["REST", "CLOSED_MBP", "OPEN_A_AA", "WIDE_I_EE", "MID_E",
                                                      "ROUND_O_U", "FV", "TONGUE_ALVEOLAR"], "spans": vis})
    dump("pauses.json", [{"start": round(a, 3), "end": round(b, 3), "dur": round(b - a, 3)} for a, b in pauses])
    dump("alignment_report.json", report)

    # transcript.md
    lines = ["# Transcript with measured timings", "",
             "Timing source: supplied narration audio, MMS forced alignment against the supplied script.",
             f"Audio: `{info['file']}` · {info['duration_sec']:.3f} s · {info['sample_rate']} Hz · {info['channels']} ch", "",
             "| # | start | end | frames @30 | mode/speaker | text |", "|---|---|---|---|---|---|"]
    for s in sentences:
        modes = sorted({(words[i]["mode"], words[i]["speaker"]) for i in s["word_ids"]})
        tag = "; ".join(f"{m}:{sp}" for m, sp in modes)
        lines.append(f"| {s['id']} | {s['start']:.2f} | {s['end']:.2f} | {s['start_frame']}–{s['end_frame']} | {tag} | {s['text']} |")
    (out / "transcript.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    long_p = [p for p in pauses if p[1] - p[0] >= 0.6]
    md = ["# Audio analysis", "",
          "## Source file", "",
          f"- File: `{info['file']}`", f"- SHA-256: `{info['sha256']}`",
          f"- Format: PCM {8*info['sample_width_bytes']}-bit, {info['sample_rate']} Hz, {info['channels']} channel(s)",
          f"- Duration: {info['duration_sec']:.3f} s ({int(info['duration_sec']//60)} min {info['duration_sec']%60:.2f} s) → "
          f"{math.ceil(info['duration_sec']*FPS)} frames @ {FPS} fps",
          f"- Peak: {stats['peak_dbfs']:.2f} dBFS · RMS: {stats['rms_dbfs']:.2f} dBFS",
          "- Voice: single narrator voice reads narration and all character dialogue (per storyboard §3.11).", "",
          "## Method", "",
          "- Forced alignment: torchaudio `MMS_FA` (wav2vec2 multilingual CTC) on the supplied script, romanised with `uroman` (lcode=ben).",
          "- Emissions computed in 20 s windows with 2 s context on a GitHub-hosted CPU runner.",
          "- Character-level spans are kept for viseme timing; word and sentence times are derived from them.",
          f"- Pause detection: RMS < {stats['pause_threshold_db']} dB for ≥ {stats['pause_min_duration_sec']} s.",
          "- Limitation: MMS is not a Bengali-specific phoneme aligner; romanised-character timing approximates phoneme timing. "
          "Low-confidence regions are listed in `alignment_report.json` and must be spot-checked.", "",
          "## Results", "",
          f"- Words: {report['num_words']} ({report['num_alignable_words']} alignable) · Sentences: {report['num_sentences']}",
          f"- Speech starts at {report['first_word_start']:.2f} s, ends at {report['last_word_end']:.2f} s",
          f"- Mean word confidence: {report['mean_word_score']}; low-confidence words: {report['low_confidence_word_count']}",
          f"- Monotonic word order: {report['monotonic_word_starts']}",
          f"- Dialogue spans located: {len(dmap)-len(report['spans_not_found'])}/{len(dmap)}",
          f"- Pauses ≥ 0.6 s: {len(long_p)} (all pauses ≥ 0.18 s: {len(pauses)})", ""]
    (out / "audio_analysis.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
