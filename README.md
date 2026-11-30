# মিঠু — প্রথম ঘণ্টা (code-built 2D Remotion film)

An audio-first, code-built 2D animated short of the Bengali story **"স্কুলে দেরি করে আসা ছেলেটা অলস ছিল না | প্রথম ঘণ্টা"**.

- Output: 1920 × 1080 · 16:9 · 30 fps · H.264 MP4 with the original narration
- Timing authority: the supplied narration audio (`inputs/audio/`)
- Every visual is procedural (SVG/React in Remotion). No AI-generated images and no photographs in the final frames.
- All heavy work (alignment, stills, previews, final render) runs on **GitHub Actions**.

## Repository layout
| Path | Contents |
|---|---|
| `inputs/` | Original user-supplied script, storyboard and narration audio (original filenames, never modified) |
| `production/` | Project brief, production plan, measured audio timing (`words.json`, `sentence_times.json`, `dialogue_map.json`, `visemes.json`), transcript, camera plan, shot timing, QA report |
| `research/` | Visual research notes and the reference source log (URLs only, no third-party photos) |
| `approvals/` | Character, environment and key-scene design packs with their approval history |
| `scripts/` | Pipeline scripts (forced alignment etc.) |
| `src/` | Remotion project (added at the design stage) |
| `.github/workflows/` | Remote jobs: audio analysis, design stills, previews, segmented render, final render |

## Reproduce
1. Audio timing: run the **Audio analysis** workflow (or push a change to `scripts/align_audio.py`).
2. Design stills, previews and render: see the workflows as they are added. Each one documents its inputs and outputs.

## Status
See `production/production_plan.md` (stage tracker) and `BACKUP_MANIFEST.md`.
