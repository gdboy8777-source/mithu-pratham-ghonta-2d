#!/usr/bin/env python3
"""Builds production/camera_plan.md from the implemented shot definitions (src/film/seq*.tsx).

Timing comes from production/shot_times.json (audio is the timing authority); the audio beat column
lists the dialogue / written-text spans (production/dialogue_map.json) that fall inside each shot.
Per-shot staging below mirrors the code; keep both in sync when a shot is changed.
Fields: loc, size, subj, path (start → end · motivation), layers (FG / MG / BG), eye (eyelines/paths), tin, tout.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = json.load(open(os.path.join(ROOT, 'production/shot_times.json')))
DLG = json.load(open(os.path.join(ROOT, 'production/dialogue_map.json')))
SENT = json.load(open(os.path.join(ROOT, 'production/sentence_times.json')))

SCH = 'School exterior (gate screen-left, building right)'
CLW = 'Classroom, one-point view from the back (window screen-left, door screen-right)'
BEN = 'Classroom reverse — Mithu\'s bench from the board side (row 3; narrator seat = empty POV copybook, screen-left)'
STL = 'Tea stall by the bus stand (school screen-left, bazaar screen-right; Mithu/Rehana inside the counter, customers in front)'
HOM = 'Home, one room (mat screen-left, bed screen-right)'
MTG = 'School meeting room (teachers behind the table screen-left, parents front-right)'
COM = 'School common room (Friday meeting)'
BAZ = 'Bazaar lane (Hashem\'s grocery)'
INS = 'Insert (top-down / close object)'

P = {
 1: dict(loc=SCH, size='Wide 24mm, eye level → cup-level close (stall, dawn)', subj='Students entering; Class sir with register; then Mithu pouring cups', path='Lateral track L→R (x 1300→2500, cubic) to the sir; hard match-cut on “ষাট কাপ” to a locked cup-level close · introduces school then the shop world', layers='FG gate/hedge · MG students (staggered walks), sir · BG building, trees | stall: FG cups multiply, MG Mithu, BG kettles', eye='Students walk L→R into school; sir looks screen-left then toward camera', tin='Fade in from black (18 fr)', tout='Cut to register insert'),
 2: dict(loc=INS, size='ECU insert, top-down slight diagonal', subj='Register row “মিঠু”, red “দেরি” written', path='3% slow push on the name (cubic) · red-ink beat', layers='FG sir\'s hand + red pen · MG ruled page · BG desk', eye='—', tin='Cut', tout='Cut'),
 3: dict(loc=CLW + ' + clock inserts', size='Wide → medium on the board; clock ECU', subj='Empty Mithu seat, sir at the board; clock 9:30, 10:00', path='Push from wide to board side (x 960→700, zoom 1→1.6) then hard cuts to clock 9:30 / 10:00 on the sentences', layers='FG back rows · MG sir, empty seat · BG board, window', eye='Sir faces the board (screen-left)', tin='Cut', tout='Cut'),
 4: dict(loc=CLW, size='Medium-wide 35mm on the door (screen-right)', subj='Mithu arrives late at the door; sir D01', path='Slow 6% push (cubic) through the shot · late-arrival beat', layers='FG seated backs · MG Mithu at door (X 3.55→3.55, Z 7.95), sir · BG door, wall', eye='Mithu walks in screen-left, head down; sir turns from board to door (screen-right)', tin='Cut', tout='Cut to reverse bench'),
 5: dict(loc=BEN, size='Close 85mm on Mithu standing', subj='Silent Mithu, head down', path='Hold → push to ECU (zoom 3.6→5.2) on the silence → ease back to 3.0 · his silence is the beat', layers='FG desk edge + narrator copybook · MG Mithu · BG row behind turned to look', eye='Mithu eyes down screen-left; classmates look at him', tin='Cut', tout='Cut'),
 6: dict(loc=BEN, size='Medium 50mm', subj='Mithu sits, opens book, tired', path='Slow drift R and push (zoom 2.2→2.6)', layers='FG narrator book · MG Mithu sitting · BG writing row', eye='Mithu eyes to his desk', tin='Cut', tout='Cut'),
 7: dict(loc=CLW + ' → ' + BEN, size='Medium on the board → close on Mithu', subj='Sir writes the sum (250×5); Mithu attentive', path='Tilt/push to board as the sum is written (reveal synced) → cut to locked close of Mithu', layers='FG backs · MG sir writing · BG board', eye='Sir to board; Mithu to board (screen-left)', tin='Cut', tout='Cut'),
 8: dict(loc=CLW, size='Medium on board → wide', subj='Sir asks D02', path='Hold on board, then pull back to wide (zoom 2.3→1.15) as he turns to the class', layers='FG backs · MG sir · BG board', eye='Sir turns from board to class (camera)', tin='Cut', tout='Cut to reverse'),
 9: dict(loc=BEN, size='Medium 50mm', subj='Mithu answers D03 without opening the book', path='12% push in first half (cubic) toward Mithu as he answers', layers='FG narrator copybook “২৫০ × ৫” · MG Mithu · BG surprised row', eye='Mithu looks up to the sir (screen-left); row turns to Mithu', tin='Cut', tout='Cut'),
 10: dict(loc=CLW + ' → ' + BEN, size='MCU sir → medium Mithu', subj='Sir D04 surprised; Mithu D05', path='Locked MCU on sir; cut to Mithu with 10% push on D05', layers='FG backs / copybook · MG speaker · BG board / row', eye='Sir looks to Mithu (screen-left of frame); Mithu to sir', tin='Cut', tout='Cut (sequence break)'),
 11: dict(loc=HOM + ', night lamp', size='Medium-wide 35mm', subj='Rehana with bills, Mithu with maths book, Mou', path='Locked · contemplative family introduction', layers='FG bed edge · MG Rehana on stool, Mithu · BG tin wall, lamp', eye='Rehana eyes down to paper; Mithu turns toward her', tin='Cut', tout='Cut'),
 12: dict(loc=STL, size='Wide 24mm → 28mm', subj='Stall at the bus stand, bus passes, customers', path='Slow lateral track R→L (x 1900→1250) + slight push · establishes geography', layers='FG pavement · MG stall, Rehana pouring, customers · BG bus, town', eye='Bus moves R→L; customers face the counter', tin='Cut', tout='Cut'),
 13: dict(loc=STL + ' (details)', size='4 inserts: kettles, bench, jar, stove', subj='Stall props', path='Hard cuts every quarter, each with a 4% push', layers='Prop close-ups', eye='—', tin='Cut', tout='Cut'),
 14: dict(loc=STL, size='Medium-wide', subj='Rehana, Mithu serving, Mou on the bench', path='8% push', layers='FG bench, Mou · MG Rehana, Mithu · BG shelves', eye='Mithu turns to customers (screen-right)', tin='Cut', tout='Cut'),
 15: dict(loc=STL, size='Medium two-shot; MCU on the narrator\'s mother for D07', subj='Rehana D06/D08, narrator\'s mother D07', path='Slow push; cut-in to the mother for D07, back to two-shot', layers='FG pavement · MG mothers · BG kettles', eye='Mothers face each other across the counter', tin='Cut', tout='Cut (sequence break)'),
 16: dict(loc=HOM + ', 4 am', size='Close on the mat → wider', subj='Mithu wakes, wipes eyes; Rehana', path='Hold, then pull out and drift R (zoom 1.7→1.1)', layers='FG mat · MG Mithu · BG Rehana, lantern', eye='Mithu to Rehana (screen-right)', tin='Cut', tout='Cut'),
 17: dict(loc=INS, size='Insert: washing face', subj='Water, hands', path='4% push', layers='—', eye='—', tin='Cut', tout='Cut'),
 18: dict(loc=INS, size='Insert: stove lit', subj='Stove flame', path='Locked, late 5% push', layers='—', eye='—', tin='Cut', tout='Cut'),
 19: dict(loc=INS, size='Insert: milk poured', subj='Milk', path='6% push', layers='—', eye='—', tin='Cut', tout='Cut'),
 20: dict(loc=INS + ' → ' + STL + ', dawn', size='Jar insert → wide stall opening', subj='Biscuit jar; shutter lifts, first bus', path='Locked insert → locked wide; bus passes R→L', layers='FG pavement · MG Mithu, Rehana · BG bus', eye='—', tin='Cut', tout='Cut'),
 21: dict(loc=STL, size='Wide → medium', subj='Driver walks in, rickshaw, Mithu pours', path='Track R→L following the driver (x 1900→1150)', layers='FG rickshaw · MG customers · BG stall', eye='Driver walks R→L to the counter', tin='Cut', tout='Cut'),
 22: dict(loc=STL, size='Medium → MCU Mithu', subj='Customers D09/D10; Mithu serves', path='Locked medium; after D10 a 6% push to Mithu', layers='FG customers · MG Mithu · BG kettles', eye='Customers look at Mithu; Mithu turns to each', tin='Cut', tout='Cut'),
 23: dict(loc=INS, size='Insert: credit book', subj='Credit entries', path='4% push', layers='—', eye='—', tin='Cut', tout='Cut'),
 24: dict(loc=STL, size='Medium (tidy) → wide side-track (run)', subj='Mithu wipes the counter, runs to school', path='Locked → lateral track following his run R→L (school is screen-left)', layers='FG pavement · MG Mithu running · BG stall, Rehana waving', eye='Mithu runs screen-left toward school', tin='Cut', tout='Cut'),
 25: dict(loc=BEN + ', afternoon', size='Medium two-shot from POV side', subj='Narrator POV asks D11; Mithu with bag', path='8% push on the second half', layers='FG POV copybook · MG Mithu · BG row', eye='Mithu turns to the POV (screen-left)', tin='Cut', tout='Cut'),
 26: dict(loc=STL + ' → ' + HOM, size='Medium → medium → close', subj='Counter closing → ledger with mother → night maths (D12)', path='Two match cuts (counter → home ledger → maths copybook), slow pushes', layers='Counter / stools / lamp', eye='Mithu points to the ledger for Rehana', tin='Cut', tout='Cut'),
 27: dict(loc=HOM + ', night', size='Close 85mm', subj='Sleepy Mithu studying (D13/D14)', path='Eyes close-up → tilt to notebook → back to face (camPath, eased)', layers='FG book · MG Mithu · BG lamp', eye='Eyes down to book', tin='Cut', tout='Cut (sequence break)'),
 28: dict(loc=CLW, size='Board → row', subj='Essay title on the board', path='Hold on title then slow pan/push to the rows ending on Mithu side', layers='FG backs · MG sir · BG board', eye='Students to their copybooks', tin='Cut', tout='Cut'),
 29: dict(loc=INS, size='Over-shoulder copybook glimpses', subj='“ইঞ্জিনিয়ার”, “ডাক্তার”, “পুলিশ”, “পাইলট”; Mithu\'s blank page', path='Rhythmic cuts each with 3% push (W01 on the first)', layers='Pages', eye='—', tin='Cut', tout='Cut'),
 30: dict(loc=BEN, size='Hand close → medium', subj='Pen stops; POV D15, Mithu D16', path='5% push on the hand, cut on D15 to medium with 8% push', layers='FG POV copybook “ইঞ্জিনিয়ার” · MG Mithu · BG writing row', eye='Mithu eyes to page', tin='Cut', tout='Cut'),
 31: dict(loc=INS + ' → ' + BEN, size='Essay insert → close', subj='W02 essay lines (written, no lip-sync)', path='Line reveal synced to W02, slow 5% push; cut to Mithu face', layers='FG hand/pen · MG page', eye='—', tin='Cut', tout='Cut'),
 32: dict(loc=BEN, size='POV copybook → medium', subj='Narrator\'s misplaced smile (POV) — Mithu closes notebook', path='Rack from POV desk to Mithu (camMove)', layers='FG POV desk · MG Mithu', eye='Mithu doesn\'t look', tin='Cut', tout='Cut (sequence break)'),
 33: dict(loc=INS + ' → ' + CLW, size='Result ECU → wide', subj='Maths 92 (other subjects absent)', path='8% push to 92, then locked wide with Mithu holding the paper', layers='Paper / class', eye='Mithu reads the paper', tin='Cut', tout='Cut'),
 34: dict(loc=CLW + ' (exam)', size='Wide static', subj='Empty desk in exam; invigilator walks', path='Slow push (zoom 1.7→2.0)', layers='FG backs · MG empty seat · BG invigilator', eye='Invigilator walks R→L', tin='Cut', tout='Cut'),
 35: dict(loc=BEN, size='Medium-wide 35mm, slight high angle', subj='Sir\'s complaint D17/D18; Mithu standing', path='Locked, late 6% push to Mithu', layers='FG desk · MG sir (aisle, screen-left), Mithu · BG worried row', eye='Sir looks screen-right to Mithu; Mithu eyes down', tin='Cut', tout='Cut'),
 36: dict(loc=BEN, size='Mid-close over sir\'s shoulder', subj='Mithu D19', path='Locked, 4% drift', layers='FG sir shoulder · MG Mithu', eye='Mithu can\'t raise his eyes', tin='Cut', tout='Cut'),
 37: dict(loc=BEN, size='MCU sir', subj='Sir D20 with a time gesture', path='Short 6% push', layers='MG sir · BG Mithu soft', eye='Sir to Mithu (screen-right)', tin='Cut', tout='Cut'),
 38: dict(loc=STL + ' road → ' + BAZ, size='Wide POV follow → wide truck', subj='Mithu alone, bus brakes; then tray through the bazaar', path='POV follow L→R as the bus brakes; then truck R with Mithu (school left → bazaar right)', layers='FG road · MG Mithu with tray · BG shops, Hashem', eye='Mithu walks L→R', tin='Cut', tout='Cut'),
 39: dict(loc='Montage (insert / stall / clock / board)', size='Graphic match cuts', subj='Book page → kettle rim · clock → bus · chalk → tea stream', path='Six precise cuts, lateral moves only, no motion blur', layers='—', eye='—', tin='Cut', tout='Cut (sequence break)'),
 40: dict(loc=SCH + ', rain', size='Wide locked + slow push', subj='Students with umbrellas', path='Locked wide, 4% slow push (rain rule)', layers='FG rain streaks (light) · MG students · BG building', eye='Students walk L→R', tin='Cut', tout='Cut'),
 41: dict(loc=BEN + ', rain', size='Medium locked', subj='Empty bench; clocks 10:00 / 11:00', path='Same locked angle with a 5% push; clock inserts on the time words', layers='FG POV copybook · MG empty seat · BG rain window', eye='—', tin='Cut', tout='Cut'),
 42: dict(loc=INS + ' → ' + CLW, size='Register pages → teacher medium', subj='Absent marks; sir closes the register (D21)', path='Rhythmic page cuts, then locked medium', layers='Page / sir', eye='Sir shakes head, eyes down', tin='Cut', tout='Cut'),
 43: dict(loc=SCH + ' → ' + BAZ, size='First-person POV walk', subj='After school to the bus stand', path='Track R with step-synced bob (no shake)', layers='Road / students / shops', eye='POV forward', tin='Cut', tout='Cut'),
 44: dict(loc=STL + ', rain', size='Doorway wide → medium', subj='Rehana slumped (ill), Mithu pours', path='Push through the doorway: focus Rehana, then drift to Mithu', layers='FG rain · MG Rehana, Mithu · BG shelves', eye='Mithu glances at POV once', tin='Cut', tout='Cut'),
 45: dict(loc=STL + ' + ' + HOM, size='MCU Rehana → Mou insert → Mithu', subj='Rehana D23 (fever)', path='Slow push on Rehana; short cut to Mou, slumped and unwell at home; back to Mithu working', layers='—', eye='Rehana to POV; Mithu eyes down', tin='Cut', tout='Cut'),
 46: dict(loc=INS, size='ECU right hand', subj='Blisters on index + middle', path='6% slow push (evidence beat)', layers='FG hand · BG wet counter', eye='—', tin='Cut', tout='Cut'),
 47: dict(loc=STL + ', rain', size='Hand drift → MCU', subj='POV D24; Mithu D25 hides hand', path='Drift on hand during the question; MCU push on the answer', layers='MG Mithu', eye='Mithu avoids eye contact', tin='Cut', tout='Cut'),
 48: dict(loc=STL + ', rain', size='Medium 40mm', subj='Mithu takes the maths copybook from the shelf and offers it', path='Locked → 6% push to the book', layers='FG counter · MG Mithu · BG Rehana', eye='Mithu to POV (camera)', tin='Cut', tout='Cut'),
 49: dict(loc=STL + ' → ' + INS, size='Medium → MCU → top-down pages', subj='D26; solved sums, finger on a line', path='MCU push on D26 then page cuts', layers='Pages / ticks', eye='—', tin='Cut', tout='Cut'),
 50: dict(loc=INS, size='Top-down ledger', subj='W03/W04 lines; sandal line', path='Vertical move line-by-line synced to W03; push on W04 (sandal)', layers='Page', eye='—', tin='Cut', tout='Cut'),
 51: dict(loc=STL + ', rain', size='POV hands with copybook → medium-long', subj='Book heavy in hands; Mithu returns to the kettle', path='Tilt down under the book; then locked medium-long with slight pull', layers='FG POV hands/book · BG Mithu', eye='Mithu turns to kettle', tin='Cut', tout='Cut (sequence break)'),
 52: dict(loc=MTG, size='Wide 28mm → medium', subj='Room geography; Rehana enters', path='Slow pan to Rehana (x 1500→1950)', layers='FG benches · MG teachers, Rehana · BG notice board', eye='Rehana walks R→L to her place, facing the teachers', tin='Cut', tout='Cut'),
 53: dict(loc=MTG, size='Hands insert → face MCU', subj='Rehana\'s hands and anchal, silent', path='Tilt up hands → face (eased), hold', layers='MG Rehana', eye='Eyes down', tin='Cut', tout='Cut'),
 54: dict(loc=MTG, size='Head sir 3/4 medium → reverse over Rehana', subj='Head sir D27', path='Locked 3% push; reverse cut', layers='FG table · MG head sir', eye='Head sir to Rehana (screen-right)', tin='Cut', tout='Cut'),
 55: dict(loc=MTG, size='Static two-shot', subj='Teacher2 D28; Rehana reaction', path='Static (meeting rule)', layers='FG table · MG teacher2, Rehana', eye='Teacher2 to Rehana', tin='Cut', tout='Cut'),
 56: dict(loc=MTG + ' + empty dawn stall', size='MCU Rehana; cutaway wide', subj='Rehana D29; empty stall cutaway', path='Slow push on Rehana; 50-frame illustrative cutaway; back', layers='—', eye='Rehana to teachers (screen-left)', tin='Cut', tout='Cut'),
 57: dict(loc=INS + ' → ' + MTG, size='Two-hands insert → sir MCU → Rehana MCU', subj='D30 (insert), sir D31, Rehana D32', path='Insert 3% push; static cuts', layers='—', eye='Sir to Rehana; Rehana to sir', tin='Cut', tout='Cut'),
 58: dict(loc=MTG, size='Rehana close → room wide', subj='End of D32; silence', path='Slow push on the question; locked wide on “ঘরে কেউ কথা কইলো না”', layers='FG benches · MG all · BG wall', eye='All eyes down', tin='Cut', tout='Cut'),
 59: dict(loc=INS + ' → ' + COM, size='Glasses close → hallway locked', subj='Head sir removes glasses', path='Follow glasses down (tilt), then locked empty room', layers='—', eye='—', tin='Cut', tout='Cut (sequence break)'),
 60: dict(loc=BAZ, size='Side tracking medium-wide', subj='Sir walks toward the stall', path='Track R with the sir, settles as he stops', layers='FG road · MG sir · BG shops', eye='Sir walks L→R (toward bazaar)', tin='Cut', tout='Cut'),
 61: dict(loc=STL + ', afternoon', size='Low medium across the counter; pour insert', subj='Sir on the bench; Mithu pours; D33', path='4% push; cup insert during the pour', layers='FG bench, sir · MG Mithu · BG Rehana', eye='Sir screen-right to Mithu; Mithu to sir (screen-left)', tin='Cut', tout='Cut'),
 62: dict(loc=STL + ' + ' + INS, size='Sir MCU → spoon insert → sir eyes', subj='D34; spoon (two → one) during D35', path='Static cuts', layers='—', eye='Sir to Mithu', tin='Cut', tout='Cut'),
 63: dict(loc=STL, size='Two-shot → shot/reverse MCUs', subj='D36 sir, D37 Mithu, D38 sir', path='Shot/reverse cuts on line starts; sir leans in', layers='FG cup · MG speaker', eye='Strict eyeline: sir looks screen-right, Mithu screen-left', tin='Cut', tout='Cut'),
 64: dict(loc=STL, size='Mithu MCU', subj='D39', path='Slow eye-level 10% push with a hold mid-line', layers='MG Mithu · BG kettle soft', eye='Mithu to sir then down', tin='Cut', tout='Cut'),
 65: dict(loc=STL, size='Sir MCU → Mithu reaction', subj='D40 promise', path='Steady 8% push on sir; cut to Mithu', layers='—', eye='Sir to Mithu', tin='Cut', tout='Cut (sequence break)'),
 66: dict(loc=COM, size='Wide 28mm semi-circular pan', subj='Friday meeting; ends on Hashem & Naim', path='Pan R→L around the group (camPath, eased)', layers='FG benches · MG group · BG notice board', eye='All toward Hashem', tin='Cut', tout='Cut'),
 67: dict(loc=BAZ, size='Eye-level medium', subj='Hashem explains; Naim agrees', path='Subtle 6% push as Naim nods', layers='FG sacks · MG Hashem, Naim · BG shelves', eye='Hashem to Naim', tin='Cut', tout='Cut'),
 68: dict(loc=INS + ' → ' + STL + ' night', size='Schedule graphic → shelf pan', subj='4:00 / 8:30 / 8:55', path='Graphic reveal; horizontal pan across shelf', layers='—', eye='—', tin='Cut', tout='Cut'),
 69: dict(loc=INS, size='Money → ledger', subj='Wages & transparent account', path='Money insert → ledger tilt', layers='Hands prominent, faces partial', eye='—', tin='Cut', tout='Cut'),
 70: dict(loc=INS + ' → ' + COM, size='Kit tabletop → Mithu reaction', subj='Books, copybooks, uniform', path='Tabletop reveal → MCU Mithu', layers='—', eye='Mithu to the table', tin='Cut', tout='Cut'),
 71: dict(loc=STL + ' dawn / ' + HOM + ' night', size='Three match cuts', subj='Naim at kettle → Rehana arranges → Mithu packs books', path='Match cuts kettle → ledger → schoolbook', layers='—', eye='—', tin='Cut', tout='Cut'),
 72: dict(loc=COM, size='Rehana MCU', subj='D41 hesitation', path='Static, 5% push', layers='MG Rehana · BG Hashem/Naim soft', eye='Rehana eyes down', tin='Cut', tout='Cut'),
 73: dict(loc=COM, size='Hashem side angle → Rehana eyes', subj='D42', path='Static; cut to Rehana close', layers='—', eye='Hashem to Rehana (screen-right)', tin='Cut', tout='Cut'),
 74: dict(loc=COM, size='Two-shot 50mm', subj='D43/D44 Rehana; D45 Mithu', path='Locked, 10% push on D45', layers='FG bench soft · MG mother-son · BG Hashem/Naim', eye='Rehana screen-right down to Mithu; Mithu up to her', tin='Cut', tout='Cut (sequence break)'),
 75: dict(loc='Clock insert → ' + SCH, size='8:55 clock → static wide', subj='Gate half-open; Mithu enters from the road', path='Static wide; Mithu walks in L→R', layers='FG gate post · MG Mithu · BG building', eye='Mithu L→R toward school building', tin='Cut', tout='Cut'),
 76: dict(loc=SCH, size='Frontal track → feet insert', subj='Clean shirt; laces tied', path='Backward track with Mithu; feet close', layers='MG Mithu', eye='Mithu forward', tin='Cut', tout='Cut'),
 77: dict(loc=SCH, size='Waist-level side track → hand close', subj='No kettle, no tray', path='Side track R; tighter on hands', layers='MG Mithu', eye='Forward', tin='Cut', tout='Cut'),
 78: dict(loc=SCH, size='Follow → eye-level two-shot', subj='POV D46; Mithu D47', path='Short follow, settle; 6% push on D47', layers='FG gate · MG Mithu', eye='Mithu to POV', tin='Cut', tout='Cut'),
 79: dict(loc=CLW, size='Row pan → sir close', subj='Roll call; “মিঠু” D48', path='Pan along rows; push to the sir on D48', layers='FG backs · MG sir · BG board', eye='Sir to register then class', tin='Cut', tout='Cut'),
 80: dict(loc=BEN + ' → ' + INS, size='Mithu slight upward → register push', subj='D49; black “উপস্থিত”', path='Locked on Mithu; register push-in (attendance beat)', layers='FG hand/pen · MG page', eye='Mithu up to sir', tin='Cut', tout='Cut'),
 81: dict(loc=INS + ' → ' + BEN, size='Hand insert → sir → Mithu', subj='Healed marks; D50 sir; D51 Mithu', path='Insert push; static cuts; small push on Mithu', layers='—', eye='Sir down to Mithu; Mithu up', tin='Cut', tout='Cut (sequence break)'),
 82: dict(loc=INS + ' → ' + SCH + ' verandah', size='Result ECU → medium', subj='Maths 96, 3rd', path='Push to the result; verandah move', layers='—', eye='Mithu reads, proud', tin='Cut', tout='Cut'),
 83: dict(loc=HOM + ', day', size='Paper → mother\'s eyes', subj='Rehana reads the result', path='Slow tilt up paper → eyes', layers='FG bed · MG three · BG window', eye='Rehana to paper then Mithu', tin='Cut', tout='Cut'),
 84: dict(loc=HOM + ', day', size='Medium → close two-shot', subj='D52; hand on Mithu\'s head', path='Slow push (camPath) ending on hands + faces', layers='MG Rehana, Mithu', eye='Rehana to Mithu (screen-right)', tin='Cut', tout='Cut'),
 85: dict(loc=STL + ', afternoon', size='Doorway wide → pan', subj='Naim at stove, Rehana with ledger, customers; Mithu enters', path='Pan Naim → Rehana → Mithu entering L→R', layers='FG pavement · MG all · BG town', eye='Mithu walks in from screen-left (school side)', tin='Cut', tout='Cut'),
 86: dict(loc=STL, size='Book FG → mother-son line', subj='Mithu and Rehana on the bench; D53/D54', path='Gentle pull/pan with parallax', layers='FG bench · MG Rehana, Mithu · BG Naim', eye='Mithu turns to POV', tin='Cut', tout='Cut'),
 87: dict(loc=INS, size='Top-down new ledger', subj='Headings; last line sandal', path='Slow vertical move, hold + 6% push on the last line', layers='Page', eye='—', tin='Cut', tout='Cut'),
 88: dict(loc=STL + ' → ' + INS, size='Stool-level MCU → sandal insert', subj='D55/D56; new sandals', path='Ledger → face → sandal; slow push on sandal (approved push-in)', layers='FG old pair · MG feet', eye='Mithu to POV', tin='Cut', tout='Cut'),
 89: dict(loc=INS, size='ECU pledge page', subj='W05 written pledge (no lip-sync)', path='Slow 7% push, hold when complete', layers='Page', eye='—', tin='Cut', tout='Cut (sequence break)'),
 90: dict(loc=CLW, size='Board → door pan', subj='Class seven; Sumon at the door', path='Pan R from board to the doorway, settles on Sumon', layers='FG backs · MG sir · BG door', eye='Sumon looks down', tin='Cut', tout='Cut'),
 91: dict(loc=CLW, size='Door wide (K03 framing) → sir/Sumon closer', subj='D57 sir', path='Cut-in on D57; axis lock (door screen-right)', layers='FG backs · MG sir, Sumon', eye='Sir turns screen-right to Sumon', tin='Cut', tout='Cut'),
 92: dict(loc=CLW, size='Chest-up Sumon, static', subj='Sumon silent (no lip-sync)', path='Static hold', layers='MG Sumon · BG door', eye='Eyes down', tin='Cut', tout='Cut'),
 93: dict(loc=BEN, size='Front-row medium', subj='Mithu rises from the bench', path='Follow tilt up as he stands (no whip)', layers='FG desk · MG Mithu · BG surprised row', eye='Mithu screen-left toward sir/door', tin='Cut', tout='Cut'),
 94: dict(loc=BEN + ' → ' + CLW, size='Medium push → class wide', subj='D58', path='10% eye-level push on D58; class wide after', layers='—', eye='Mithu screen-left; class turns', tin='Cut', tout='Cut'),
 95: dict(loc=CLW, size='Lateral track', subj='Sir leads Sumon; D59', path='Gentle lateral move following the sir\'s hand', layers='FG backs · MG sir, Sumon', eye='Sir to Sumon', tin='Cut', tout='Cut'),
 96: dict(loc=BEN, size='Notebook FG; sir & Sumon soft BG', subj='Mithu writes; sir listens to Sumon', path='5% push', layers='FG copybooks · MG Mithu · BG sir, Sumon (aisle)', eye='Sir to Sumon', tin='Cut', tout='Cut'),
 97: dict(loc=CLW, size='Narrator POV wide, pull-back', subj='Class space', path='Slow pull-back (zoom 2.2→1.05)', layers='FG backs · MG sir, Sumon · BG board', eye='—', tin='Cut', tout='Cut (sequence break)'),
 98: dict(loc=SCH + ' → ' + BEN, size='Shot 01 match → medium', subj='Mithu already seated before the bell', path='Same lateral track as shot 1, then settle on Mithu', layers='—', eye='Mithu to his book', tin='Cut', tout='Cut'),
 99: dict(loc=INS + ' → ' + STL, size='Schoolbook → shop wide', subj='Mithu arrives with bag; Naim, Rehana', path='Match cut; slight push', layers='FG pavement · MG all · BG town', eye='Mithu L→R', tin='Cut', tout='Cut'),
 100: dict(loc=STL, size='Static observational wide', subj='Work continues; debts not finished', path='Static (no dramatic push)', layers='FG pavement · MG stall · BG town', eye='—', tin='Cut', tout='Cut'),
 101: dict(loc=INS, size='Register — shot 02 composition echo', subj='Regular attendance, no red ink', path='3% push (same as shot 2)', layers='Page', eye='—', tin='Cut', tout='Cut'),
 102: dict(loc=SCH + ' → clock → ' + BEN, size='Same position as earlier', subj='Old late run → present seated early', path='Match cut on the clock cue', layers='—', eye='—', tin='Cut', tout='Cut'),
 103: dict(loc=CLW, size='Wide', subj='Doorway, Mithu with his book', path='Slow push to the door, then drift toward Mithu', layers='FG backs · MG door · BG board', eye='—', tin='Cut', tout='Cut'),
 104: dict(loc=INS, size='Hands-only top-down', subj='Schoolbook in front, ledger beside', path='Slight 5% push to the book', layers='Book / ledger', eye='—', tin='Cut', tout='Cut'),
 105: dict(loc=BEN, size='Medium → wider POV', subj='Mithu writing; final question', path='Slow pull from medium to wider frame, leaving negative space', layers='FG POV copybook · MG Mithu · BG row', eye='Mithu to his book', tin='Cut', tout='Fade to black (60 fr)'),
}


def tc(t):
    m = int(t // 60)
    return f"{m}:{t - m * 60:05.2f}"


def beats(s):
    a, b = s['start'], s['end']
    out = [f"{d['id']} {d['speaker']} @{d['start']:.1f}s" for d in DLG if a - 0.05 <= d['start'] < b]
    if out:
        return ' · '.join(out)
    ids = s.get('anchor_sentences') or []
    if ids:
        return 'Narration: “' + SENT[ids[0]]['text'][:48] + '…”'
    return 'Narration'


lines = [
    '# Camera plan — all 105 shots',
    '',
    'Generated by `scripts/camera_plan.py` from `production/shot_times.json` (audio = timing authority) and the implemented shot code in `src/film/seqA–D.tsx`.',
    'Canvas 1920×1080 · 30 fps · 26 610 frames. All camera paths use cubic ease-in-out (`seg`/`camMove`/`camPath` in `src/film/anim.ts`); every move settles or hands off on a cut.',
    'Global rules: school screen-left / bazaar screen-right (no axis cross); Mithu & Rehana inside the counter, customers in front; push-ins reserved for red ink, sandals, blisters, W05 and the attendance entry (plus gentle motivated pushes on key lines);',
    'rain = locked wide + slow push; meeting = static; ending = slow POV. Narrator is a faceless POV (empty seat in reverse shots, no lip-sync). Lip-sync only for on-screen speakers (automatic from `production/visemes.json`).',
    '',
]
for s in SHOTS:
    n = s['shot']
    p = P[n]
    lines += [
        f"## SH{n:02d} — {s['title']}",
        f"- **Time / frames:** {tc(s['start'])} – {tc(s['end'])} · f{s['start_frame']}–{s['end_frame']} ({s['end_frame'] - s['start_frame']} fr)",
        f"- **Location / geography:** {p['loc']}",
        f"- **Size / angle:** {p['size']}",
        f"- **Subject:** {p['subj']}",
        f"- **Camera path & motivation:** {p['path']}",
        f"- **FG / MG / BG:** {p['layers']}",
        f"- **Eyelines / movement:** {p['eye']}",
        f"- **Audio beat:** {beats(s)}",
        f"- **Transition in / out:** {p['tin']} / {p['tout']}",
        '',
    ]
open(os.path.join(ROOT, 'production/camera_plan.md'), 'w').write('\n'.join(lines))
print('wrote camera_plan.md', len(SHOTS), 'shots')
