# Production plan & stage tracker

| Stage | Description | Status |
|---|---|---|
| 1 | Inspect supplied materials, project brief | ✅ done (`production/project_brief.md`) |
| 2 | Audio analysis and timing map (remote forced alignment) | ⏳ running on GitHub Actions |
| 3 | Bilingual (Bengali → English), one-subject-at-a-time visual research | ⏳ in progress |
| 4 | Character design pack → **user approval gate** | ⏳ |
| 5 | Environment design pack → **user approval gate** | ⏳ |
| 6 | Key-scene board → **user approval gate** | ⏳ |
| 7 | Remotion project and remote render workflows | ⏳ (repo + backup done) |
| 8 | Animation production (audio-locked shots, lip-sync on dialogue only) | blocked by gates 4–6 |
| 9 | Technical implementation / deterministic timing | blocked |
| 10 | Remote QA: stills, contact sheets, motion clips, ffprobe | blocked |
| 11 | Release: tag, GitHub Release with MP4, handover | blocked |

## Technical decisions
- Remotion (pinned version, lockfile). Characters, props and environments are React/SVG components with shared design tokens.
- 30 fps. Composition length = ceil(886.99 × 30) = 26 610 frames, plus a short tail hold if approved.
- Rendering: segmented frame ranges on parallel GitHub-hosted CPU runners (no GPU assumed), then a remote concat + mux + ffprobe check.
- Lip-sync: driven only by `production/visemes.json` for `DIALOGUE` spans. Narration, POV lines and written text never move a mouth.
