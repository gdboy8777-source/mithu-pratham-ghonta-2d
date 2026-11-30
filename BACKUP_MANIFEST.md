# Backup manifest

| Item | Path / location | Storage | SHA-256 | Remote verified |
|---|---|---|---|---|
| Narration audio (original) | `inputs/audio/Generated Audio November 30, 2026 - 12_04PM.wav` (42 575 564 B) | Git history (< 100 MB limit) | `e59eba178ac928c8ef67c944ea34c8cd94d6baeb60ca8c12848347c90102c42a` | see commit log |
| Script (original) | `inputs/script/স্কুলে দেরি করে আসা ছেলেটা অলস ছিল না _ প্রথম ঘণ্টা.md` | Git | `88f51b0f75e5bb595c1f68507b26dd3f41557ec0f81194c713359646b89a38a7` | see commit log |
| Storyboard (original) | `inputs/storyboard/মিঠু_ফুল_ডিটেইলড_রেমোশন_স্টোরিবোর্ড.md` | Git | `65fd85e2f68af98b6dd778d9ae908c945044bbd2e97d492d4de17cccc71d35eb` | see commit log |
| Project brief / plan | `production/project_brief.md`, `production/production_plan.md` | Git | — | see commit log |
| Dialogue span source map | `production/dialogue_spans.source.json` | Git | — | see commit log |
| Audio timing map | `production/words.json`, `sentence_times.json`, `dialogue_map.json`, `visemes.json`, `pauses.json`, `transcript.md`, `audio_analysis.md` | Git (committed by alignment run 2, 46496415813, commit 3657330) | — | ✅ |
| Visual research | `research/visual_research.md`, `research/reference_sources.md` | Git (URLs only) | — | ✅ |
| Character designs (APPROVED 2026-11-30) | `approvals/character_designs/` (CD01–CD17, PDF, APPROVAL.md) | Git (stills run 46501276204) | — | ✅ commit 347cb58 |
| Environment designs (APPROVED 2026-11-30) | `approvals/environment_designs/` (ED01–ED14, PDF, APPROVAL.md) | Git (stills run 46506547823) | — | ✅ commit bd5ba38 |
| Key-scene board (APPROVED 2026-11-30) | `approvals/key_scenes/` (KS01–KS15, PDF, README) + `production/shot_times.json` | Git (stills run 46510924003) | — | ✅ commit d3918fe |
| Animation source (Stage 7–8) | `src/film/` (105 shot definitions, lip-sync, camera), `src/Root.tsx` (Main 1920×1080, 30 fps, 26 610 frames), `scripts/smoke_shots.tsx` | Git | — | see commit log |
| Render workflows | `.github/workflows/{validate,preview,render-segments,final-render}.yml` | Git | — | see commit log |
| Final MP4 | `mithu_pratham_ghonta_1080p30.mp4` (188 747 959 B) + `ffprobe.json`, `verify.json`, `SHA256SUMS.txt` — [https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/releases/tag/v1.0.0](https://github.com/gdboy8777-source/mithu-pratham-ghonta-2d/releases/tag/v1.0.0) | GitHub Release `v1.0.0` (tag → commit 96dc4ba) | `86da6ef378c751f7ce8233688e3b75a12fc24972363c39c50f6bc0f1e0263940` | ✅ re-downloaded and hash re-checked |
| QA evidence | `production/quality_report.md`, `production/qa/` (contact sheets, motion-clip strips, release ffprobe/verify JSON) | Git | — | see commit log |
| Camera plan | `production/camera_plan.md` (made by `scripts/camera_plan.py`) | Git | — | see commit log |

Not stored: secrets/tokens (never committed), `node_modules`, caches, temporary frames, render chunks.
