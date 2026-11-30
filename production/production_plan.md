# Production plan & stage tracker

| Stage | Description | Status |
|---|---|---|
| 1 | Inspect supplied materials, project brief | ✅ done (`production/project_brief.md`) |
| 2 | Audio analysis and timing map (remote forced alignment) | ✅ done — run 2 [https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/actions/runs/46496415813](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/actions/runs/46496415813): 64/64 dialogue spans, 1788 words, 306 sentences, mean word score 0.905 |
| 3 | Bilingual (Bengali → English), one-subject-at-a-time visual research | ✅ done (`research/`) |
| 4 | Character design pack → **user approval gate** | ✅ APPROVED 2026-11-30 (run [https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/actions/runs/46501276204](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/actions/runs/46501276204), commit 347cb58) |
| 5 | Environment design pack → **user approval gate** | ✅ APPROVED 2026-11-30 (run 46506547823, commit bd5ba38) |
| 6 | Key-scene board → **user approval gate** | ✅ APPROVED 2026-11-30 (KS01–KS15, run 46510924003, commit d3918fe) |
| 7 | Remotion project and remote render workflows | ✅ done (validate / preview / render-segments / final-render) |
| 8 | Animation production (audio-locked shots, lip-sync on dialogue only) | ✅ done — 105 shots, `production/camera_plan.md` |
| 9 | Technical implementation / deterministic timing | ✅ done — segmented render run 46518481764 (20 × CPU runners) |
| 10 | Remote QA: stills, contact sheets, motion clips, ffprobe | ✅ done — `production/quality_report.md` |
| 11 | Release: tag, GitHub Release with MP4, handover | ✅ done — [v1.0.0](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/releases/tag/v1.0.0), final-render run 46519034030 |

## Technical decisions
- Remotion (pinned version, lockfile). Characters, props and environments are React/SVG components with shared design tokens.
- 30 fps. Composition length = ceil(886.99 × 30) = 26 610 frames, plus a short tail hold if approved.
- Rendering: segmented frame ranges on parallel GitHub-hosted CPU runners (no GPU assumed), then a remote concat + mux + ffprobe check.
- Lip-sync: driven only by `production/visemes.json` for `DIALOGUE` spans. Narration, POV lines and written text never move a mouth.
