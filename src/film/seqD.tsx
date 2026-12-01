// SEQ 11–14 · shots 81–105 (11:17.1 – 14:47.0). Staging follows KS13–KS15.
import React from 'react';
import {ShotDef, Actor, exprAt, keyAt} from './core';
import {seg, camMove, camPath, push, posePath, walkTo, walk, run, osc, mixPose, sw, mcu, nod} from './anim';
import {dA, dB, sA} from './timing';
import {NewLedgerInsert, PledgePageInsert, ShirtAromaInsert} from './inserts3';
import {Chalk, Zm, pick, inClass, ClassWide, Bench, BENCH, mithuSeat, mithuStand, DeskBook, OpenBook, Stall, STALL, Students, EXTRAS, EXTRAS_BAG, classMCU} from './stage';
import {RegisterInsert, LedgerInsert, BlisterInsert, FloorInsert} from '../design/Inserts';
import {ResultInsert, PledgeInsert, ClockInsert, BookLedgerInsert, NotebookInsert} from './inserts2';
import {SchoolExteriorSet, SCHOOL} from '../env/sets/SchoolExterior';
import {HomeSet, HOME, Mora, MORA_H} from '../env/sets/Home';
import {Character} from '../characters/Character';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, MOU, CLASS_SIR, NAIM, SUMON, CUSTOMER_A, CUSTOMER_B} from '../characters/cast';
import {Book, Kettle, TeaCup, SandalPair} from '../props/Props';
import {Cam} from '../env/Stage';
import {cproj} from '../env/sets/Classroom';
import {INK} from '../design/tokens';

const reg = <Book kind="register" s={0.5} y={-10} />;
const palm: Pose = {armR: {out: 20, fwd: 45, elbow: 50, hand: 'open', front: true}, armL: {out: 8, fwd: 4, elbow: 10}};
const pour: Pose = {armR: {out: 14, fwd: 40, elbow: 50, hand: 'hold', front: true}, armL: {out: 10, fwd: 40, elbow: 70, hand: 'hold', front: true}, lean: 6};
const pourTilt: Pose = {armR: {out: 18, fwd: 55, elbow: 35, hand: 'hold', front: true, handRot: -25}, armL: {out: 10, fwd: 42, elbow: 72, hand: 'hold', front: true}, lean: 8};
const pourAt = (g: number, seed = 0): Pose => mixPose(pour, pourTilt, (1 + osc(g, 36, seed)) / 2);
const resultPaper = <rect x={-30} y={-60} width={60} height={80} fill="#fbf6ea" stroke={INK} strokeWidth={2} />;
// M14: the hand really rests ON Mithu's head (raised forward arm, open palm)
const handOnHead: Pose = {armR: {out: 40, fwd: 100, elbow: 12, hand: 'open', front: true, handRot: 40}, armL: {out: 8, fwd: 30, elbow: 70, hand: 'hold', front: true}};
const writeSit: Pose = POSES.sitWrite;

/** Sumon at the classroom door (screen-right), same spot as Mithu in shot 4 (axis lock). */
const sumonDoor = (o: object = {}) => inClass(SUMON, 3.55, 7.95, {outfit: 'school', turn: -70, pose: POSES.headDown, expr: 'ashamed', talk: false, ...o});

/** After-school stall (K30 geography): Rehana (new sandals) left, Naim at the stove, Mithu on the bench. */
const Resolution: React.FC<{c: {g: number; f: number; dur: number; t: number}; cam: Cam; uid: string; mithu?: object | false; rehana?: object; naim?: object; customers?: boolean; mithuEnter?: number}> = ({c, cam, uid, mithu, rehana, naim, customers}) => (
  <Stall
    c={c}
    uid={uid}
    tod="afternoon"
    cam={cam}
    back={
      <>
        <Actor def={REHANA} x={860} y={STALL.platform} turn={25} expr="gentle" newSandals pose={{...POSES.holdFront, lean: 8}} holdR={<Book kind="credit" s={0.4} y={-10} />} {...rehana} />
        <Actor def={NAIM} x={1300} y={STALL.platform} turn={-25} pose={pourAt(c.g, 5)} holdR={<Kettle s={0.55} y={-6} steam={0.5} />} talk={false} {...naim} />
      </>
    }
    front={
      <>
        {mithu === false ? null : <Actor def={MITHU} outfit="school" x={1000} y={STALL.benchSeat + 12} anchor="hip" pose={writeSit} turn={35} shadow={false} expr="happy" holdL={<Book kind="personal" s={0.4} y={-10} />} {...mithu} />}
        {customers ? (
          <>
            <Actor def={CUSTOMER_A} x={1640} y={STALL.ground} turn={-60} pose={{...POSES.standRelaxed, armR: {out: 10, fwd: 60, elbow: 90, hand: 'hold', front: true}}} holdR={<TeaCup s={1.0} y={6} />} talk={false} />
            <Actor def={CUSTOMER_B} x={1820} y={STALL.ground + 10} turn={-70} pose={POSES.standRelaxed} talk={false} />
          </>
        ) : null}
      </>
    }
  />
);

export const SEQ_D: ShotDef[] = [
  {
    shot: 81,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const sirA = dA('D50') - off - 10;
      const miA = dA('D51') - off - 8;
      if (c.f < sirA) return <Zm z={1 + 0.05 * seg(c.f, 0, sirA)}>{<BlisterInsert sleeve="#fbfaf6" sleeveLine="#e2ddd0" scars bg="class" />}</Zm>;
      if (c.f < miA) return <Bench c={c} uid="s81s" cam={{x: 820, y: 1100, zoom: 3.0}} mithu={<><Actor def={CLASS_SIR} x={800} y={BENCH.floor - 4} turn={50} pose={POSES.holdFront} holdL={reg} expr="gentle" />{mithuSeat({def: MITHU, outfit: 'clean', pose: POSES.sit, turn: -30, expr: 'neutral'})}</>} desk={<OpenBook x={BENCH.narratorX} />} />;
      return <Bench c={c} uid="s81m" cam={push({x: 1150, y: 1210, zoom: 3.2}, 0.04, c.f - miA, c.dur - miA)} mithu={<><Actor def={CLASS_SIR} x={800} y={BENCH.floor - 4} turn={50} pose={POSES.holdFront} holdL={reg} expr="gentle" />{mithuSeat({def: MITHU, outfit: 'clean', pose: POSES.sit, turn: -30, expr: 'happy'})}</>} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />;
    },
  },
  {
    shot: 82,
    tod: 'morning',
    render: (c) => {
      if (c.f < c.dur * 0.55) return <Zm z={1 + 0.06 * seg(c.f, 0, c.dur * 0.55)} cx={760} cy={430}>{<ResultInsert later p={seg(c.f, 0, 20)} />}</Zm>;
      const f = c.f - c.dur * 0.55;
      return <SchoolExteriorSet uid="s82" cam={camMove(SCHOOL.verandah, {...SCHOOL.verandah, zoom: 1.2, x: 2300}, f, 0, c.dur * 0.45)} tod="morning" frame={c.g} actors={<><Actor def={MITHU} outfit="clean" x={2300} y={1500} turn={20} pose={POSES.holdFront} holdR={resultPaper} expr="proud" talk={false} /><Actor def={EXTRAS[0]} outfit="school" x={2550} y={1500} turn={-40} expr="happy" talk={false} /></>} />;
    },
  },
  {
    shot: 83,
    tod: 'day',
    render: (c) => {
      // C20: “স্কুলে আইসা ফলাফল দেখলেন” — at SCHOOL (verandah). She arrives, takes the paper, a long look;
      // the push ends on her face in the upper third (no heads at the bottom edge).
      const off = c.g - c.f;
      const take = sA(242) - off - 6;
      const rx = keyAt([[0, 2950], [take - 14, 2470]], c.f);
      const walking = c.f < take - 14;
      const hasPaper = c.f >= take;
      const cam = camPath([[0, {x: 2560, y: 1230, zoom: 1.25}], [take, {x: 2420, y: 1200, zoom: 1.45}], [c.dur, {x: 2370, y: 1205, zoom: 2.9}]], c.f);
      return (
        <SchoolExteriorSet
          uid="s83"
          hideFg
          cam={cam}
          tod="morning"
          frame={c.g}
          actors={
            <>
              <Actor def={MITHU} outfit="clean" x={2240} y={1500} turn={keyAt([[0, 40], [take - 30, 30]], c.f)} pose={hasPaper ? POSES.standRelaxed : {...POSES.holdFront, armR: {out: 20, fwd: 70, elbow: 30, hand: 'hold', front: true}}} holdR={hasPaper ? undefined : resultPaper} expr="proud" talk={false} />
              <Actor def={REHANA} outfit="meeting" x={rx} y={1500} turn={walking ? -75 : -25} pose={walking ? walk(c.f * 4, 115) : hasPaper ? {...POSES.holdFront, headNod: 0.16} : POSES.standRelaxed} holdR={hasPaper ? resultPaper : undefined} expr={exprAt([[0, 'worried'], [take, 'surprised'], [take + 60, 'crying']], c.f)} talk={false} />
            </>
          }
        />
      );
    },
  },
  {
    shot: 84,
    tod: 'day',
    render: (c) => {
      const off = c.g - c.f;
      const d52 = dA('D52') - off;
      const d52b = dB('D52') - off;
      // M1: Rehana MCU for D52, then the family two-shot
      const cam = c.f >= d52 - 3 && c.f < d52b + 8 ? mcu(1460, HOME.floor, 152, {lead: -0.13}) : camPath([[0, {x: 1420, y: 1180, zoom: 1.35}], [d52, {x: 1500, y: 1080, zoom: 2.0}], [c.dur, {x: 1530, y: 1060, zoom: 2.5}]], c.f);
      return <HomeSet uid="s84" cam={cam} tod="day" window="day" lamp={false} actors={<><Actor def={MOU} x={1180} y={HOME.floor} turn={30} expr="happy" /><Actor def={REHANA} x={1460} y={HOME.floor} turn={40} expr={exprAt([[0, 'crying'], [dB('D52') - off, 'gentle']], c.f)} pose={sw(c.f, d52 - 20, POSES.holdFront, handOnHead)} holdL={resultPaper} /><Actor def={MITHU} outfit="school" x={1525} y={HOME.floor} turn={-45} expr={exprAt([[0, 'proud'], [d52, 'gentle']], c.f)} pose={{...(c.f > d52 + 30 ? {...POSES.stand, armR: {out: 16, fwd: 40, elbow: 118, cross: 40, hand: 'hold', front: true}} : POSES.stand), ...(c.f > d52 - 20 ? {lean: 10 * seg(c.f, d52 - 20, d52), headNod: 0.1 * seg(c.f, d52 - 20, d52)} : {})}} /></>} />;
    },
  },
  {
    shot: 85,
    tod: 'afternoon',
    render: (c) => {
      const cam = camPath([[0, {x: 1500, y: 1220, zoom: 0.7}], [c.dur * 0.3, {x: 1450, y: 1220, zoom: 1.0}], [c.dur * 0.65, {x: 900, y: 1200, zoom: 1.25}], [c.dur, {x: 700, y: 1240, zoom: 1.2}]], c.f);
      const m = walkTo(c.f, c.dur * 0.55, c.dur, 200, 560, 120, POSES.strap, POSES.strap);
      return <Resolution c={c} uid="s85" cam={cam} customers mithu={{x: m.x, y: STALL.ground + 20, anchor: 'feet', turn: m.moving ? 75 : 40, pose: m.pose, holdL: undefined, expr: 'happy', shadow: true}} />;
    },
  },
  {
    shot: 86,
    tod: 'afternoon',
    render: (c) => {
      const cam = camMove({x: 1100, y: 1250, zoom: 2.0}, {x: 1060, y: 1230, zoom: 1.6}, c.f, 0, c.dur * 0.6);
      return (
        <Stall
          c={c}
          uid="s86"
          tod="afternoon"
          cam={cam}
          back={<Actor def={NAIM} x={1300} y={STALL.platform} turn={-25} pose={pourAt(c.g, 5)} holdR={<Kettle s={0.55} y={-6} steam={0.5} />} talk={false} />}
          front={
            <>
              <Actor def={REHANA} x={760} y={STALL.benchSeat + 12} anchor="hip" pose={writeSit} turn={40} shadow={false} expr="gentle" newSandals holdL={<Book kind="credit" s={0.4} y={-10} />} />
              {/* m6: “ছোট টুলে” — Mithu on a small cane stool beside the stall, book open */}
              <Mora x={1360} y={STALL.ground} s={0.85} />
              <Actor def={MITHU} outfit="school" x={1360} y={STALL.ground - MORA_H * 0.85} anchor="hip" pose={sw(c.f, c.dur * 0.25, writeSit, POSES.sit)} turn={c.f > c.dur * 0.25 ? -20 : 30} expr="gentle" holdL={<Book kind="maths" s={0.4} y={-10} />} />
            </>
          }
        />
      );
    },
  },
  {
    shot: 87,
    tod: 'neutral',
    render: (c) => {
      // C1: the NEW account book — the five narrated entries appear on their words; ✓ beside আম্মার স্যান্ডেল.
      const off = c.g - c.f;
      const n = [256, 257, 258, 259, 260].reduce((acc, i) => acc + seg(c.f, sA(i) - off, sA(i) - off + 14), 0);
      const last = sA(260) - off;
      return <Zm z={1.02 + 0.08 * seg(c.f, last - 20, c.dur)} cx={960} cy={keyAt([[0, 470], [last - 20, 470], [last + 30, 760]], c.f)}>{<NewLedgerInsert uid="s87" n={n} tick={seg(c.f, last + 40, last + 58)} />}</Zm>;
    },
  },
  {
    shot: 88,
    tod: 'afternoon',
    render: (c) => {
      const off = c.g - c.f;
      const d56b = dB('D56') - off + 8;
      if (c.f < d56b)
        return (
          <Stall
            c={c}
            uid="s88"
            tod="afternoon"
            cam={camMove({x: 960, y: 1290, zoom: 3.0}, {x: 990, y: 1230, zoom: 3.2}, c.f, 0, dA('D56') - off)}
            back={null}
            front={<Actor def={MITHU} outfit="school" x={980} y={STALL.benchSeat + 12} anchor="hip" pose={{...POSES.sit, armR: {out: 10, fwd: 70, elbow: 40, hand: 'hold', front: true}}} turn={-25} shadow={false} expr={exprAt([[0, 'neutral'], [dA('D56') - off, 'happy']], c.f)} holdR={<Book kind="personal" s={0.4} y={-10} />} />}
          />
        );
      return (
        <Zm z={1 + 0.06 * seg(c.f, d56b, c.dur)} cx={1000} cy={760}>
          <FloorInsert wet={0.2}>
            <g transform="translate(470 960) scale(1 0.42)">
              <SandalPair x={0} y={0} s={3.0} rot={-8} />
            </g>
            <Character def={REHANA} x={1150 - 60 * (1 - seg(c.f, d56b, d56b + 30))} y={1010} scale={7.5} turn={20} pose={POSES.stand} newSandals shadow={false} />
          </FloorInsert>
        </Zm>
      );
    },
  },
  {
    shot: 89,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      // C17: “লেখা ছিল” — already written. Cover opens on the first sentence, his finger arrives on “নিজের হাতে”.
      const w0 = dA('W05') - off;
      const fA = sA(266) - off;
      return <Zm z={1 + 0.08 * seg(c.f, 0, c.dur)} cx={960} cy={keyAt([[0, 520], [w0, 520], [c.dur, 500]], c.f)}>{<PledgePageInsert open={seg(c.f, 8, 46)} finger={seg(c.f, fA, fA + 26)} />}</Zm>;
    },
  },
  {
    shot: 90,
    tod: 'morning',
    render: (c) => {
      // m10: wide (new class) → medium shot of Sumon at the door taking one hesitant step in
      const cut = Math.round(c.dur * 0.55);
      if (c.f >= cut) {
        const lf = c.f - cut;
        const st = seg(lf, 14, 40);
        const sx = 3.55 - 0.18 * st;
        const stepping = lf > 14 && lf < 40;
        return <ClassWide c={c} uid="s90b" cam={classMCU(3.47, 7.95, 140, {span: 1.05, lead: 0.12})} board={<Chalk k="lesson" seed={5} />} drop={(k) => k.Z < 7.7} extra={[inClass(SUMON, sx, 7.95, {outfit: 'school', turn: -70, pose: stepping ? walk(lf * 3, 110, POSES.strap) : {...POSES.strap, headNod: 0.12}, expr: 'worried', talk: false})]} />;
      }
      const cam = camMove({x: 960, y: 430, zoom: 2.0}, {x: 1400, y: 560, zoom: 2.0}, c.f, c.dur * 0.2, cut);
      return <ClassWide c={c} uid="s90" cam={cam} board={<Chalk k="lesson" seed={5} />} extra={[inClass(CLASS_SIR, 0.4, 8.6, {turn: -40, pose: POSES.holdFront, holdL: reg}), sumonDoor({pose: POSES.strap})]} />;
    },
  },
  {
    shot: 91,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const d57 = dA('D57') - off;
      const sp = cproj(2.6, 0, 8.3);
      const cam = c.f < d57 - 6 ? {x: 1130, y: 500, zoom: 2.1} : classMCU(2.6, 8.3, 168, {lead: 0.12});
      void sp;
      return <ClassWide c={c} uid="s91" cam={cam} drop={(k) => c.f >= d57 - 6 && k.Z < 7.4 && k.X > 1.2} board={<Chalk k="lesson" seed={5} />} empty={false} extra={[inClass(CLASS_SIR, 2.6, 8.3, {turn: keyAt([[0, -60], [d57 - 30, 70]], c.f), pose: sw(c.f, d57, POSES.holdFront, palm), holdL: reg, expr: 'stern'}), sumonDoor()]} />;
    },
  },
  {
    shot: 92,
    tod: 'morning',
    render: (c) => {
      const sp = cproj(3.55, 0, 7.95);
      return <ClassWide c={c} uid="s92" board={<Chalk k="lesson" seed={5} />} drop={(k) => k.X > 0.8} cam={{x: sp.x - 20, y: sp.y - 165, zoom: 5.0}} extra={[sumonDoor({blink: c.f > c.dur * 0.6 && c.f < c.dur * 0.6 + 5 ? 1 : undefined})]} />;
    },
  },
  {
    shot: 93,
    tod: 'morning',
    render: (c) => {
      const t = seg(c.f, c.dur * 0.2, c.dur * 0.7);
      // M10: a different framing from the other bench shots — tight and low on the seated boy, tilting up with him as he rises
      const cam = camMove({x: 1180, y: 1330, zoom: 3.6}, {x: 1160, y: 1130, zoom: 2.5}, c.f, c.dur * 0.2, c.dur * 0.8);
      const node = t < 0.5 ? mithuSeat({def: MITHU, outfit: 'clean', pose: mixPose(POSES.sit, {...POSES.sit, lean: 20}, t * 2), turn: -25, expr: 'determined'}) : mithuStand({def: MITHU, outfit: 'clean', pose: mixPose({...POSES.stand, lean: 15}, POSES.stand, (t - 0.5) * 2), turn: -40, expr: 'determined', y: BENCH.floor + (1 - t) * 40});
      return <Bench c={c} uid="s93" cam={cam} back="surprised" look={20} mithu={node} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />;
    },
  },
  {
    shot: 94,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const end = dB('D58') - off + 10;
      if (c.f < end) return <Bench c={c} uid="s94" cam={push({x: 1080, y: 1230, zoom: 2.2}, 0.1, c.f, end)} back="surprised" look={25} mithu={mithuStand({def: MITHU, outfit: 'clean', pose: POSES.explain, turn: -40, expr: 'determined'})} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />;
      return <ClassWide c={c} uid="s94w" board={<Chalk k="lesson" seed={5} />} cam={{x: 1000, y: 560, zoom: 1.2}} extra={[inClass(CLASS_SIR, 2.6, 8.3, {turn: 160, pose: POSES.holdFront, holdL: reg, expr: 'surprised'}), sumonDoor()]} />;
    },
  },
  {
    shot: 95,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const d59 = dA('D59') - off;
      // M14: “সুমনরে পাশে বসাইয়া” — sir walks Sumon in from the door and SEATS him on the front bench right beside where
      // he stands; D59 “কি হইছে বাবা?” is asked leaning down to the seated boy (MCU of both).
      const lead = seg(c.f, 0, d59 - 30);
      const seated = c.f >= d59 - 6;
      const sx = 3.55 - lead * 0.3;
      const sz = 7.95 - lead * 0.8;
      const tx = 2.6 + lead * 1.0;
      const tz = 8.0 - lead * 0.95;
      const d59b = dB('D59') - off;
      const close = c.f >= d59 - 6 && c.f < d59b + 10;
      const cam = close ? classMCU(3.4, 6.95, 168, {span: 0.95, lead: 0.02}) : camMove({x: 1150, y: 520, zoom: 2.0}, {x: 1230, y: 480, zoom: 2.6}, c.f, 0, d59);
      const sp = cproj(3.22, 0.45, 6.69);
      const sumon = seated
        ? {X: 3.22, Z: 6.69, node: <Actor def={SUMON} outfit="school" x={sp.x} y={sp.y} scale={sp.s / 400} anchor="hip" pose={{...POSES.sit, armR: {out: 6, fwd: 35, elbow: 60, front: true}, armL: {out: 6, fwd: 35, elbow: 60, front: true}, headNod: 0.06}} turn={-70} expr="sad" talk={false} shadow={false} />}
        : inClass(SUMON, sx, sz, {outfit: 'school', turn: -60, pose: lead < 1 && lead > 0 ? walk(c.f * 2.4, 100, POSES.strap) : POSES.strap, expr: 'sad', talk: false});
      return <ClassWide c={c} uid="s95" board={<Chalk k="lesson" seed={5} />} cam={cam} drop={(k) => (seated && k.X > 2.9 && Math.abs(k.Z - 6.68) < 0.1) || (close && k.Z < 6.6 && k.X > 1.4)} extra={[inClass(CLASS_SIR, seated ? 3.62 : tx, seated ? 7.05 : tz, {turn: seated ? -80 : keyAt([[0, 90], [d59 - 30, 60]], c.f), pose: seated ? {...palm, lean: 18} : {...walk(c.f * 3, 120), armR: {out: 30, fwd: 40, elbow: 40, hand: 'open', front: true}}, expr: 'gentle'}), sumon]} />;
    },
  },
  {
    shot: 96,
    tod: 'morning',
    render: (c) => (
      <Bench
        c={c}
        uid="s96"
        cam={push({x: 1050, y: 1260, zoom: 2.0}, 0.05, c.f, c.dur)}
        mithu={
          <>
            <Actor def={CLASS_SIR} x={560} y={BENCH.floor - 10} turn={60} pose={{...POSES.holdFront, lean: 12, headNod: 0.12}} holdL={reg} expr="gentle" talk={false} />
            <Actor def={SUMON} outfit="school" x={700} y={BENCH.floor - 10} turn={-60} pose={POSES.strap} expr="sad" talk={false} />
            {mithuSeat({def: MITHU, outfit: 'clean', pose: writeSit, turn: -12, expr: 'gentle'})}
          </>
        }
        desk={<><OpenBook x={BENCH.mithuX + 40} /><OpenBook x={BENCH.narratorX} /></>}
      />
    ),
  },
  {
    shot: 97,
    tod: 'morning',
    render: (c) => {
      const cam = camMove({x: 920, y: 560, zoom: 2.2}, {x: 960, y: 540, zoom: 1.05}, c.f, 0, c.dur);
      return <ClassWide c={c} uid="s97" board={<Chalk k="lesson" seed={6} />} cam={cam} extra={[inClass(CLASS_SIR, 1.6, 8.0, {turn: 120, pose: {...POSES.holdFront, headNod: 0.1}, holdL: reg, expr: 'gentle', talk: false}), inClass(SUMON, 1.9, 7.6, {outfit: 'school', turn: 200, pose: POSES.strap, talk: false})]} />;
    },
  },
  {
    shot: 98,
    tod: 'morning',
    render: (c) => {
      // C12: bell exterior → an EMPTY classroom at 8:55; Mithu is the first one in; a classmate only follows at the end.
      const cut = Math.round(c.dur * 0.36);
      if (c.f < cut) return <SchoolExteriorSet uid="s98" cam={camMove({x: 1300, y: 1250, zoom: 0.62}, {x: 1500, y: 1250, zoom: 0.62}, c.f, 0, cut)} tod="morning" frame={c.g} actors={<Students c={c} ground={SCHOOL.ground} n={3} x0={900} x1={2600} seed={41} />} />;
      const f = c.f - cut;
      const D = c.dur - cut;
      const t = seg(f, 4, D * 0.8);
      const X = 3.55 + (1.7 - 3.55) * t;
      const Z = 7.95 + (7.2 - 7.95) * t;
      const moving = t > 0 && t < 1;
      const mithuIn = inClass(MITHU, X, Z, {outfit: 'clean', turn: moving ? -75 : -40, pose: moving ? walk(f * 5, 40, POSES.strap) : POSES.strap, expr: 'gentle', talk: false});
      const kidIn = f > D * 0.72 ? [inClass(EXTRAS_BAG[2], 3.55, 7.95, {outfit: 'school', turn: -70, pose: walk((f - D * 0.72) * 5, 40, POSES.strap), expr: 'neutral', talk: false})] : [];
      const sp = cproj(2.7, 1.1, 7.6);
      return <ClassWide c={c} uid="s98" board={<Chalk k="erased" seed={3} />} cam={camMove({x: sp.x, y: sp.y, zoom: 2.0}, {x: sp.x - 40, y: sp.y + 6, zoom: 2.1}, f, 0, D)} seated={[mithuIn, ...kidIn]} />;
    },
  },
  {
    shot: 99,
    tod: 'afternoon',
    render: (c) => {
      // C7: “শার্টে চায়ের হালকা গন্ধ” → ECU of the shirt pocket with a faint tea mark and an aroma wisp.
      if (c.f < 64) return <Zm z={1.02 + 0.04 * seg(c.f, 0, 64)} cx={1100} cy={600}>{<ShirtAromaInsert f={c.g} />}</Zm>;
      const m = walkTo(c.f, 64, c.dur * 0.8, 300, 1000, 120, POSES.strap, POSES.strap);
      return <Resolution c={c} uid="s99b" cam={camMove({x: 1150, y: 1230, zoom: 1.0}, {x: 1150, y: 1230, zoom: 1.15}, c.f, 64, c.dur)} mithu={{x: m.x, y: STALL.ground + 20, anchor: 'feet', turn: m.moving ? 75 : 30, pose: m.pose, holdL: undefined, expr: 'happy', shadow: true}} customers />;
    },
  },
  // M4: SH99→100 is now a clear change of size/axis — Rehana MCU (“রেহানা খালা এখনো দোকান চালান”); Mithu is off-frame right.
  {shot: 100, tod: 'afternoon', render: (c) => <Resolution c={c} uid="s100" cam={push(mcu(860, STALL.platform, 152, {span: 0.75, lead: -0.12}), 0.06, c.f, c.dur)} mithu={{x: 1260}} customers />},
  {shot: 101, tod: 'neutral', render: (c) => <Zm z={1 + 0.03 * seg(c.f, 0, c.dur)} cx={1180} cy={560}>{<RegisterInsert ink="regular" progress={1} hand={false} />}</Zm>},
  {
    shot: 102,
    tod: 'morning',
    render: (c) => {
      const p = pick(c.f, [c.dur * 0.4, c.dur * 0.55], [0, 1, 2]);
      if (p.i === 0) {
        const x = 300 + c.f * 14;
        // m11: the remembered past (he used to run in late) gets a warm sepia grade + soft vignette
        return (
          <g>
            <defs>
              <filter id="pastSepia102" x="0" y="0" width="100%" height="100%">
                <feColorMatrix type="matrix" values="0.39 0.69 0.19 0 0.02  0.35 0.62 0.17 0 0.01  0.27 0.48 0.13 0 0  0 0 0 1 0" />
              </filter>
              <radialGradient id="pastVig102" cx="50%" cy="50%" r="70%">
                <stop offset="60%" stopColor="#2a1c10" stopOpacity={0} />
                <stop offset="100%" stopColor="#2a1c10" stopOpacity={0.55} />
              </radialGradient>
            </defs>
            <g filter="url(#pastSepia102)">
              <SchoolExteriorSet uid="s102a" hideFg cam={{x: 1100, y: 1280, zoom: 1.0}} tod="morning" frame={c.g} actors={<Actor def={MITHU} outfit="school" x={x} y={SCHOOL.ground} turn={80} pose={run(c.f * 14)} expr="worried" talk={false} />} />
            </g>
            <rect width={1920} height={1080} fill="url(#pastVig102)" />
          </g>
        );
      }
      if (p.i === 1) return <ClockInsert h={8} m={55} />;
      return <Bench c={c} uid="s102c" cam={BENCH.medium} mithu={mithuSeat({def: MITHU, outfit: 'clean', pose: writeSit, turn: -12, expr: 'gentle'})} desk={<><OpenBook x={BENCH.mithuX + 40} /><OpenBook x={BENCH.narratorX} /></>} />;
    },
  },
  {
    shot: 103,
    tod: 'morning',
    render: (c) => {
      const cam = camPath([[0, {x: 1100, y: 540, zoom: 1.4}], [c.dur * 0.6, {x: 1260, y: 520, zoom: 2.0}], [c.dur, {x: 1000, y: 600, zoom: 1.9}]], c.f);
      return <ClassWide c={c} uid="s103" cam={cam} board={<Chalk k="lesson" seed={7} />} />;
    },
  },
  {shot: 104, tod: 'neutral', render: (c) => <Zm z={1 + 0.05 * seg(c.f, 0, c.dur)} cx={900} cy={540}>{<BookLedgerInsert p={1} />}</Zm>},
  {
    shot: 105,
    tod: 'morning',
    render: (c) => c.f >= c.dur * 0.5 ? (
      // M10: closing shot cranes up into a high wide of the whole class — Mithu is just one of them now, on time
      <ClassWide c={c} uid="s105w" board={<Chalk k="lesson" seed={11} />} cam={camMove({...cproj(-2.6, 0.9, 4.28), zoom: 2.4}, {x: 960, y: 520, zoom: 1.0}, c.f, c.dur * 0.5, c.dur, (t) => 1 - Math.pow(1 - t, 3))} />
    ) : <Bench c={c} uid="s105" cam={camMove(BENCH.medium, {x: 1000, y: 1150, zoom: 1.3}, c.f, 0, c.dur * 0.5)} mithu={mithuSeat({def: MITHU, outfit: 'clean', pose: writeSit, turn: -12, expr: 'gentle'})} desk={<><OpenBook x={BENCH.mithuX + 40} /><OpenBook x={BENCH.narratorX} /></>} />,
  },
];
void posePath;
void walk;
void DeskBook;
void STALL;
