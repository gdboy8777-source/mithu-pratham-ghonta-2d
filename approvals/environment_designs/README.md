# Environment design pack — approval gate (Stage 5)

Status: **APPROVED 2026-11-30** (see APPROVAL.md)

Rendered remotely by GitHub Actions ("Design stills" workflow, run 46506547823, committed as 2d64d1d) from `src/env/` (textures, parallax `Layer`, vehicles, six set components) and `src/design/EnvironmentSheets.tsx`. Everything is procedural, seeded SVG, so every frame gives the same result. No generative-AI images or photos are used. Characters appear only as approved Stage 4 scale and blocking figures.

| Sheet | Contents |
|---|---|
| ED01 | Tea stall by the bus stand: wide (24–28 mm), medium counter view, close-up of the 3 kettles and the jar; material, prop and sign rules |
| ED02 | Tea stall at 4 am (deep blue + stove/bulb amber, shutter half up), dawn, 8:30 day |
| ED03 | Tea stall layer breakdown (BG 0.25/0.5/0.75 · MG 1.0 · FG 1.3), parallax test, top plan with cameras and movement paths |
| ED04 | Tea stall variants: afternoon (teacher visit), rain, ending (Naim makes the tea); continuity notes |
| ED05 | School exterior: wide morning view, gate at 8:55 (not fully open), rainy morning |
| ED06 | School exterior layer breakdown, afternoon, verandah medium shot, top plan |
| ED07 | Class Six classroom (one-point perspective): morning wide, rain with the empty bench, Mithu's bench close-up |
| ED08 | Classroom camera frames, safe areas, blocking paths, top plan (7.6 × 9.4 m) |
| ED09 | Mithu's one-room tin home: 4 am lantern, day (results), night study |
| ED10 | Parent-meeting room (static camera), Friday common-room layout, Rehana close-up, plan |
| ED11 | Bazaar lane and grocery shop (মুদি দোকান): wide, medium (Hashem & Naim), afternoon |
| ED12 | Colour script on the audio timeline (sequence starts taken from `production/sentence_times.json`) |
| ED13 | Camera-safe staging and movement paths for the stall, school, bazaar and home |
| ED14 | Materials, palette, signs (generic Bengali words only), vegetation, local buses and pedal rickshaws |

Set coordinates (floor lines, base cameras, named camera presets) are exported from each set module (`STALL`, `SCHOOL`, `CLASSROOM`, `HOME`, `MEETING`, `BAZAAR`). Key scenes and the final animation will use these presets.

PDF: `environment_design_pack.pdf` (cover + 14 sheets).
