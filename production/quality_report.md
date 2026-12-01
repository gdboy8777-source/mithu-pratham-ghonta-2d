# Quality report — মিঠু / প্রথম ঘণ্টা (v1.0.0)

**Deliverable:** `mithu_pratham_ghonta_1080p30.mp4` from GitHub Release
[v1.0.0](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/releases/tag/v1.0.0). The tag points to commit `96dc4ba`.

- **SHA-256:** `86da6ef378c751f7ce8233688e3b75a12fc24972363c39c50f6bc0f1e0263940` (188 747 959 bytes)
- **Remote render:**
  - Segments: [render-segments run 46518481764](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/actions/runs/46518481764), 20 parallel GitHub-hosted CPU jobs.
  - Final pass: [final-render run 46519034030](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/actions/runs/46519034030), which concatenates the segments, muxes the supplied audio, runs ffprobe and publishes the Release.
- **Validate on the release commit:** green. The validate workflow runs a typecheck, a smoke test of all 105 shots × 5 frames, and a check that the composition metadata matches the audio.
- **No local rendering:** every frame of the deliverable came from GitHub Actions.

## 1. Output specification (ffprobe)

The workflow checked these values. They were then re-checked on the MP4 downloaded back from the Release.

| Check | Required | Measured | Result |
|---|---|---|---|
| Container / video codec | MP4, H.264 | H.264 High (profile 100) | PASS |
| Resolution / aspect | 1920×1080, 16:9 | 1920×1080 | PASS |
| Frame rate | 30 fps | 30/1 (constant) | PASS |
| Pixel format | yuv420p | yuv420p | PASS |
| Frame count | 26 610 ± 1 | 26 610 packets | PASS |
| Duration | audio 886.99 s | 887.000 s video / 886.990 s audio | PASS |
| Audio | supplied narration present | AAC-LC, 24 000 Hz mono (the source rate and layout, not resampled), ~103 kb/s | PASS |
| Overall bitrate | — | 1.70 Mb/s | info |

Raw outputs: `production/qa/release_ffprobe.json` and `production/qa/release_verify.json`.

## 2. Independent checks on the released file

The file was downloaded back from the Release URL and checked outside the workflow.

1. **Hash:** the SHA-256 matches the published `SHA256SUMS.txt`.
2. **Audio integrity and sync:**
   - The audio track was decoded and cross-correlated with the original WAV, using 3 s windows at 5, 200, 440, 700 and 880 s.
   - Every window gave correlation 1.000 at **0 ms lag**. The track is the supplied narration, with no drift and no offset.
3. **Full decode:** all 26 610 frames decoded without error.
4. **Black frames:** there are 5 (frames 0–1 and 26607–26609). These are the designed fade-in and fade-out only.
5. **Segment seams:** all 19 render-segment boundaries were checked (frame differences within ±3 frames).
   - None shows a jump, duplicate or flash. The values match the surrounding motion.
   - The concat is seamless.
6. **Cut integrity:**
   - The file has 73 large frame-to-frame changes that are not on a shot boundary.
   - Each one was tested for a "flash", meaning an image that reverts to the previous one within 3 frames. There were 0.
   - All 73 are designed internal cuts: insert → MCU, the SH39 montage, cutaways.
7. **Freeze check:**
   - 17 holds of 3 s or more contain only very small changes.
   - Each was traced to its shot. They are deliberate locked frames: the clock and register inserts, the SH58 locked wide on "ঘরে কেউ কথা কইলো না", the SH73–74 meeting stillness, and the SH92 static hold.
   - None is a stalled render; every hold shows sub-pixel changes (blinks or breathing).
8. **Overview sheet:** one frame every 8 s (111 tiles). See `production/qa/final_overview_every8s.jpg`.

## 3. QA rounds (remote preview workflow)

| Round | Run | Content | Findings → fix |
|---|---|---|---|
| qa1 | 46516239390 | Mid-frame of all 105 shots, on 9 contact sheets (`qa/qa1_midframes_sheet_01..09.jpg`) | SH07 board-sum reveal clipped → reveal clip derived from board perspective (`cproj`). SH28 essay title floating above the board → placed on the board plane. SH39 clock showed 2:30 → 8:30, as in the script. SH45 Mou floating → re-staged. SH53/56/57/58 meeting close-ups framed on wall and window → re-framed on faces. seqC sir/Common close-ups cut heads → re-framed. SH83 Mou overlapping → moved. SH97–SH105 passed. |
| qa2 | 46517324167 | 16 fix stills + 5 motion clips (`qa/qa2_*.jpg`) | Fixes confirmed. Motion clips: the school establishing walk-in, classroom door/standing, the bazaar run past the stall, the stall dialogue (lip-sync), and the class-seven close. Follow-up items: door-shot push too weak, Mithu MCU headroom, Mou cutaway framing, SH92 foreground heads. |
| qa3 | 46518022675 | 5 stills (`qa/qa3_fix_stills.jpg`) | qa2 follow-ups confirmed. SH92 still partly blocked → students in that row removed for the close. |
| qa4 | 46518266001 | SH92 stills (`qa/qa4_sh92.jpg`) | Clear close on the boy at the door; passed. |

## 4. Lip-sync and speaker policy

- Mouths are driven **only** by `production/visemes.json`: 51 spans, covering the script's on-screen dialogue lines D01–D59.
- Narration (faceless mother POV) never moves a mouth.
- Written text (W01–W05) never moves a mouth. It appears as handwriting or print.
  - Example: the W05 pledge "আম্মা আর ভোর চারটায় উঠবো না।" is revealed word by word in step with the narration.
  - The final word "না" lands at 776.46 s, and the full sentence holds until the cut.
- Silent beats keep closed mouths: Sumon in SH92 and the meeting stillness.
- Blinks are procedural, so no character is frozen.
- In the stall-dialogue clip (`qa/qa2_motion_15540-15720.jpg`), mouths open only during the spoken span and close in the pauses.

## 5. Compliance with the skill

- **Audio is the timing authority.** 105 shots are anchored to aligned sentences (`production/shot_times.json`), and the composition length equals the audio frame count.
- **The script gives meaning and speaker attribution.** The storyboard was used as reference only. Only the approved story numbers appear in the film: 250×5=1250, 2000−1250=750, maths 92→96, the ledger figures, 4:00–8:30 and 8:55.
- **All visuals are code-drawn React/SVG.**
  - There are no generative-AI images and no photos in the final output.
  - Research photos were used for observation only; the URL list is in `research/`.
- **Approval gates were passed before animation:** character designs, environments and key scenes (`approvals/`).
- **Camera plan:** `production/camera_plan.md` covers all 105 shots, generated from `scripts/camera_plan.py`.
- **Backup:** the public repo is a full backup. `BACKUP_MANIFEST.md` records the input hashes and the final MP4 hash.

## 6. Known issues / limitations

1. **Audio bandwidth:**
   - The supplied narration is 24 kHz mono, and it was kept at that rate, encoded as AAC.
   - So the frequency ceiling is the source's 12 kHz. Nothing was lost relative to the input, but it is not 48 kHz stereo.
2. **Long locked holds:** some static compositions (SH58, SH73, SH74, SH100) are nearly still for 3–8 s by design, as quiet emotional beats. They may feel slow to some viewers.
3. **SH89 pledge hold:** the full pledge holds for about 0.6 s after the last spoken word, because the next narration line begins straight away at 777.2 s. The writing is fully legible during the last two words.
4. **Lip-sync style:** lip-sync uses an 8-viseme cartoon set. It is not phoneme-accurate for Bengali, and it only matches syllable timing.
5. **Wide shots:** in wide classroom frames the secondary students are simplified (seen from behind, without individual animation).

---

## v1.1.0 (audit fixes)
- Commit `de1de84`; render-segments run 46532727145 (20/20 segments OK) → final-render run 46533239304.
- Release: https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/releases/tag/v1.1.0
- MP4: H.264 1920×1080, 30 fps, yuv420p, 26,610 frames, 887.0 s, audio present (original audio, unchanged). 180,390,714 bytes.
- SHA-256 `e860ffba9fa01690886f42850dad17680033a2b5093a6e2a59a98aa17af05a68` (verified on the downloaded file).
- QA: tsc clean; dense smoke 0 problems; remote previews v11a1, v11b1, v11b2, v11c1 reviewed; frames from the released MP4 spot-checked.
- Fix status per audit item: see `production/audit_report.md` → "v1.1.0 fix status".

---

## v1.2.0 — user-reported fixes + low-level SFX

Source of issues: 7 viewer screenshots of v1.1.0 supplied by the user.

| Reported issue | Fix | Verified (preview `v12a`, mid-frame of all 105 shots) |
|---|---|---|
| Classroom back-row kids floating / standing, heads poking out behind Mithu | `BackRow` rebuilt on the real bench spans (`BACK_SEATS` 330/530/925/1550/1750), every kid seated; middle-bench kid dropped (`backDrop`) in Mithu close shots (SH35/36) | SH5, SH6, SH9, SH25, SH30, SH32, SH35, SH36, SH93, SH94, SH96, SH105 |
| Rain umbrellas floating above heads | umbrella is now a held prop (`holdR`): shaft in the right hand, canopy above the head | SH40 |
| School-exterior walkers clumped | even spacing (300 px + jitter), alternating depth, depth-sorted | SH1, SH12, SH24, SH40, SH75 |
| SH24 Mithu running through the rickshaw | Mithu's running line moved forward (ground +135) — he passes in front | SH24 |
| SH35/36 teacher's arm through a student | student removed from that seat in these shots | SH35, SH36 |
| Toy-sized tea cups | every held cup scaled 0.5 → 0.8 (sir 0.85) | SH21, SH22, SH63, SH86 |

### SFX (new)
* `scripts/make_sfx.py` — fully procedural (numpy/scipy, fixed seed): no samples, no generative audio.
* Placement from `production/env_track.json` (set on screen every 6 frames, built by `scripts/env_track.tsx`):
  classroom/meeting = room tone + ceiling fan (+ faint birds), tea stall = simmering kettle + cup clinks + street traffic (+ crickets at night),
  home = room tone + crickets/birds, school exterior = birds + distant traffic, bazaar = traffic + clinks, rain wherever rain is visible.
* Spot effects: buses (engine, horn, brake where the bus stops), school bell (SH98 / SH102), page flips (SH49), pen on paper (SH02, SH31, SH80), kettle set down.
* Level: SFX RMS ≈ −41.6 dBFS vs speech ≈ −18.6 dBFS (≈ 23 dB below), extra −6 dB ducking whenever the narrator speaks, peak ≤ −12 dBFS.
* Mix: `amix normalize=0` in `final-render.yml`; narration gain and timing untouched.

---

## v1.3.0 — quieter SFX + all remaining audit items

- Code commit `561a18a`; render-segments run 46609335193 (20/20 segments, 21/21 jobs OK) → final-render run 46609773857.
- Release: https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/releases/tag/v1.3.0
- MP4: H.264 High 1920×1080, 30 fps, yuv420p, 26,610 frames, 887.0 s; AAC 48 kHz. 188,177,646 bytes.
- SHA-256 `bbf1d7e61a09b594a7821271bd49314eb11dbf32b7939b8729d05f9d4e3f2168` (matches SHA256SUMS.txt on the downloaded file). `verify.json`: all 7 checks true.
- Audio check (decoded release vs original narration): lag 0 samples, narration gain 0.996 (unity), SFX residual −45.8 dBFS (v1.2.0: −41.4 dBFS → ≈4.4 dB quieter; ≈25–28 dB below speech), duck −6 dB under speech unchanged.
- Visual fixes: every hand-held tea cup 1.0 (user screenshot); M10 new classroom angles (SH31 OTS, SH93, SH95, SH98, SH105 crane-up); M13 SH15 eye-line; M14 missing beats (SH01, 16, 24 bag + gate, 27, 32, 34, 48, 67, 84 hand on head, 95 Sumon seated); M15 passers in SH20/38/43/60 + two new bazaar shops; m3 SH76 lace push-in; m7 SH19 side view; m8 register continuity; m9 seated parents with lowered framing.
- QA: tsc clean; dense smoke 0 problems; remote previews v13b, v13c, v13d, v13e, v13f, v13g reviewed; 9 frames from the released MP4 spot-checked.
