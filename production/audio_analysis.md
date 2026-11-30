# Audio analysis

## Source file

- File: `Generated Audio November 30, 2026 - 12_04PM.wav`
- SHA-256: `e59eba178ac928c8ef67c944ea34c8cd94d6baeb60ca8c12848347c90102c42a`
- Format: PCM 16-bit, 24000 Hz, 1 channel(s)
- Duration: 886.990 s (14 min 46.99 s) → 26610 frames @ 30 fps
- Peak: -0.58 dBFS · RMS: -20.22 dBFS
- Voice: single narrator voice reads narration and all character dialogue (per storyboard §3.11).

## Method

- Forced alignment: torchaudio `MMS_FA` (wav2vec2 multilingual CTC) on the supplied script, romanised with `uroman` (lcode=ben).
- Emissions computed in 20 s windows with 2 s context on a GitHub-hosted CPU runner.
- Character-level spans are kept for viseme timing; word and sentence times are derived from them.
- Pause detection: RMS < -45.0 dB for ≥ 0.18 s.
- Limitation: MMS is not a Bengali-specific phoneme aligner; romanised-character timing approximates phoneme timing. Low-confidence regions are listed in `alignment_report.json` and must be spot-checked.

## Results

- Words: 1788 (1788 alignable) · Sentences: 306
- Speech starts at 0.08 s, ends at 886.74 s
- Mean word confidence: 0.8886; low-confidence words: 0
- Monotonic word order: True
- Dialogue spans located: 36/64
- Pauses ≥ 0.6 s: 307 (all pauses ≥ 0.18 s: 449)

