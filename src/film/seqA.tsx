// SEQ 01–04 · shots 1–27 (0:00 – 2:59.8). Staging follows the approved key-scene board.
import React from 'react';
import {ShotDef, Actor, exprAt, keyAt} from './core';
import {seg, camMove, camPath, push, posePath, walkTo, osc, lin, run, lerp, mixPose, sw, mcu, nod} from './anim';
import {sA, dA, dB, shotSents} from './timing';
import {InBed, Passers, StallCrowd, Chalk, homeGlow, Zm, pick, inClass, ClassWide, Bench, BENCH, mithuSeat, mithuStand, DeskBook, OpenBook, Stall, STALL, cupRow, Students, TypeOverlay, classMCU} from './stage';
import {RegisterInsert} from '../design/Inserts';
import {ClockInsert, StoveInsert, MilkInsert, JarInsert, CreditInsert} from './inserts2';
import {FatherPhotoInsert, KalshiInsert, WashCupInsert} from './inserts3';
import {SchoolExteriorSet, SCHOOL} from '../env/sets/SchoolExterior';
import {HomeSet, HOME, Mora, MORA_H} from '../env/sets/Home';
import {BoardSum, stallGlows} from '../design/EnvironmentSheets';
import {DRIVER_2} from '../characters/extras';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, MOU, CLASS_SIR, NARRATOR_MOTHER, CUSTOMER_A, CUSTOMER_B} from '../characters/cast';
import {Book, Kettle, TeaCup} from '../props/Props';
import {Rickshaw} from '../env/vehicles';
import {cproj} from '../env/sets/Classroom';
import {INK} from '../design/tokens';

const reg = <Book kind="register" s={0.5} y={-10} />;
const pour: Pose = {armR: {out: 14, fwd: 40, elbow: 50, hand: 'hold', front: true}, armL: {out: 10, fwd: 40, elbow: 70, hand: 'hold', front: true}, lean: 6};
const pourTilt: Pose = {armR: {out: 18, fwd: 55, elbow: 35, hand: 'hold', front: true, handRot: -25}, armL: {out: 10, fwd: 42, elbow: 72, hand: 'hold', front: true}, lean: 8};
const palm: Pose = {armR: {out: 20, fwd: 45, elbow: 50, hand: 'open', front: true}, armL: {out: 8, fwd: 4, elbow: 10}};
const pointBoard: Pose = {armR: {out: 50, fwd: 40, elbow: 20, hand: 'point', front: true}, armL: {out: 6, fwd: 10, elbow: 30, hand: 'hold', front: true}};
const write: Pose = {armR: {out: 60, fwd: 50, elbow: 40, hand: 'pinch', front: true}, armL: {out: 6, fwd: 10, elbow: 30, hand: 'hold', front: true}};
const wipe: Pose = {armR: {out: 12, fwd: 48, elbow: 40, hand: 'open', front: true}, armL: {out: 8, fwd: 30, elbow: 60, hand: 'relaxed', front: true}, lean: 10};

/** Mithu pouring tea: alternate raise/tilt every ~1.2 s while `on`. */
const pourAt = (g: number, seed = 0): Pose => mixPose(pour, pourTilt, (1 + osc(g, 36, seed)) / 2);

export const SEQ_A: ShotDef[] = [
  {
    shot: 1,
    tod: 'morning',
    render: (c) => {
      const cut = sA(shotSents(1)[1] + 1) - (c.g - c.f); // “অথচ … ষাট কাপ” → cup montage prelap
      if (c.f < cut) {
        const cam = camMove({x: 1300, y: 1250, zoom: 0.62}, {x: 2500, y: 1250, zoom: 0.62}, c.f, 0, cut);
        const sirLook = keyAt([[0, -20], [cut * 0.55, -20], [cut * 0.7, 40]], c.f);
        return (
          <SchoolExteriorSet
            uid="s1"
            cam={cam}
            tod="morning"
            frame={c.g}
            actors={
              <>
                <Students c={c} ground={SCHOOL.ground} n={7} x0={900} x1={3150} seed={3} />
                <Actor def={CLASS_SIR} x={3350} y={1500} turn={sirLook} pose={POSES.holdFront} holdR={reg} expr="stern" />
              </>
            }
          />
        );
      }
      const f = c.f - cut;
      const n = Math.min(8, 1 + Math.floor(f / 10));
      return <Stall c={c} uid="s1b" cam={{x: 1260, y: 1190, zoom: 2.0}} tod="dawn" back={<Actor def={MITHU} outfit="shop" x={1080} y={STALL.platform} turn={-20} pose={pourAt(c.g)} expr="determined" holdR={<Kettle s={0.55} y={-6} steam={0.5} />} />} front={cupRow(n, 1180)} />;
    },
    glows: (c) => (c.f >= sA(shotSents(1)[1] + 1) - (c.g - c.f) ? stallGlows({x: 1260, y: 1190, zoom: 2.0}, 'dawn') : []),
    overlay: (c) => {
      const cut = sA(shotSents(1)[1] + 1) - (c.g - c.f);
      return c.f > cut + 20 ? <TypeOverlay text="৬০ কাপ" o={seg(c.f, cut + 20, cut + 34) * (1 - seg(c.f, c.dur - 14, c.dur))} /> : null;
    },
  },
  {
    shot: 2,
    tod: 'neutral',
    render: (c) => (
      <Zm z={1 + 0.03 * seg(c.f, 0, c.dur)} cx={1180} cy={560}>
        <RegisterInsert ink="late" progress={seg(c.f, c.dur * 0.15, c.dur * 0.7)} handOut={seg(c.f, c.dur * 0.74, c.dur * 0.74 + 12)} />
      </Zm>
    ),
  },
  {
    shot: 3,
    tod: 'morning',
    render: (c) => {
      const [s0, s1, s2] = [sA(shotSents(3)[0]), sA(shotSents(3)[0] + 1), sA(shotSents(3)[0] + 2)].map((x) => x - (c.g - c.f));
      void s0;
      const p = pick(c.f, [s1, s2], ['class', '930', '1000']);
      if (p.item === '930') return <ClockInsert h={9} m={30} />;
      if (p.item === '1000') return <ClockInsert h={10} m={0} />;
      const cam = camMove({x: 960, y: 540, zoom: 1}, {x: 700, y: 600, zoom: 1.6}, c.f, 0, s1);
      return <ClassWide c={c} uid="s3" cam={cam} empty extra={[inClass(CLASS_SIR, 1.25, 8.6, {turn: -110, pose: pointBoard})]} board={<Chalk k="lesson" seed={1} />} />;
    },
  },
  {
    shot: 4,
    tod: 'morning',
    render: (c) => {
      const d1 = dA('D01') - (c.g - c.f);
      const mx = keyAt([[0, 4.2], [d1 - 25, 3.55]], c.f);
      const walking = c.f < d1 - 25;
      const d1b = dB('D01') - (c.g - c.f);
      // M1: wide → sir MCU for D01 → back to the wide for Mithu's reaction
      const cam = c.f >= d1 - 3 && c.f < d1b + 6 ? classMCU(0.6, 8.5, 168, {lead: -0.14}) : push({x: 1160, y: 500, zoom: 2.1}, 0.16, c.f, c.dur);
      const sirE = exprAt([[0, 'stern'], [d1, 'angry']], c.f);
      return (
        <ClassWide
          c={c}
          uid="s4"
          cam={cam}
          empty
          board={<Chalk k="lesson" seed={1} />}
          extra={[
            inClass(CLASS_SIR, 0.6, 8.5, {turn: keyAt([[0, -60], [d1 - 20, 60]], c.f), pose: sw(c.f, d1, POSES.holdFront, palm), holdL: reg, expr: sirE}),
            inClass(MITHU, mx, 7.95, {outfit: 'school', turn: -70, pose: walking ? posePath([[0, POSES.walkA], [12, POSES.walkB], [24, POSES.walkA], [36, POSES.walkB]], c.f % 36) : POSES.headDown, expr: 'ashamed'}),
          ]}
        />
      );
    },
  },
  {
    shot: 5,
    tod: 'morning',
    render: (c) => {
      const cam = camPath(
        [
          [0, {x: 1160, y: 1218, zoom: 3.6}],
          [c.dur * 0.35, {x: 1160, y: 1218, zoom: 3.8}],
          [c.dur * 0.6, {x: 1172, y: 1242, zoom: 5.0}],
          [c.dur * 0.8, {x: 1172, y: 1242, zoom: 5.0}],
          [c.dur, {x: 1110, y: 1250, zoom: 3.0}],
        ],
        c.f,
      );
      const look = keyAt([[0, 0.16], [c.dur * 0.2, 0.05], [c.dur * 0.26, 0.16]], c.f);
      return <Bench c={c} uid="s5" cam={cam} back="neutral" look={15} mithu={mithuStand({pose: {...POSES.headDown, headNod: look}, talk: false})} />;
    },
  },
  {
    shot: 6,
    tod: 'morning',
    render: (c) => {
      const pose = posePath([[0, POSES.strap], [c.dur * 0.35, POSES.sit], [c.dur * 0.7, POSES.sitWrite]], c.f);
      return <Bench c={c} uid="s6" cam={camMove({x: 1000, y: 1270, zoom: 2.2}, {x: 1120, y: 1250, zoom: 2.6}, c.f, 0, c.dur)} mithu={mithuSeat({pose, expr: 'tired'})} desk={<>{c.f > c.dur * 0.55 ? <OpenBook x={BENCH.mithuX + 40} /> : <DeskBook />}<OpenBook x={BENCH.narratorX} /></>} />;
    },
  },
  {
    shot: 7,
    tod: 'morning',
    render: (c) => {
      if (c.f < c.dur * 0.72) {
        const reveal = seg(c.f, 10, c.dur * 0.65);
        return (
          <ClassWide
            c={c}
            uid="s7"
            cam={camMove({x: 960, y: 520, zoom: 1.4}, {x: 960, y: 450, zoom: 2.0}, c.f, 0, c.dur * 0.7)}
            extra={[inClass(CLASS_SIR, 1.25, 8.6, {turn: -150, pose: posePath([[0, write], [20, {...write, armR: {...write.armR, out: 70}}], [40, write]], c.f % 40)})]}
            board={
              <g>
                <clipPath id="s7clip">
                  <rect x={cproj(-2, 2.45, 9.39).x} y={cproj(-2, 2.45, 9.39).y} width={(cproj(2, 2.45, 9.39).x - cproj(-2, 2.45, 9.39).x) * reveal} height={cproj(-2, 1.05, 9.39).y - cproj(-2, 2.45, 9.39).y} />
                </clipPath>
                <g clipPath="url(#s7clip)">
                  <BoardSum />
                </g>
              </g>
            }
          />
        );
      }
      return <Bench c={c} uid="s7b" cam={{x: 1150, y: 1240, zoom: 3.6}} mithu={mithuSeat({pose: POSES.sit, expr: "determined", turn: -20})} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />;
    },
  },
  {
    shot: 8,
    tod: 'morning',
    render: (c) => {
      const d = dA('D02') - (c.g - c.f);
      const db = dB('D02') - (c.g - c.f);
      // M1: sir MCU (board on the left of frame) for D02, then ease out to the class wide
      const m2 = classMCU(1.25, 8.6, 168, {span: 0.85, lead: 0.16});
      const cam = c.f < d - 3 ? {x: 960, y: 430, zoom: 2.2} : c.f < db + 6 ? m2 : camMove(m2, {x: 960, y: 560, zoom: 1.15}, c.f, db + 6, c.dur);
      const turn = keyAt([[0, -150], [d - 10, -150], [d + 14, 30]], c.f);
      return <ClassWide c={c} uid="s8" cam={cam} board={<Chalk k="sum" />} extra={[inClass(CLASS_SIR, 1.25, 8.6, {turn, pose: sw(c.f, d, pointBoard, palm), expr: 'neutral'})]} />;
    },
  },
  {
    shot: 9,
    tod: 'morning',
    render: (c) => (
      <Bench c={c} uid="s9" cam={push({x: 1120, y: 1250, zoom: 2.6}, 0.12, c.f, c.dur, 0, 0.5)} back="surprised" look={20} mithu={mithuSeat({pose: POSES.sit, expr: exprAt([[0, 'neutral'], [dA('D03') - (c.g - c.f) - 6, 'determined']], c.f), turn: -25})} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} text="২৫০ × ৫" /></>} />
    ),
  },
  {
    shot: 10,
    tod: 'morning',
    render: (c) => {
      const d5 = dA('D05') - (c.g - c.f);
      if (c.f < d5 - 6) {
        const p = cproj(1.25, 0, 8.6);
        return <ClassWide c={c} uid="s10" cam={{x: p.x, y: p.y - 150, zoom: 4.2}} board={<Chalk k="solved" />} extra={[inClass(CLASS_SIR, 1.25, 8.6, {turn: 20, pose: palm, expr: 'surprised'})]} />;
      }
      return <Bench c={c} uid="s10b" cam={push({x: 1140, y: 1245, zoom: 2.9}, 0.1, c.f - d5, c.dur - d5)} back="surprised" look={25} mithu={mithuSeat({pose: POSES.sit, expr: exprAt([[0, 'gentle'], [dB('D05') - (c.g - c.f) - d5, 'happy']], c.f - d5), turn: -25})} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} text="২৫০ × ৫" /></>} />;
    },
  },
  {
    shot: 11,
    tod: 'night',
    glows: (c) => (c.f < sA(27) - (c.g - c.f) - 8 ? [{x: 960, y: 520, r: 760, strength: 0.75}] : [{x: 880, y: 600, r: 700, strength: 0.9}]),
    render: (c) => {
      // C18: father's death → his framed (faceless) photo + medicine; debt line → the family, nobody smiling.
      const s2 = sA(27) - (c.g - c.f) - 8;
      if (c.f < s2) return <Zm z={1 + 0.06 * seg(c.f, 0, s2)} cx={960} cy={480}>{<FatherPhotoInsert p={seg(c.f, 0, s2)} />}</Zm>;
      return (
      <HomeSet
        uid="s11"
        cam={{x: 1180, y: 1150, zoom: 1.1}}
        tod="night"
        window="dark"
        actorsBack={<Mora x={1360} y={HOME.floor} />}
        actors={
          <>
            <Actor def={REHANA} x={1360} y={HOME.floor - MORA_H} anchor="hip" pose={posePath([[0, POSES.holdFront], [c.dur * 0.5, {...POSES.holdFront, headNod: 0.14}]], c.f)} turn={-15} expr={exprAt([[0, 'tired'], [c.dur * 0.45, 'sad']], c.f)} holdR={<rect x={-22} y={-40} width={44} height={56} fill="#efe6cf" stroke={INK} strokeWidth={2} />} />
            <Actor def={MITHU} outfit="shop" x={1620} y={HOME.floor} turn={keyAt([[0, -60], [c.dur * 0.4, -60], [c.dur * 0.6, 20]], c.f)} pose={POSES.holdFront} holdR={<Book kind="maths" s={0.3} y={-20} />} expr="worried" />
            <Actor def={MOU} x={900} y={HOME.floor} turn={30} pose={{...POSES.holdFront, headNod: 0.12}} expr="sad" />
          </>
        }
      />
      );
    },
  },
  {
    shot: 12,
    tod: 'day',
    render: (c) => {
      const bx = 3400 - c.f * 22;
      const cam = camMove({x: 1900, y: 1230, zoom: 0.6}, {x: 1250, y: 1200, zoom: 0.78}, c.f, 0, c.dur);
      return (
        <Stall
          c={c}
          uid="s12"
          cam={cam}
          bus={{x: bx}}
          back={
            <>
              <Actor def={REHANA} x={900} y={STALL.platform} turn={20} pose={pourAt(c.g, 2)} holdR={<Kettle s={0.55} y={-6} />} />
            </>
          }
          front={
            <>
              <Actor def={CUSTOMER_A} x={760} y={STALL.benchSeat + 12} anchor="hip" pose={{...POSES.sit, armR: {out: 10, fwd: 60, elbow: 90, hand: 'hold', front: true}}} holdR={<TeaCup s={1.0} y={6} />} turn={60} shadow={false} />
              <Actor def={CUSTOMER_B} x={1450} y={STALL.ground} turn={-50} pose={POSES.standRelaxed} />
              {/* M15: the bus stand is busy — passers-by on the pavement */}
              <Students c={c} ground={STALL.ground + 40} n={4} x0={600} x1={4200} seed={31} />
            </>
          }
        />
      );
    },
  },
  {
    shot: 13,
    tod: 'day',
    render: (c) => {
      const cams = [
        {x: 1050, y: 900, zoom: 2.6},
        {x: 900, y: 1440, zoom: 2.4},
        {x: STALL.jarX, y: 1180, zoom: 4.2},
        {x: 1390, y: 1190, zoom: 3.4},
      ];
      const p = pick(c.f, [c.dur * 0.25, c.dur * 0.5, c.dur * 0.75], cams);
      return <Stall c={c} uid="s13" cam={push(p.item, 0.04, c.f - p.f0, c.dur / 4)} back={null} />;
    },
  },
  {
    shot: 14,
    tod: 'day',
    render: (c) => (
      <Stall
        c={c}
        uid="s14"
        cam={push({x: 1000, y: 1250, zoom: 1.35}, 0.08, c.f, c.dur)}
        back={
          <>
            <Actor def={REHANA} x={920} y={STALL.platform} turn={10} pose={POSES.holdFront} holdR={<TeaCup s={1.0} y={8} />} expr={exprAt([[0, 'tired'], [c.dur * 0.5, 'gentle']], c.f)} />
            <Actor def={MITHU} outfit="shop" x={1200} y={STALL.platform} turn={-35} pose={posePath([[0, POSES.stand], [c.dur * 0.4, POSES.holdFront]], c.f)} holdR={<TeaCup s={1.0} y={8} tea="milk" />} expr="gentle" />
          </>
        }
        front={<Actor def={MOU} x={760} y={STALL.benchSeat + 10} anchor="hip" pose={POSES.sit} turn={40} shadow={false} expr="happy" />}
      />
    ),
  },
  {
    shot: 15,
    tod: 'day',
    render: (c) => {
      const off = c.g - c.f;
      const d7a = dA('D07') - off;
      const d7b = dB('D07') - off;
      const onMother = c.f >= d7a - 4 && c.f < d7b + 6;
      const cam = onMother ? push({x: 1250, y: 1230, zoom: 2.0}, 0.05, c.f - d7a, d7b - d7a) : push({x: 1060, y: 1260, zoom: 1.6}, 0.06, c.f, c.dur);
      const rehE = exprAt([[0, 'worried'], [d7b, 'tired'], [dA('D08') - off, 'gentle']], c.f);
      return (
        <Stall
          c={c}
          uid="s15"
          cam={cam}
          back={<Actor def={REHANA} x={920} y={STALL.platform} turn={onMother ? 50 : 35} pose={{...posePath([[0, POSES.holdFront], [60, {...POSES.holdFront, armR: {...POSES.holdFront.armR, elbow: 70}}], [120, POSES.holdFront]], c.f % 120), ...(onMother ? {headNod: -0.06, headTurn: 12} : {})}} expr={rehE} />} // M13: eye-line up to the narrator's mother while they talk
          front={<Actor def={NARRATOR_MOTHER} x={1300} y={STALL.ground} turn={-45} pose={sw(c.f, d7a, POSES.standRelaxed, POSES.palmsOpen)} expr="gentle" />}
        />
      );
    },
  },
  {
    shot: 16,
    tod: 'dawn4',
    glows: () => [{x: 880, y: 600, r: 700, strength: 1}],
    render: (c) => {
      // M14: actually wake up — asleep on the chouki at 4 a.m., eyes open, then he is up wiping his eyes
      const up = Math.round(c.dur * 0.42);
      if (c.f < up)
        return <HomeSet uid="s16a" cam={camMove({x: 1600, y: 1180, zoom: 2.3}, {x: 1560, y: 1160, zoom: 2.45}, c.f, 0, up)} tod="dawn4" window="dark" actors={<InBed def={MITHU} outfit="shop" f={c.g} expr="tired" wake={seg(c.f, up * 0.45, up * 0.6) * (c.f % 50 < 4 ? 0.3 : 1)} />} />;
      const pose = posePath([[0, POSES.wipeEyes], [c.dur * 0.7, POSES.wipeEyes], [c.dur * 0.92, POSES.stand]], c.f);
      return (
        <HomeSet
          uid="s16"
          cam={camMove({x: 820, y: 1200, zoom: 1.7}, {x: 1100, y: 1150, zoom: 1.1}, c.f, c.dur * 0.3, c.dur)}
          tod="dawn4"
          window="dark"
          actorsBack={<Actor def={MITHU} outfit="shop" x={700} y={HOME.floor + 6} turn={25} pose={pose} expr="tired" blink={c.f < 20 ? 0.7 : undefined} />}
          actors={<Actor def={REHANA} x={1320} y={HOME.floor} turn={-50} expr="tired" pose={POSES.holdFront} />}
        />
      );
    },
  },
  {
    shot: 17,
    tod: 'dawn',
    render: (c) => {
      // C9: “দোকানের পানি আনতো” → kalshi into the drum; “কাপ ধুইতো” → scrubbing an EMPTY cup.
      const cut = Math.min(c.dur - 30, sA(43) - (c.g - c.f) - 2);
      if (c.f < cut) return <Zm z={1 + 0.03 * seg(c.f, 0, cut)}>{<KalshiInsert f={c.g} p={seg(c.f, 2, cut * 0.6)} />}</Zm>;
      return <Zm z={1 + 0.04 * seg(c.f, cut, c.dur)}>{<WashCupInsert f={c.g} />}</Zm>;
    },
  },
  {shot: 18, tod: 'neutral', render: (c) => <Zm z={1 + 0.05 * seg(c.f, c.dur * 0.6, c.dur)} cy={500}>{<StoveInsert p={seg(c.f, 6, c.dur * 0.55)} f={c.g} />}</Zm>},
  {shot: 19, tod: 'neutral', render: (c) => <Zm z={1 + 0.06 * seg(c.f, 0, c.dur)}>{<MilkInsert p={seg(c.f, c.dur * 0.4, c.dur * 0.9)} f={c.g} />}</Zm>},
  {
    shot: 20,
    tod: 'dawn',
    glows: (c) => (c.f >= c.dur * 0.45 ? stallGlows(STALL.base, 'dawn') : []),
    render: (c) => {
      if (c.f < c.dur * 0.45) return <JarInsert p={seg(c.f, 0, c.dur * 0.4)} />;
      const f = c.f - c.dur * 0.45;
      return (
        <Stall
          c={c}
          uid="s20"
          cam={{x: 1500, y: 1220, zoom: 0.62}}
          tod="dawn"
          shutter={Math.max(0, 0.35 - f / 40)}
          bus={{x: 3800 - f * 16, scheme: 1}}
          back={
            <>
              <Actor def={MITHU} outfit="shop" x={1150} y={STALL.platform} turn={30} pose={sw(f, 30, POSES.holdFront, pourAt(c.g))} holdR={f > 30 ? <Kettle s={0.55} y={-6} /> : undefined} expr="determined" />
              <Actor def={REHANA} x={850} y={STALL.platform} turn={15} pose={POSES.holdFront} expr="tired" />
            </>
          }
          front={<><Passers c={c} ground={STALL.ground + 40} n={3} x0={-300} x1={3600} seed={5} /><StallCrowd c={{...c, f}} arrive={[0, 0, 0, 10, 34, 58]} /></>}
        />
      );
    },
  },
  {
    shot: 21,
    tod: 'day',
    render: (c) => {
      const cam = camMove({x: 1900, y: 1240, zoom: 0.95}, {x: 1150, y: 1240, zoom: 1.05}, c.f, 0, c.dur * 0.85);
      const drv = walkTo(c.f, 0, c.dur * 0.6, 2500, 1820, 110);
      const rk = 2900 - Math.min(c.f, c.dur * 0.7) * 3;
      return (
        <Stall
          c={c}
          uid="s21"
          cam={cam}
          back={
            <>
              <Actor def={REHANA} x={820} y={STALL.platform} turn={20} pose={POSES.holdFront} />
              <Actor def={MITHU} outfit="shop" x={1080} y={STALL.platform} turn={keyAt([[0, -10], [sA(50) - (c.g - c.f) + 8, -10], [sA(50) - (c.g - c.f) + 18, 25]], c.f)} pose={pourAt(c.g)} expr="happy" holdR={<Kettle s={0.55} y={-6} />} />
            </>
          }
          front={
            <>
              <StallCrowd c={c} n={4} call={{k: 3, at: sA(50) - (c.g - c.f)}} />
              <Actor def={DRIVER_2} x={drv.x} y={STALL.ground + 30} turn={drv.moving ? -80 : -40} pose={drv.pose} talk={false} />
              <Rickshaw x={rk} y={1800} s={0.8} seed={4} frame={c.g} speed={c.f < c.dur * 0.7 ? 3 : 0} />
            </>
          }
        />
      );
    },
  },
  {
    shot: 22,
    tod: 'day',
    render: (c) => {
      const off = c.g - c.f;
      const d10 = dA('D10') - off;
      const cam = c.f < d10 + 50 ? {x: 1180, y: 1230, zoom: 1.3} : push({x: 1120, y: 1200, zoom: 2.2}, 0.06, c.f - d10 - 50, c.dur - d10 - 50);
      return (
        <Stall
          c={c}
          uid="s22"
          cam={cam}
          back={
            <>
              <Actor def={REHANA} x={820} y={STALL.platform} turn={20} pose={POSES.holdFront} />
              <Actor def={MITHU} outfit="shop" x={1080} y={STALL.platform} turn={keyAt([[0, -40], [d10, 30], [d10 + 30, -20]], c.f)} pose={sw(c.f, d10 + 30, POSES.holdFront, pourAt(c.g))} expr="happy" holdR={<Kettle s={0.55} y={-6} />} />
            </>
          }
          front={
            <>
              <Actor def={CUSTOMER_A} x={780} y={STALL.benchSeat + 12} anchor="hip" pose={POSES.sit} turn={60} shadow={false} expr="happy" />
              <Actor def={CUSTOMER_B} x={1640} y={STALL.ground} turn={-60} pose={POSES.standRelaxed} expr="neutral" />
              {cupRow(c.f > d10 + 60 ? 2 : 1, 1150)}
            </>
          }
        />
      );
    },
  },
  {shot: 23, tod: 'neutral', render: (c) => <Zm z={1.02 + 0.04 * seg(c.f, 0, c.dur)}>{<CreditInsert p={seg(c.f, 6, c.dur * 0.9)} />}</Zm>},
  {
    shot: 24,
    tod: 'day',
    render: (c) => {
      const cut = c.dur * 0.38;
      if (c.f < cut) {
        return (
          <Stall
            c={c}
            uid="s24"
            cam={{x: 1100, y: 1200, zoom: 2.0}}
            back={<Actor def={MITHU} outfit="school" x={1120} y={STALL.platform} pose={c.f < cut - 28 ? posePath([[0, wipe], [15, {...wipe, armR: {...wipe.armR, out: 30}}], [30, wipe]], c.f % 30) : posePath([[0, {...POSES.strap, armR: {...POSES.strap.armR, elbow: 60, fwd: 40}}], [14, POSES.strap]], c.f - (cut - 28))} turn={c.f < cut - 28 ? -10 : -45} expr="determined" />} /* M14: bag goes onto the shoulder */
          />
        );
      }
      const gate = c.dur * 0.8;
      if (c.f >= gate) {
        // M14: he reaches the school gate as the first bell is due
        const g = c.f - gate;
        const gx = 200 + g * 13;
        return <SchoolExteriorSet uid="s24g" hideFg cam={{x: 760, y: 1250, zoom: 1.0}} tod="morning" frame={c.g} actors={<><Students c={c} ground={SCHOOL.ground} n={3} x0={1100} x1={2400} seed={47} /><Actor def={MITHU} outfit="school" x={gx} y={SCHOOL.ground} turn={75} pose={run(g * 13)} expr="determined" /></>} />;
      }
      const f = c.f - cut;
      const x = 1100 - f * 14;
      return (
        <Stall
          c={c}
          uid="s24b"
          cam={{x: Math.max(250, x + 200), y: 1240, zoom: 0.85}}
          back={<Actor def={REHANA} x={950} y={STALL.platform} turn={-20} pose={sw(f, 50, POSES.wave, POSES.holdFront)} expr="gentle" />}
          front={<><Students c={c} ground={STALL.ground + 50} n={3} x0={900} x1={4000} seed={44} /><Actor def={MITHU} outfit="school" x={x} y={STALL.ground + 135} turn={-75} pose={run(f * 14)} expr="determined" /></>}
        />
      );
    },
  },
  {
    shot: 25,
    tod: 'afternoon',
    render: (c) => <Bench c={c} uid="s25" tod="afternoon" cam={push({x: 1100, y: 1250, zoom: 2.3}, 0.08, c.f, c.dur, 0.4, 1)} back="neutral" mithu={mithuStand({outfit: 'school', pose: POSES.strap, expr: 'tired', turn: keyAt([[0, -30], [c.dur * 0.25, -30], [c.dur * 0.4, -4]], c.f), def: MITHU})} desk={<OpenBook x={BENCH.narratorX} />} />, // M13: he turns to the POV lens for the narrator's question
  },
  {
    shot: 26,
    tod: 'night',
    glows: (c) => (c.f < c.dur * 0.3 ? [] : homeGlow(HOME.medium)),
    render: (c) => {
      // shop counter closing → home ledger with mother → night maths (storyboard match cuts)
      const p = pick(c.f, [c.dur * 0.3, c.dur * 0.66], [0, 1, 2]);
      if (p.i === 0)
        return <Stall c={c} uid="s26a" tod="afternoon" cam={{x: 1120, y: 1200, zoom: 2.0}} back={<Actor def={MITHU} outfit="shop" x={1120} y={STALL.platform} turn={-10} pose={posePath([[0, wipe], [15, {...wipe, armR: {...wipe.armR, out: 30}}], [30, wipe]], c.f % 30)} expr="tired" />} />;
      if (p.i === 1)
        return (
          <HomeSet
            uid="s26b"
            cam={camMove({x: 1450, y: 1200, zoom: 1.5}, {x: 1500, y: 1190, zoom: 1.6}, c.f, p.f0, p.f1)}
            tod="night"
            window="dark"
            actorsBack={<><Mora x={1340} y={HOME.floor} /><Mora x={1640} y={HOME.floor} /></>}
            actors={
              <>
                <Actor def={REHANA} x={1340} y={HOME.floor - MORA_H} anchor="hip" pose={POSES.sit} turn={35} expr="gentle" />
                <Actor def={MITHU} outfit="shop" x={1640} y={HOME.floor - MORA_H} anchor="hip" pose={{...POSES.sit, armR: {out: 12, fwd: 50, elbow: 60, hand: 'point', front: true}}} turn={-35} expr="tired" holdL={<Book kind="credit" s={0.35} y={-10} />} />
              </>
            }
          />
        );
      return (
        <HomeSet
          uid="s26c"
          cam={push({x: 640, y: 1250, zoom: 2.2}, 0.05, c.f - p.f0, c.dur - p.f0)}
          tod="night"
          window="dark"
          actorsBack={<Mora x={600} y={HOME.floor} />}
          actors={<Actor def={MITHU} outfit="shop" x={600} y={HOME.floor - MORA_H} anchor="hip" pose={POSES.sitWrite} turn={20} expr="tired" holdL={<Book kind="maths" s={0.5} y={-14} />} />}
        />
      );
    },
  },
  {
    shot: 27,
    tod: 'night',
    glows: () => homeGlow({x: 640, y: 1150, zoom: 3.0}),
    render: (c) => {
      const d14 = dA('D14') - (c.g - c.f);
      const e = exprAt([[0, 'tired'], [d14 + 50, 'gentle']], c.f);
      const cam = camPath([[0, {x: 640, y: 1150, zoom: 3.0}], [c.dur * 0.45, {x: 650, y: 1290, zoom: 3.2}], [c.dur * 0.75, {x: 640, y: 1150, zoom: 3.2}]], c.f);
      return (
        <HomeSet
          uid="s27"
          cam={cam}
          tod="night"
          window="dark"
          actorsBack={<Mora x={600} y={HOME.floor} />}
          actors={<Actor def={MITHU} outfit="shop" x={600} y={HOME.floor - MORA_H} anchor="hip" pose={POSES.sitWrite} turn={20} expr={e} blink={c.f < d14 && c.f % 90 < 14 ? 0.6 : undefined} holdL={<Book kind="maths" s={0.5} y={-14} />} />}
        />
      );
    },
  },
];
void lerp;
void lin;
