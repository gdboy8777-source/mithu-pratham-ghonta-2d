# Director / Animator / Critic audit — v1.0.0

**File:** `mithu_pratham_ghonta_1080p30.mp4` (Release v1.0.0, sha256 `86da6ef3…0e263940`)
**Method:** I checked the released MP4 frame by frame against the script narration, in 5 audit passes. Each pass added new problems to the list and re-checked earlier claims.

| Pass | What was checked | New problems |
|---|---|---|
| 1 | Start, middle and end frames of all 105 shots, compared with the narration of each shot | 47 |
| 2 | Motion: walk/run, lip-sync (frame by frame against word timings), camera easing | 3 (+ strengths confirmed) |
| 3 | Technical: compression in night scenes, Bengali typography, frame artefacts | 3 |
| 4 | Re-audit: key shots at larger size (eye-lines, tangents, crowds, rain logic) | 7 |
| 5 | Cut/pop detection (frame-difference scan of the whole film) + checking claims in the code | 9 (+ 6 earlier claims confirmed in the code) |

Severity: 🔴 **Critical** = a story/logic error any viewer will notice · 🟠 **Major** = a craft problem in direction or animation · 🟡 **Minor** = polish.

> Constraint: all 26,610 frames are locked to the audio. Every fix stays inside the existing shot timing; the audio is not changed.

---

## ✅ What is already right (verified)
- **Lip-sync:** in the D25 frame-by-frame check, the mouth opens 0–1 frame after each word starts and closes in the pauses. A blink falls inside the pause.
- **A/V sync:** 0 ms lag, correlation 1.000. The 19 segment joins are seamless.
- **Bengali typography:** conjuncts are correct (উপস্থিত, হিসাব, দোকানের মাল).
- **Numbers:** they exactly match the approved list.
- **Camera moves:** all are eased (ease-in-out), with no jerks.
- **Night scenes:** no compression blocking at 1.6 Mb/s.

---

## 🔴 CRITICAL — story/logic errors

| # | Shot | Problem | How to fix |
|---|---|---|---|
| C1 | SH87 | The narration lists the **new** account book (sales, Naim's wage, milk, biscuits, Ammā's sandals), but the screen shows the **old** ledger (hospital ৬,৫০০ / goods ১,৮০০ / medicine ২২০). | Make a new `NewLedgerInsert` page: the five narrated items as labels only (no amounts, so no invented numbers), revealed one by one in time with the narration. Put a ✓ next to "আম্মার স্যান্ডেল". |
| C2 | SH01–04, 42, 79, 90, 97, 103 | The board shows "২৫০ × ৫ = ?" in almost every classroom shot of the film, even months and a year later. | Give `ClassroomSet` its `boardText` per scene: SH01–04 blank or a date, sums only in SH07–10, a different lesson or blank afterwards. |
| C3 | SH90–105 | In class seven the room sign still reads **"ষষ্ঠ শ্রেণি"**. | Add a `grade` prop to `ClassroomSet` and pass "সপ্তম শ্রেণি" from SH90 onward. |
| C4 | SH04 and every classroom wide | The wall clock is **hard-coded at 2:00**. The story time is 9:30, 10:00, 11:00 and 8:55. | `Classroom.tsx` already declares a `clock` prop but never uses it. Draw the hands from "HH:MM" and pass the time per scene. |
| C5 | SH46, SH81 | The story says the blisters are on the **right** hand, but the insert shows a **left** palm (thumb on the left). | Mirror the hand with `scale(-1,1)` and check the blisters stay on the index and middle fingers. In SH81, make the blisters faded scars. |
| C6 | SH69 | The narration is about Naim's wage, but the second half shows the maths page plus the হিসাব ledger (the SH104 metaphor insert). | Show a ledger page with "নাঈমের মজুরি" and "দোকানের আয় থেকে" lines (no amounts). |
| C7 | SH99 | Narration: "a faint smell of tea on his shirt". Screen: the "২৫০×৫" maths page, which has nothing to do with it. | Use an ECU of the shirt pocket with a faint stain and a thin wisp of steam/aroma. |
| C8 | SH20, SH21 | Narration: "a crowd gathered" and "driver, helper, trader, rickshaw-puller, everyone knew him". The stall is **empty**, with only 2 people at the side. | Put 5–6 customers in the stall (four archetypes by costume), filling the bench. One or two of them nod or call to Mithu. |
| C9 | SH17 | The cup being "washed" is **full of tea**. Fetching water is not shown, and the hands are still. | Use an empty cup with a scrubbing motion and water drops. Add a beat with a bucket or kalshi. |
| C10 | SH38 | Narration order: walks alone → a bus stops → runs and takes the tray. On screen the tray is already in his hand, no bus appears, and he carries the school bag and the tray together. | Rebuild the order: walk with the bag → the bus stops (enters frame) → run → take the tray. |
| C11 | SH66 | Narration: "বসল" (they sat). On screen **everyone is standing**. | 6–8 people seated in a circle on benches and chairs. |
| C12 | SH98 | Narration: "Mithu enters the class before everyone". On screen the others are already seated. | An empty classroom; Mithu walks in first and sits; the others come in after him. |
| C13 | SH05 | Mithu's identifiers (the blue pen and the yellow tea stain) also appear on **the classmate next to him**. | Remove the pen and stain from extras with a `noPen` / `noStain` flag. |
| C14 | SH31 | In the W02 writing reveal, **line 3 appears before line 2 is finished**. | Fix the per-line clip-reveal order: the next line starts only when the previous one is complete. |
| C15 | SH41 / SH46 / SH47 / SH81 | Rainy day, but the classroom window shows **sunny green trees**. Rain falls in front of the indoor clock insert, the hand insert and the stall interior. SH81 is a sunny day and still has rain. | Turn on `windowRain` in SH41. Mask the rain overlay to outdoor or street areas only. Remove the rain from SH81. |
| C16 | SH77 | Narration: "only a book and a geometry box". **Nothing is in his hands.** | Hold a book and a geometry box (the `holdR` / `holdL` props) and add a CU insert. |
| C17 | SH89 | "লেখা **ছিল**" means it was already written, but it is animated as live writing, and **~5 s of blank page** comes first. The page looks like a board, not a notebook. | Make it a notebook page with the text present from the start (or revealed by a page turn), plus a slow push and Mithu's finger beside it. |
| C18 | SH11 | During the narration of the father's death and the debt, **Mou is smiling**. | Change Mou to `sad`/`neutral`. Add an insert: the father's photo (drawn silhouette) with medicine bottles. |
| C19 | SH45 | The fever cutaway shows Mou **standing**. | Mou lying in bed under a kantha, with a wet cloth on her forehead. |
| C20 | SH83 | Narration: "came **to school** and saw the result". The scene is staged **at home**. At the end the heads sit at the bottom edge of the frame. | Use a school corridor or office (the meeting-room set). Fix the end of the tilt so the faces are in the upper third. |

## 🟠 MAJOR — direction and animation craft

| # | Shot(s) | Problem | How to fix |
|---|---|---|---|
| M1 | SH04 D01, SH08 D02, SH42 D21, SH55 D28, SH91 D57, SH95 D59, SH49 D26, SH78 D47, SH84 D52 | **Dialogue is spoken in extreme wides**; the speaker is 60–80 px tall and the lip-sync can't be seen. | Cut to an MCU of the speaker for the dialogue span (`dA`/`dB` timing): wide → MCU → reaction. SH91 can keep its wide on purpose as a mirror of SH04, but needs at least one MCU. |
| M2 | SH73 | Hashem speaks D42, but the frame is **centred on Naim** and Hashem is at the edge. | Frame Hashem in an MCU; Naim and Rehana go in the reaction shot. |
| M3 | SH74 | The emotional mother–son exchange (D43–45) is a **13.9 s static wide**. Rehana is facing the camera, not Mithu, and the nod isn't visible. | Rehana MCU (turned toward Mithu) → Mithu MCU (head nod) → two-shot. |
| M4 | SH57→58, SH63→64, SH99→100 | **Jump cuts / pops.** SH57→58 is the same Rehana MCU with a 5% reframe. In SH63→64 Mithu's head and expression snap. In SH99→100 Mithu jumps from standing to sitting and two customers appear from nowhere. | SH57→58: one continuous camera across the boundary. SH63→64: ease the pose and expression over 8–10 frames. SH99→100: either animate him sitting down or use a different angle or a dissolve. |
| M5 | SH02, SH59, SH80 (and likely every writing insert) | **The hand vanishes in one frame** after writing or placing something. | Hand exit: ease out of frame over 10–12 frames. |
| M6 | SH35 (7238), SH37 (7774) | **The teacher's arm snaps between poses in one frame** (book → pointing). | Use `mixPose` for an 8–10 frame transition. |
| M7 | SH49 | "Every sum solved, none missing" is shown as a page with **one sum**, and the page jumps from 2 lines to 1 (11507→11508). | Flip through 2–3 filled pages (abstract handwriting lines with ✓). Only the approved sums are legible. |
| M8 | 17 holds (SH58, 73, 74, 100…) | **No idle or breathing animation**: apart from blinks the characters look like **mannequins**. | Add idle motion to `<Actor>` in one place: breathing (chest ±1%, ~0.25 Hz), slight head sway, a weight shift every ~4 s. |
| M9 | All classroom scenes | **Extras look like Mithu's clones** (same face and hair). Kids' heads in the background **stick out of Mithu's shoulder** (SH05, SH25, SH30). | Vary the extras' hair, skin, face shape and glasses. Offset the background kids so the silhouettes separate. |
| M10 | Classroom (~25 shots) | **Repetitive coverage**: the same front-desk angle (SH05, 06, 09, 10, 25, 30, 31, 32, 93, 98, 105) and the same back wide. | Add new angles: profile, low angle from Mithu's desk, OTS from the board, high angle. |
| M11 | SH05, SH27, SH30, SH53 start, SH83 end, SH96, SH58 | **Composition**: crown cut off (SH05, SH30), body lost in empty wall (SH27), headless start (SH53), heads at the bottom edge (SH83), the teacher half out of frame (SH96), a sliver of the mother's body at the edge (SH58). | Re-frame: rule of thirds and correct headroom; don't cut people at the frame edge. |
| M12 | SH56, 57, 58, 72 | **Rehana's palmsOpen arm sticks out horizontally**, stiffly, like a broken arm. | Lower the arm: `out ≈ 25–35°`, elbow 60–80°, palm up. |
| M13 | SH15, SH25, SH35 | **Broken eye-lines**: Rehana looks down at the counter while talking to the narrator's mother (SH15); Mithu doesn't look at the POV lens during the narrator's question (SH25); the teacher scolds facing the camera instead of Mithu (SH35). | Set head turns and eye direction toward the person being addressed. In POV shots, look into the lens. |
| M14 | Missing beats | SH01: no "sixty cups of tea" hook. SH16: no waking up. SH24: no bag on the shoulder or arriving at the gate at 9. SH27: he studies standing up with a tiny book. SH32: no image for "a mother sleeping a little more is a big dream". SH34: the "missed exams" wide carries no information. SH48: the notebook isn't held out toward the POV. SH67: Naim is never introduced readably. SH84: no hand on the head. SH95: Sumon is not seated beside the teacher. | Add one specific action or insert for each (see the shot notes). |
| M15 | Bus stand / bazaar (SH12, 20, 24, 38, 43, 60) | **The world is under-populated**: a "busy" bus stand with nobody in it. The same grocery facade is repeated side by side (SH43). | Add background walkers, a rickshaw passing, people at the bus. Break the tiling with a varied shop set. |
| M16 | Opening/ending, time jumps | **No title card or end card**. Time jumps ("a few days later", "next Monday", "a few months later", "next year") are all hard cuts. | Overlay a 2–3 s title "প্রথম ঘণ্টা" at the start. Put an end card over the last 4 s of SH105 (title + "কমেন্টে লিখেন"). Use dissolves or a short time card at the time jumps. |

## 🟡 MINOR — polish

| # | Shot | Problem | How to fix |
|---|---|---|---|
| m1 | Meeting room, clock inserts | Orange wall stains look like floating leaves or fish; leaf-like particles drift around the clock. | Reduce stain opacity and size; give the inserts a plain wall texture. |
| m2 | SH11, 16, 26, 83 | The mosquito-net string is a lone white vertical line and **looks like a render glitch**. | Show the folded net, or remove the string. |
| m3 | SH76 | A grass tuft looks like the letter **"M"**. The shoes are too small to read the tied laces. | Use a natural grass shape; make a proper CU of the shoes and laces. |
| m4 | SH68 | The label "নাঈমের কাজ" is ambiguous at 8:30. | Change to "নাঈমের কাজ শেষ". |
| m5 | SH59 | The glasses-insert table is dark green; the room table is teal. | Match the colour. |
| m6 | SH86 | Narration: "ছোট টুলে" (on a small stool). On screen: a bench. | Add a small stool. |
| m7 | SH19 | A top-down pan against a wall elevation (mixed perspective); the spoon has no tea leaves. | Side view of the pan on the stove; leaves falling from the spoon. |
| m8 | SH80/101 | The "black ink" উপস্থিত looks grey. The SH42 absent "—" marks disappear by SH80. | Use deep blue-black ink; keep the register's history continuous. |
| m9 | SH52–55 | An extra woman stands beside Rehana throughout (it isn't clear who she is). Nobody sits at the meeting. | Seat the parents on benches, or remove her. |
| m10 | SH90 | Sumon's introduction: a tiny figure at the door. | A medium shot at the door with a hesitant step. |
| m11 | SH102 | The "earlier" beat looks the same as the present. | Desaturate or add a sepia grade to mark it as the past. |
| m12 | Whole film | The soundtrack is narration only: no ambience (rain, bus, kettle, bell) and no music. | **Optional, needs your approval:** add licensed or CC0 ambience and a soft score. The narration timing does not change. |

---

## Totals
- 🔴 Critical: **20**
- 🟠 Major: **16** (covering ~60 individual shot instances)
- 🟡 Minor: **12**
- **Total: 48 issue groups.**

## Recommended fix order (each round: fix → typecheck/smoke → remote preview → re-audit)
1. **Round A — Critical (C1–C20):** content and logic. Mostly local changes to individual shots and props, plus 3 set props (board text, class sign, clock).
2. **Round B — Major:** idle animation (one core change, helps every shot), pose transitions and hand exits (in the helpers), dialogue MCU cutaways, jump-cut fixes, extras variety, composition.
3. **Round C — Minor plus title/end cards.**
4. Then remote render v1.1.0, full QA again (including this audit), and a Release.

---

## v1.1.0 fix status (re-audit after remote previews v11a1, v11b1, v11b2, v11c1)

| Group | Status |
|---|---|
| C1–C20 | **Fixed** (Round A). Re-audit found SH45 Mou not visible: fixed (she now lies on the pillow under the kantha). SH77 insert now shows only book + geometry box; SH77 wide has no bag. |
| M1 | **Fixed**: speaker MCU for the dialogue span in SH04 (D01), SH08 (D02), SH42 (D21), SH55 (D28), SH78 (D47), SH84 (D52), SH91 (D57), SH95 (D59). SH49 (D26) already had an MCU. |
| M2 | **Fixed**: Hashem MCU for D42 → Naim + Rehana reaction. |
| M3 | **Fixed**: SH74 Rehana MCU (turned to Mithu) → Mithu MCU with a nod → Rehana MCU (D44) → two-shot (D45). |
| M4 | **Fixed**: one continuous push across SH57→58; SH64 eases from the SH63 pose; SH99→100 cuts to a Rehana MCU (no sitting jump). |
| M5 | **Fixed** for SH02, SH59, SH80 (hand eases out of frame over ~12 frames). |
| M6 | **Fixed**: 18 pose switches now blend over 10 frames (`sw`). |
| M7 | **Fixed**: SH49 flips through three filled pages (abstract working + ticks, then the two approved sums). |
| M8 | **Fixed**: idle life in `<Actor>` (breath, head sway, weight shift, elbow drift). |
| M9 | **Fixed**: varied extras (Round A) + back-row kids moved clear of Mithu's silhouette. |
| M11 | **Fixed**: SH05 headroom, SH53 opens on the face, SH83 end, SH100, foreground heads cleared in SH90/91/95 MCUs. Edge clamp for every insert zoom. |
| M12 | **Fixed**: palmsOpen lowered/bent. |
| M13 | **Fixed** SH25 (Mithu turns to the POV lens) and SH35 (sir turns to Mithu). SH15 unchanged. |
| M15 | **Partly**: passers-by added at the bus stand (SH12, SH24). |
| M16 | **Fixed**: opening title “প্রথম ঘণ্টা”, end card (title + “কমেন্টে লিখেন”) over the last 4 s, 14-frame dissolves into SH52, 60, 75, 82, 90 (time jumps). |
| m1, m2, m4, m5, m6, m10, m11 | **Fixed** (quieter wall chips; folded mosquito net; “নাঈমের কাজ শেষ”; teal table; Mithu on a small stool in SH86; Sumon medium shot with a hesitant step; sepia “past” grade in SH102). |
| m8 | **Partly**: উপস্থিত now in deep blue-black ink; register history continuity not changed. |
| **Deferred to a later round** | M10 (new classroom angles), M14 (missing beats), the rest of M15 (bazaar tiling, SH20/38/43/60), m3, m7, m9, and m12 (ambience/music — needs your approval). |

Locked shot timing and the original audio are unchanged.

---

## v1.3.0 fix status (remote previews v13b–v13g)

| Group | Status |
|---|---|
| M10 | **Fixed**: new classroom angles — SH31 over-the-shoulder from the row behind toward the board, SH93 camera move to the board, SH95 front MCU of seated Sumon, SH98 empty-classroom entrance, SH105 crane-up into a high wide. The narrator-desk dialogue shots (SH05/06/09/10/25/30/32) keep the POV desk because the narrator speaks from that seat. |
| M13 | **Fixed** SH15: Rehana turns and lifts her head to the narrator's mother while they talk. |
| M14 | **Fixed**: SH01 sixty-cups montage + "৬০ কাপ"; SH16 wake-up; SH24 bag onto the shoulder → reaches the school gate; SH27 bigger study book; SH32 Rehana sleeping a little longer; SH34 exam papers, board text, ends on the empty seat; SH48 notebook held out toward the POV; SH67 Naim MCU; SH84 mother's hand on Mithu's head; SH95 Sumon seated beside the teacher. |
| M15 | **Fixed**: passers-by in SH20/38/43/60 (one speed per direction so they never bunch); bazaar gets two more distinct shops (hardware, library/stationery) so SH43 never repeats or runs off the street. |
| m3 | **Fixed**: natural curved grass blades; SH76 pushes in to the tied laces. |
| m7 | **Fixed**: SH19 side view of the milk pan, leaves falling from the spoon. |
| m8 | **Fixed**: register history continuous (earlier absent dashes kept; উপস্থিত / দেরি only where the ink is late). |
| m9 | **Fixed**: parents seated on a bench in SH52–56; the second woman is a seated parent; framing lowered so nobody is cut at the bottom; she no longer pokes into Rehana's close-ups. |
| m12 | **Done** (approved): procedural low-level SFX, lowered again in v1.3 (≈28 dB below speech). |
| Tea cups (user screenshot) | every hand-held cup now 1.0 (was 0.8 / 0.85). |

All audit groups are now closed. Locked shot timing and the original narration are unchanged.
