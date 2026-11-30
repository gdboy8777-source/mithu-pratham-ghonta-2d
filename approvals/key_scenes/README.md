# Key-scene board — approval gate (Stage 6)

Status: **APPROVED 2026-11-30** (see APPROVAL.md)

Rendered remotely by GitHub Actions ("Design stills" workflow, run 46510924003, committed as d3918fe) from `src/design/KeySceneSheets.tsx`.

What the board reuses and adds:
- It reuses the approved Stage 4 characters (`src/characters/`, locked) and Stage 5 sets (`src/env/`, locked).
- New camera presets.
- A reverse-angle bench set: `src/env/sets/ClassroomBench.tsx`. It uses the same classroom materials, seen from the board side, with the window on screen-right.
- Evidence inserts: `src/design/Inserts.tsx` (register, essay, ledger, blisters, sandals).

Shot numbers and audio ranges come from `production/shot_times.json`, built by `scripts/shot_times.py`. All 105 storyboard shots are anchored to the forced-alignment sentence times, and the audio is the timing authority.

Each frame lists:
- shot size, angle and lens
- placement and gaze
- pose and action
- props
- FG/MG/BG layers
- camera move
- emotional focus
- line cue
- lip-sync statement

Every frame shows the safe areas: blue = 90% action-safe, green = 80% title-safe, with thirds lines.

| Sheet | Frames | Audio |
|---|---|---|
| KS01 | K01 school morning (SH01) · K02 red “দেরি” register insert, push-in (SH02–03) | 0:00.0–0:20.9 |
| KS02 | K03 late at the door, D01 (SH04) · K04 silent Mithu, reverse bench (SH05) | 0:20.9–0:40.7 |
| KS03 | K05 board sum 250×5 (SH08) · K06 answers without opening the book (SH09–10) | 0:49.4–1:13.4 |
| KS04 | K07 stall by the bus stand (SH12–13) · K08 the two mothers (SH15) | 1:18.9–1:53.3 |
| KS05 | K09 4 am wake-up, lantern (SH16) · K10 stove lit, stall opens (SH18–20) | 1:53.3–2:09.6 |
| KS06 | K11 customers D09/D10 (SH21–23) · K12 8:30 run to school (SH24) | 2:09.6–2:38.5 |
| KS07 | K13 pen stops (SH28–30) · K14 essay insert W02 (SH31) | 2:59.8–3:34.1 |
| KS08 | K15 sir's complaint (SH35–37) · K16 school → bazaar with tray (SH38–39) | 3:59.3–4:53.4 |
| KS09 | K17 empty bench in rain (SH40–42) · K18 blisters, right index + middle (SH46–47) | 4:53.4–6:04.9 |
| KS10 | K19 maths copybook handed over (SH48–49) · K20 ledger last page W03/W04 (SH50–51) | 6:04.9–6:52.6 |
| KS11 | K21 parent meeting, static (SH56–58) · K22 “তুমি পড়তে চাও?” at the stall (SH61–64) | 7:19.0–8:56.2 |
| KS12 | K23 Friday meeting, Hashem and Naim (SH67–69) · K24 “তুই এখন স্কুলে যাইবি?” (SH72–74) | 9:13.5–10:25.4 |
| KS13 | K25 8:55 gate (SH75–78) · K26 black “উপস্থিত” insert, push-in (SH79–80) | 10:25.4–11:17.1 |
| KS14 | K27 results, D52 (SH83–84) · K28 new sandals insert (SH88–89) | 11:41.4–12:57.2 |
| KS15 | K29 “আগে জিজ্ঞাসা করেন” D58, reverse bench (SH91–95) · K30 after-school stall and ending POV (SH99–105) | 13:03.7–14:47.0 |

Decisions to confirm at this gate:
1. **Narrator as POV.** The narrator is a faceless POV camera. In reverse shots of Mithu's bench, the narrator's seat stays empty and only an open copybook is visible.
2. **Lip-sync scope.** Lip-sync applies only to on-screen speakers. Off-screen POV lines and written text (W01–W05) have no lip-sync.
3. **Evidence push-ins.** Push-ins are used only at these beats: red ink, blisters, ledger/sandal line, the W05 pledge and the black attendance entry. The parent meeting stays static, and the rain shots are locked.
4. **Numbers.** Only the script's numbers appear on screen: 250×5, 2000, ৬,৫০০ / ১,৮০০ / ২২০ / ১৫০. Signs use generic words only.

PDF: `key_scene_board.pdf` (cover + 15 sheets).
