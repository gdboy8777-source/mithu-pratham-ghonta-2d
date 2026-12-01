// SEQ 05–08 · shots 28–56 (2:59.8 – 7:34.2). Staging follows KS07–KS11.
import React from 'react';
import {ShotDef, Actor, exprAt, keyAt} from './core';
import {seg, camMove, camPath, push, posePath, walkTo, walk, run, osc, mixPose, sw, mcu, nod} from './anim';
import {dA, dB, sA, wA, wB, shotSents} from './timing';
import {InBed, Passers, Chalk, Zm, pick, inClass, ClassWide, Bench, BENCH, mithuSeat, mithuStand, DeskBook, OpenBook, Stall, STALL, Students, RainFx, PovHands, EXTRAS, classMCU} from './stage';
import {EssayInsert, LedgerInsert, BlisterInsert, RegisterInsert, TeaTray} from '../design/Inserts';
import {NotebookInsert, ResultInsert, ClockInsert, TwoHandsInsert} from './inserts2';
import {SchoolExteriorSet, SCHOOL} from '../env/sets/SchoolExterior';
import {HomeSet, HOME, Mora, MORA_H, Kantha} from '../env/sets/Home';
import {BazaarSet, BAZAAR} from '../env/sets/Bazaar';
import {MeetingRoomSet, MEETING} from '../env/sets/MeetingRoom';
import {BoardSum, stallGlows} from '../design/EnvironmentSheets';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, MOU, CLASS_SIR, HEAD_SIR, TEACHER2, NARRATOR_MOTHER, HASHEM, CUSTOMER_A, CUSTOMER_B} from '../characters/cast';
import {Book, Kettle, TeaCup} from '../props/Props';
import {LocalBus} from '../env/vehicles';
import {CHAR_SCALE} from '../env/Stage';
import {cproj} from '../env/sets/Classroom';
import {INK, FONT_BN} from '../design/tokens';

const reg = <Book kind="register" s={0.5} y={-10} />;
const palm: Pose = {armR: {out: 20, fwd: 45, elbow: 50, hand: 'open', front: true}, armL: {out: 8, fwd: 4, elbow: 10}};
const timeGest: Pose = {armR: {out: 30, fwd: 50, elbow: 70, hand: 'point', front: true}, armL: {out: 8, fwd: 4, elbow: 10}};
const pour: Pose = {armR: {out: 14, fwd: 40, elbow: 50, hand: 'hold', front: true}, armL: {out: 10, fwd: 40, elbow: 70, hand: 'hold', front: true}, lean: 6};
const pourTilt: Pose = {armR: {out: 18, fwd: 55, elbow: 35, hand: 'hold', front: true, handRot: -25}, armL: {out: 10, fwd: 42, elbow: 72, hand: 'hold', front: true}, lean: 8};
const pourAt = (g: number, seed = 0): Pose => mixPose(pour, pourTilt, (1 + osc(g, 36, seed)) / 2);
const offer: Pose = {armR: {out: 10, fwd: 70, elbow: 30, hand: 'hold', front: true}, armL: {out: 10, fwd: 70, elbow: 30, hand: 'hold', front: true}};
const handsLap: Pose = {...POSES.sit, armR: {out: 10, fwd: 40, elbow: 80, hand: 'relaxed', front: true}, armL: {out: 10, fwd: 40, elbow: 80, hand: 'relaxed', front: true}};
const essayTitle = (() => {
  const p = cproj(0, 2.05, 9.39);
  return (
    <text x={p.x} y={p.y} fontFamily={FONT_BN} fontSize={40 * (p.s / 110)} fontWeight={700} fill="#f3f1e8" textAnchor="middle" opacity={0.92}>
      আমার জীবনের লক্ষ্য
    </text>
  );
})();

/** Meeting room cast in the approved K21 geography. */
const teachers = (o: {head?: Partial<React.ComponentProps<typeof Actor>>; sir?: Partial<React.ComponentProps<typeof Actor>>; t2?: Partial<React.ComponentProps<typeof Actor>>} = {}) => (
  <>
    <Actor def={HEAD_SIR} x={1180} y={MEETING.floor} turn={15} expr="worried" {...o.head} />
    <Actor def={CLASS_SIR} x={1500} y={MEETING.floor} turn={20} expr="stern" {...o.sir} />
    <Actor def={TEACHER2} x={1800} y={MEETING.floor} turn={10} {...o.t2} />
  </>
);
/** m9: the parents SIT on the bench (Rehana stands only while she walks in, SH52). */
export const SEAT_DY = 120; // seated head drop vs standing — every Rehana close-up camera adds this
const parents = (rx: number, o: Partial<React.ComponentProps<typeof Actor>> = {}, stand = false) => {
  const seatPose = (p?: Pose): Pose => ({...POSES.sit, armR: p?.armR ?? POSES.sit.armR, armL: p?.armL ?? POSES.sit.armL, headNod: p?.headNod, headTurn: p?.headTurn, shoulderSlump: p?.shoulderSlump});
  return (
    <>
      <Actor def={NARRATOR_MOTHER} x={stand ? 2600 : 2700} y={stand ? MEETING.floor + 120 : MEETING.parentSeat} anchor={stand ? 'feet' : 'hip'} pose={stand ? undefined : POSES.sit} turn={-40} expr="worried" talk={false} shadow={stand} />
      {stand ? <Actor def={REHANA} outfit="meeting" x={rx} y={MEETING.floor + 120} turn={-40} expr="sad" {...o} /> : <Actor def={REHANA} outfit="meeting" x={rx} turn={-40} expr="sad" {...o} y={MEETING.parentSeat} anchor="hip" pose={seatPose(o.pose as Pose | undefined)} shadow={false} />}
    </>
  );
};
export const Meeting: React.FC<{c: {g: number}; cam: React.ComponentProps<typeof MeetingRoomSet>['cam']; uid: string; rehana?: Partial<React.ComponentProps<typeof Actor>>; rx?: number; head?: object; sir?: object; t2?: object; stand?: boolean}> = ({c, cam, uid, rehana, rx = 2250, head, sir, t2, stand}) => (
  <MeetingRoomSet uid={uid} cam={cam} tod="neutral" frame={c.g} actorsBack={teachers({head, sir, t2})} actors={parents(rx, rehana, stand)} />
);

/** C19 — Mou with fever: lying on the chouki under a kantha, wet cloth on her forehead, eyes closed, slow breathing. */
const MouInBed: React.FC<{f: number}> = ({f}) => {
  const H = 448 * CHAR_SCALE; // Actor draws at CHAR_SCALE
  const fx = 1855 - H; // head rests on the pillow (x ≈ 1750–1940)
  const fy = HOME.bed.top - 26;
  const br = 1 + 0.012 * Math.sin(f / 22);
  return (
    <g>
      <g transform={`rotate(90 ${fx} ${fy})`}>
        <Actor def={MOU} x={fx} y={fy} pose={{...POSES.stand, armR: {out: 6, fwd: 0, elbow: 10}, armL: {out: 6, fwd: 0, elbow: 10}}} turn={-90} expr="tired" blink={1} talk={false} shadow={false} />
        {/* folded wet cloth on the forehead */}
        <rect x={fx - 30} y={fy - H * 0.96} width={22} height={38} rx={4} fill="#f4f7f8" stroke={INK} strokeWidth={2} />
        <line x1={fx - 26} y1={fy - H * 0.96 + 12} x2={fx - 12} y2={fy - H * 0.96 + 12} stroke="#b9c7cf" strokeWidth={1.5} />
      </g>
      {/* kantha over the body up to the shoulders (breathing) */}
      <g transform={`translate(${fx - 80} ${HOME.bed.top + 20}) scale(1 ${br}) translate(${-(fx - 80)} ${-(HOME.bed.top + 20)})`}>
        <Kantha x={fx - 80} y={HOME.bed.top - 78} w={H * 0.74 + 80} h={100} />
      </g>
      {/* bowl of water on the bed edge */}
      <ellipse cx={HOME.bed.x0 + 120} cy={HOME.bed.top + 4} rx={50} ry={12} fill="#9aa3a8" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={HOME.bed.x0 + 120} cy={HOME.bed.top} rx={40} ry={8} fill="#cfe3ee" />
    </g>
  );
};

export const SEQ_B: ShotDef[] = [
  {
    shot: 28,
    tod: 'morning',
    render: (c) => {
      const cam = camPath([[0, {x: 960, y: 420, zoom: 2.0}], [c.dur * 0.3, {x: 960, y: 420, zoom: 2.0}], [c.dur, {x: 640, y: 640, zoom: 2.4}]], c.f);
      return <ClassWide c={c} uid="s28" cam={cam} board={essayTitle} extra={[inClass(CLASS_SIR, 1.6, 8.6, {turn: -30, pose: POSES.holdFront, holdL: reg, expr: 'neutral'})]} />;
    },
  },
  {
    shot: 29,
    tod: 'neutral',
    render: (c) => {
      const words = ['ইঞ্জিনিয়ার', 'ডাক্তার', 'পুলিশ', 'পাইলট'];
      const p = pick(c.f, [c.dur * 0.22, c.dur * 0.44, c.dur * 0.66, c.dur * 0.84], [0, 1, 2, 3, 4]);
      if (p.i === 4) return <Zm z={1.04}>{<NotebookInsert uid="s29m" title="আমার জীবনের লক্ষ্য" lines={[]} p={1} rot={-2} />}</Zm>;
      const w = words[p.i];
      const line = p.i === 0 ? 'বড় হয়ে ইঞ্জিনিয়ার হমু।' : w;
      return <Zm z={1 + 0.03 * seg(c.f, p.f0, p.f1)}>{<NotebookInsert uid={`s29${p.i}`} title="আমার জীবনের লক্ষ্য" lines={[line]} p={seg(c.f, p.f0 + 4, p.f1 - 6)} rot={[-3, 2, -1, 3][p.i]} color={['#1f2a5a', '#2a2a2a', '#1f2a5a', '#2a2a2a'][p.i]} />}</Zm>;
    },
  },
  {
    shot: 30,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const d15 = dA('D15') - off;
      const cam = c.f < d15 ? push({x: 1180, y: 1300, zoom: 4.2}, 0.05, c.f, d15) : push(BENCH.medium, 0.08, c.f - d15, c.dur - d15);
      const pose = c.f > dB('D16') - off ? POSES.sitWrite : {...POSES.sitWrite, armR: {...POSES.sitWrite.armR, elbow: 60}};
      return <Bench c={c} uid="s30" cam={cam} mithu={mithuSeat({expr: exprAt([[0, 'sad'], [dA('D16') - off, 'neutral']], c.f), turn: -5, pose})} desk={<OpenBook x={BENCH.narratorX} text="ইঞ্জিনিয়ার" />} />;
    },
  },
  {
    shot: 31,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const w0 = dA('W02') - off;
      const w1 = dB('W02') - off;
      const lp = [[419, 424], [425, 429], [430, 435]].map(([a, b]) => seg(c.f, wA(a) - off, wB(b) - off, (t) => t));
      if (c.f < w1 + 10) return <Zm z={1 + 0.05 * seg(c.f, w0, w1)} cx={960} cy={500}>{<EssayInsert uid="s31" lineP={lp} stopped={c.f > w1} />}</Zm>;
      // M10: new angle — over Mithu's shoulder from the row behind, toward the board (was the same front-desk MCU)
      const m = cproj(-2.7, 0.95, 4.28);
      const b = cproj(-0.9, 1.7, 9.39);
      const ots = {x: m.x * 0.5 + b.x * 0.5, y: m.y * 0.55 + b.y * 0.45, zoom: 1.9};
      return <ClassWide c={c} uid="s31w" tod="neutral" board={<Chalk k="lesson" seed={7} />} cam={push(ots, 0.06, c.f - w1, c.dur - w1)} drop={(k) => k.X < -1.9 && k.Z < 4.0} />;
    },
  },
  {
    shot: 32,
    tod: 'morning',
    render: (c) => {
      // M14: “মায়ের আরেকটু ঘুমানোও অনেক বড় স্বপ্ন” → the image of that dream: Rehana sleeping in, morning light on the chouki
      const dream = sA(shotSents(32)[0] + 2) - (c.g - c.f) + 40;
      if (c.f >= dream)
        return <HomeSet uid="s32d" cam={camMove({x: 1620, y: 1170, zoom: 2.0}, {x: 1660, y: 1160, zoom: 2.25}, c.f, dream, c.dur)} tod="morning" window="day" lamp={false} actors={<InBed def={REHANA} f={c.g} expr="gentle" />} />;
      const cam = camMove({x: 960, y: 1290, zoom: 3.4}, {x: 1120, y: 1250, zoom: 2.6}, c.f, c.dur * 0.25, c.dur * 0.6);
      const pose = posePath([[0, POSES.sitWrite], [c.dur * 0.6, POSES.sitWrite], [c.dur * 0.8, POSES.sit]], c.f);
      return <Bench c={c} uid="s32" cam={cam} mithu={mithuSeat({expr: 'neutral', turn: -10, pose})} desk={<>{c.f > c.dur * 0.8 ? <DeskBook /> : <OpenBook x={BENCH.mithuX + 40} />}<OpenBook x={BENCH.narratorX} text="ইঞ্জিনিয়ার" /></>} />;
    },
  },
  {
    shot: 33,
    tod: 'morning',
    render: (c) => {
      if (c.f < c.dur * 0.6) return <Zm z={1 + 0.08 * seg(c.f, 0, c.dur * 0.6)} cx={760} cy={430}>{<ResultInsert p={seg(c.f, 0, 20)} />}</Zm>;
      return <ClassWide c={c} uid="s33" cam={{x: 900, y: 560, zoom: 1.5}} board={<Chalk k="lesson" seed={4} />} extra={[inClass(MITHU, -3.0, 5.6, {outfit: 'school', turn: 160, pose: POSES.holdFront, holdR: <rect x={-20} y={-40} width={40} height={52} fill="#fbf6ea" stroke={INK} strokeWidth={2} />})]} />;
    },
  },
  {
    shot: 34,
    tod: 'neutral',
    render: (c) => {
      const x = keyAt([[0, 0.8], [c.dur, -1.2]], c.f);
      // M14: the exam is ON (subject on the board, a question paper on every desk) and Mithu's seat is empty with an
      // untouched paper — the camera ends on it.
      const sci = c.f >= sA(shotSents(34)[0] + 1) - (c.g - c.f);
      const bp = cproj(0, 2.05, 9.39);
      const board = <text x={bp.x} y={bp.y} fontFamily={FONT_BN} fontSize={46 * (bp.s / 110)} fontWeight={700} fill="#f3f1e8" textAnchor="middle" opacity={0.92}>{sci ? 'বিজ্ঞান পরীক্ষা' : 'বাংলা পরীক্ষা'}</text>;
      const sheet = (X: number, Z: number, k: string, blank = true) => {
        const q = (dx: number, dz: number) => {
          const p = cproj(X + dx, 0.745 + 0.06 * ((Z + dz - 4.7) / 0.42) + 0.004, Z + dz);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        };
        return {X: X + 0.2, Z: Z, node: <g key={k}><path d={`M${q(0, 0.06)} L${q(0.38, 0.06)} L${q(0.4, 0.36)} L${q(0.02, 0.36)} Z`} fill="#fbf6ea" stroke={INK} strokeWidth={1.2} />{blank ? null : <path d={`M${q(0.06, 0.14)} L${q(0.3, 0.14)} M${q(0.06, 0.22)} L${q(0.26, 0.22)}`} stroke="#3a3f6a" strokeWidth={1} opacity={0.6} />}</g>};
      };
      const papers = [[-1.75, 4.7], [1.05, 4.7], [2.3, 4.7], [-3.0, 3.5], [-1.75, 3.5], [1.05, 3.5], [-3.0, 5.9], [-1.75, 5.9], [1.05, 5.9], [2.3, 5.9], [-3.0, 7.1], [2.3, 3.5]].map(([X, Z], i) => sheet(X, Z, `p${i}`, false));
      const endP = seg(c.f, c.dur * 0.55, c.dur);
      const cam = camPath([[0, {x: 700, y: 640, zoom: 1.7}], [c.dur * 0.55, {x: 640, y: 660, zoom: 1.8}], [c.dur, {x: 300, y: 610, zoom: 2.5}]], c.f);
      return <ClassWide c={c} uid="s34" tod="neutral" board={board} cam={cam} empty drop={(k) => endP > 0 && k.X < -1.9 && k.Z < 4.3} extra={[sheet(-3.0, 4.7, 'mithu'), ...papers, inClass(TEACHER2, x, 8.2, {turn: keyAt([[0, -80], [c.dur, -100]], c.f), pose: walk(c.f * 6, 110, POSES.holdFront), holdR: <rect x={-24} y={-30} width={48} height={40} fill="#fbf6ea" stroke={INK} strokeWidth={2} />, talk: false})]} />;
    },
  },
  {
    shot: 35,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const cam = push({x: 980, y: 1250, zoom: 1.9}, 0.06, c.f, c.dur, 0.7, 1);
      return <Bench c={c} uid="s35" cam={cam} back="worried" look={20} backDrop={[2]} mithu={<><Actor def={CLASS_SIR} x={700} y={BENCH.floor - 4} turn={80} pose={{...sw(c.f, dA('D17') - off, POSES.holdFront, palm), headTurn: 0.3}} holdL={reg} expr={exprAt([[0, 'stern'], [dA('D18') - off, 'angry']], c.f)} />{mithuStand({def: MITHU, turn: -35, expr: 'sad'})}</>} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />;
    },
  },
  {
    shot: 36,
    tod: 'morning',
    render: (c) => <Bench c={c} uid="s36" cam={push({x: 1080, y: 1180, zoom: 3.0}, 0.04, c.f, c.dur)} back="worried" look={20} backDrop={[2]} mithu={<><Actor def={CLASS_SIR} x={760} y={BENCH.floor - 4} turn={55} pose={POSES.holdFront} holdL={reg} expr="stern" />{mithuStand({def: MITHU, turn: -40, expr: exprAt([[0, 'sad'], [c.dur * 0.8, 'ashamed']], c.f), pose: POSES.headDown})}</>} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />,
  },
  {
    shot: 37,
    tod: 'morning',
    render: (c) => <Bench c={c} uid="s37" cam={push({x: 740, y: 1150, zoom: 3.4}, 0.06, c.f, c.dur)} back="worried" look={20} mithu={<><Actor def={CLASS_SIR} x={700} y={BENCH.floor - 4} turn={55} pose={sw(c.f, 10, POSES.holdFront, timeGest)} holdL={reg} expr="stern" />{mithuStand({def: MITHU, turn: -40, expr: 'ashamed'})}</>} desk={<OpenBook x={BENCH.narratorX} />} />,
  },
  {
    shot: 38,
    tod: 'afternoon',
    render: (c) => {
      // C10 — narration order: walks alone with his school bag → a bus pulls in and stops → he runs → takes the tray.
      const off = c.g - c.f;
      const a94 = sA(94) - off;
      const a95 = sA(95) - off;
      const runEnd = a95 + 24;
      const take = runEnd + 4;
      const xAt95 = 1000;
      const walkX = xAt95 - 3.4 * (a95 - c.f);
      const mx = c.f < a95 ? walkX : Math.min(1400, xAt95 + (c.f - a95) * 16.5);
      const running = c.f >= a95 && c.f < runEnd;
      const stopT = seg(c.f, a94, a94 + 70, (t) => 1 - (1 - t) * (1 - t));
      const bx = 4000 - (4000 - 1900) * stopT;
      const hasTray = c.f >= take;
      const dropped = c.f >= runEnd - 2;
      const pose = c.f < a95 ? walk(c.f * 3.4, 120, POSES.strap) : running ? run((c.f - a95) * 16.5) : hasTray ? {...POSES.carryKettle} : {...POSES.holdFront, armR: {out: 20, fwd: 80, elbow: 30, hand: 'open' as const, front: true}};
      const cam = camPath([[0, {x: 900, y: 1330, zoom: 0.6}], [a94, {x: 1200, y: 1340, zoom: 0.6}], [a95, {x: 1350, y: 1330, zoom: 0.66}], [c.dur, {x: 1400, y: 1310, zoom: 0.76}]], c.f);
      const bag = (
        <g transform={`translate(${1150} ${STALL.benchSeat - 28})`}>
          <rect x={-34} y={-44} width={68} height={58} rx={12} fill="#3c5a73" stroke={INK} strokeWidth={3} />
          <path d="M-20,-44 q20,-20 40,0" stroke="#2a3f52" strokeWidth={6} fill="none" />
        </g>
      );
      return (
        <Stall
          c={c}
          uid="s38"
          tod="afternoon"
          cam={cam}
          bus={c.f >= a94 ? {x: bx, speed: stopT < 1 ? 30 * (1 - stopT) : 0} : undefined}
          back={<Actor def={REHANA} x={1330} y={STALL.platform} turn={-20} pose={hasTray ? POSES.holdFront : {...POSES.holdFront, armR: {out: 18, fwd: 85, elbow: 25, hand: 'hold', front: true}}} holdR={!hasTray && c.f > a95 - 20 ? <TeaTray s={0.8} y={10} /> : undefined} expr="tired" talk={false} />}
          front={
            <>
              <Passers c={c} ground={STALL.ground + 10} n={4} x0={-400} x1={3800} seed={8} lane={14} />
              {dropped ? bag : null}
              <Actor def={dropped ? {...MITHU, outfits: {...MITHU.outfits, school: {...MITHU.outfits.school, bag: undefined}}} : MITHU} outfit="school" x={mx} y={STALL.ground + 60} turn={hasTray ? 40 : 75} pose={pose} holdR={hasTray ? <TeaTray s={0.8} y={16} /> : undefined} expr={running ? 'determined' : 'tired'} talk={false} />
            </>
          }
        />
      );
    },
  },
  {
    shot: 39,
    tod: 'afternoon',
    render: (c) => {
      // graphic match cuts: book page → kettle rim · clock → bus · chalk line → tea stream
      const p = pick(c.f, [c.dur * 0.17, c.dur * 0.34, c.dur * 0.5, c.dur * 0.66, c.dur * 0.82], [0, 1, 2, 3, 4, 5]);
      const lf = c.f - p.f0;
      switch (p.i) {
        case 0:
          return <Zm z={1 + 0.04 * seg(lf, 0, 60)}>{<NotebookInsert uid="s39a" lines={['২৫০ × ৫ = ১২৫০', '২০০০ − ১২৫০ = ৭৫০']} sums p={1} />}</Zm>;
        case 1:
          return <Stall c={c} uid="s39b" tod="afternoon" cam={{x: STALL.kettleX[1], y: 1150, zoom: 4.5}} back={null} />;
        case 2:
          return <ClockInsert h={8} m={30} />;
        case 3:
          return <Stall c={c} uid="s39c" tod="afternoon" cam={{x: 1500, y: 1230, zoom: 0.7}} bus={{x: 3200 - lf * 26}} back={<Actor def={MITHU} outfit="school" x={1080} y={STALL.platform} turn={-10} pose={pourAt(c.g)} holdR={<Kettle s={0.55} y={-6} />} expr="determined" />} />;
        case 4:
          return <ClassWide c={c} uid="s39d" cam={{x: 960, y: 430, zoom: 2.6}} board={<BoardSum />} />;
        default:
          return <Stall c={c} uid="s39e" tod="afternoon" cam={{x: 1180, y: 1220, zoom: 1.7}} back={<Actor def={MITHU} outfit="school" x={1120} y={STALL.platform} turn={-30} pose={sw(lf, 30, pourAt(c.g), offer)} holdR={lf < 30 ? <Kettle s={0.55} y={-6} /> : <TeaCup s={1.0} y={6} />} expr="gentle" />} front={<Actor def={CUSTOMER_A} x={1450} y={STALL.ground} turn={-60} pose={lf > 30 ? {...POSES.standRelaxed, armR: {out: 10, fwd: 60, elbow: 30, hand: 'open', front: true}} : POSES.standRelaxed} talk={false} />} />;
      }
    },
  },
  {
    shot: 40,
    tod: 'rain',
    overlay: (c) => <RainFx f={c.g} o={0.3} />,
    render: (c) => <SchoolExteriorSet uid="s40" cam={push({x: 1700, y: 1200, zoom: 0.62}, 0.04, c.f, c.dur)} tod="rain" frame={c.g} actors={<Students c={c} ground={SCHOOL.ground} n={6} x0={800} x1={3000} seed={9} umbrellas />} />,
  },
  {
    shot: 41,
    tod: 'rain',
    render: (c) => {
      const p = pick(c.f, [c.dur * 0.36, c.dur * 0.5, c.dur * 0.75, c.dur * 0.86], [0, 1, 2, 3, 4]);
      if (p.i === 1) return <ClockInsert h={10} m={0} rain />;
      if (p.i === 3) return <ClockInsert h={11} m={0} rain />;
      return <Bench c={c} uid="s41" tod="rain" cam={push({x: 1180, y: 1250, zoom: 1.9}, 0.05, c.f, c.dur)} look={p.i === 4 ? 0 : 0} desk={<OpenBook x={BENCH.narratorX} />} />;
    },
  },
  {
    shot: 42,
    tod: 'rain',
    render: (c) => {
      const p = pick(c.f, [c.dur * 0.2, c.dur * 0.4, c.dur * 0.6], [0, 1, 2, 3]);
      if (p.i < 3) return <Zm z={1.02 + p.i * 0.01}>{<RegisterInsert ink="absent" progress={0.5 + p.i * 0.25} hand={false} />}</Zm>;
      const lf = c.f - p.f0;
      return <ClassWide c={c} uid="s42" tod="rain" cam={classMCU(0.4, 8.5, 168, {lead: -0.12})} empty board={<Chalk k="lesson" seed={2} />} extra={[inClass(CLASS_SIR, 0.4, 8.5, {turn: 70, pose: {...POSES.holdFront, headNod: lf > 30 ? 0.1 : 0, headTurn: osc(lf, 50) * 0.1}, holdL: reg, expr: 'sad'})]} />;
    },
  },
  {
    shot: 43,
    tod: 'afternoon',
    render: (c) => {
      // first-person POV walk: step-synced bob, no shake
      const bob = Math.abs(Math.sin((c.f / 16) * Math.PI)) * 10;
      const cut = c.dur * 0.45;
      if (c.f < cut) return <SchoolExteriorSet uid="s43a" cam={{x: 900 + c.f * 14, y: 1280 + bob, zoom: 0.9}} tod="afternoon" frame={c.g} actors={<Students c={c} ground={SCHOOL.ground} n={4} x0={1200} x1={2600} seed={21} />} />;
      return <BazaarSet uid="s43b" cam={{x: -100 + (c.f - cut) * 18, y: 1250 + bob, zoom: 0.85}} tod="afternoon" frame={c.g} actorsBack={<Actor def={HASHEM} x={1500} y={BAZAAR.shopFloor} turn={25} pose={POSES.standRelaxed} talk={false} />} actors={<Passers c={c} ground={BAZAAR.road + 40} n={5} x0={0} x1={4200} seed={12} />} />;
    },
  },
  {
    shot: 44,
    tod: 'rain',
    render: (c) => {
      const cam = camPath([[0, {x: 1060, y: 1210, zoom: 1.0}], [c.dur * 0.5, {x: 900, y: 1150, zoom: 1.8}], [c.dur, {x: 1110, y: 1160, zoom: 1.9}]], c.f);
      const look = keyAt([[0, -10], [c.dur * 0.7, -10], [c.dur * 0.78, -45], [c.dur * 0.9, -10]], c.f);
      return (
        <Stall
          c={c}
          uid="s44"
          tod="rain"
          rain
          cam={cam}
          back={
            <>
              <Actor def={REHANA} x={830} y={STALL.platform} turn={15} pose={POSES.slump} expr="tired" />
              <Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={look} pose={pourAt(c.g, 3)} holdR={<Kettle s={0.55} y={-6} />} blisters expr="tired" />
            </>
          }
        />
      );
    },
  },
  {
    shot: 45,
    tod: 'rain',
    render: (c) => {
      const off = c.g - c.f;
      const d23 = dA('D23') - off;
      const mouCut = d23 + (dB('D23') - dA('D23')) * 0.45;
      const back = d23 + (dB('D23') - dA('D23')) * 0.62;
      if (c.f >= mouCut && c.f < back)
        return <HomeSet uid="s45m" cam={camMove({x: 1600, y: 1200, zoom: 1.9}, {x: 1640, y: 1210, zoom: 2.05}, c.f, mouCut, back)} tod="rain" window="rain" lamp={false} actors={<MouInBed f={c.g} />} />;
      if (c.f >= back) return <Stall c={c} uid="s45c" tod="rain" rain cam={{x: 1160, y: 1160, zoom: 2.6}} back={<Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={-10} pose={pourAt(c.g, 3)} holdR={<Kettle s={0.55} y={-6} />} expr="sad" blisters />} />;
      return <Stall c={c} uid="s45" tod="rain" rain cam={push({x: 860, y: 1150, zoom: 2.6}, 0.04, c.f, mouCut)} back={<Actor def={REHANA} x={830} y={STALL.platform} turn={30} pose={POSES.slump} expr={exprAt([[0, 'tired'], [d23, 'sad']], c.f)} />} />;
    },
  },
  {shot: 46, tod: 'rain', render: (c) => <Zm z={1 + 0.06 * seg(c.f, 0, c.dur)} cx={940} cy={480}>{<BlisterInsert rain />}</Zm>},
  {
    shot: 47,
    tod: 'rain',
    render: (c) => {
      const off = c.g - c.f;
      const d25 = dA('D25') - off;
      const cam = c.f < d25 - 6 ? camMove({x: 1190, y: 1200, zoom: 3.4}, {x: 1205, y: 1215, zoom: 3.6}, c.f, 0, d25) : push({x: 1160, y: 1080, zoom: 3.2}, 0.04, c.f - d25, c.dur - d25);
      const hide: Pose = {armR: {out: 4, fwd: 10, elbow: 40, hand: 'fist', back: true}, armL: {out: 10, fwd: 35, elbow: 60, hand: 'hold', front: true}};
      return <Stall c={c} uid="s47" tod="rain" rain cam={cam} back={<Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={-15} pose={sw(c.f, d25, POSES.holdFront, hide)} blisters expr={exprAt([[0, 'embarrassed'], [d25 + 20, 'gentle']], c.f)} />} />;
    },
  },
  {
    shot: 48,
    tod: 'rain',
    render: (c) => {
      // M14: “আমার দিকে বাড়াইয়া দিল” — closer on Mithu holding the khata out to the lens (POV), my hands rise to take it
      const close = Math.round(c.dur * 0.7);
      if (c.f >= close) {
        const lensOffer: Pose = {armR: {out: 12, fwd: 82, elbow: 18, hand: 'hold', front: true}, armL: {out: 12, fwd: 80, elbow: 20, hand: 'hold', front: true}};
        return (
          <g>
            <Stall c={c} uid="s48c" tod="rain" rain cam={push({x: 1170, y: 1255, zoom: 2.9}, 0.06, c.f - close, c.dur - close)} back={<Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={0} pose={sw(c.f - close, 7, offer, lensOffer, 12)} holdR={<Book kind="maths" s={0.62} y={-30} />} blisters expr="gentle" />} />
          </g>
        );
      }
      const pose = posePath([[0, {...POSES.holdFront, lean: 25, armR: {out: 10, fwd: 20, elbow: 40, hand: 'hold', front: true}}], [c.dur * 0.45, POSES.holdFront], [c.dur * 0.68, offer]], c.f);
      return <Stall c={c} uid="s48" tod="rain" rain cam={push({x: 1060, y: 1190, zoom: 2.0}, 0.06, c.f, c.dur, 0.5, 1)} back={<><Actor def={REHANA} x={830} y={STALL.platform} turn={15} pose={POSES.slump} expr="tired" /><Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={-10} pose={pose} holdR={<Book kind="maths" s={0.5} y={-30} />} blisters expr="gentle" /></>} />;
    },
  },
  {
    shot: 49,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const d26 = dA('D26') - off;
      if (c.f < d26 - 4) return <Stall c={c} uid="s49" tod="rain" rain cam={{x: 1110, y: 1150, zoom: 2.4}} back={<><Actor def={REHANA} x={830} y={STALL.platform} turn={15} pose={POSES.slump} expr="tired" /><Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={-10} pose={offer} holdR={<Book kind="maths" s={0.5} y={-30} />} blisters expr="gentle" /></>} />;
      if (c.f < dB('D26') - off + 10) return <Stall c={c} uid="s49b" tod="rain" rain cam={push({x: 1160, y: 1080, zoom: 3.2}, 0.05, c.f - d26, 140)} back={<Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={-10} pose={offer} holdR={<Book kind="maths" s={0.5} y={-30} />} blisters expr="gentle" />} />;
      const lf = c.f - (dB('D26') - off + 10);
      // M7: flip through three filled pages — two of abstract working with ticks, then the approved sums
      const PG = 36;
      const page = Math.min(2, Math.floor(lf / PG));
      const sets = [
        ['~', '~', '~', '~', '~', '~'],
        ['~', '~', '~', '~', '~', '~', '~'],
        ['২৫০ × ৫ = ১২৫০', '২০০০ − ১২৫০ = ৭৫০', '~', '~'],
      ];
      const nb = (k: number, nd = false) => <NotebookInsert noDesk={nd} uid={`s49n${k}${nd ? 't' : ''}`} lines={sets[k]} sums ticks p={1} finger={k === 2 ? seg(lf, PG * 2 + 14, PG * 2 + 34) * 1 : undefined} rot={k - 1} />;
      const turn = page > 0 ? seg(lf, page * PG, page * PG + 9) : 1; // the old page lifts away to the left
      return (
        <g>
          {nb(page)}
          {page > 0 && turn < 1 ? (
            <g transform={`translate(300 0) scale(${1 - turn} 1) translate(-300 0)`} opacity={1 - turn * 0.4}>
              {nb(page - 1, true)}
            </g>
          ) : null}
        </g>
      );
    },
  },
  {
    shot: 50,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const w3a = dA('W03') - off;
      const w3b = dB('W03') - off;
      const w4a = dA('W04') - off;
      const reveal = c.f < w4a ? seg(c.f, w3a, w3b, (t) => t) * 3 : 3 + seg(c.f, w4a, dB('W04') - off);
      const cam = c.f < w4a ? camMove({x: 960, y: 420, zoom: 1.05}, {x: 960, y: 600, zoom: 1.05}, c.f, w3a, w3b) : push({x: 960, y: 700, zoom: 1.08}, 0.1, c.f - w4a, c.dur - w4a);
      return <Zm z={cam.zoom} cx={cam.x} cy={cam.y}>{<LedgerInsert reveal={reveal} highlight={c.f > dB('W04') - off ? 3 : -1} />}</Zm>;
    },
  },
  {
    shot: 51,
    tod: 'rain',
    render: (c) => {
      if (c.f < c.dur * 0.5) {
        const tilt = seg(c.f, 0, c.dur * 0.5);
        return (
          <g>
            <g opacity={0.9}>
              <Stall c={c} uid="s51a" tod="rain" rain cam={{x: 1160, y: 1200, zoom: 1.4}} back={<Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={-10} pose={POSES.holdFront} blisters expr="gentle" />} />
            </g>
            <rect width={1920} height={1080} fill="#2a3036" opacity={0.35} />
            <PovHands y={120 - tilt * 160}>
              <g transform="translate(960 780) scale(5)">
                <Book kind="maths" s={1} />
              </g>
            </PovHands>
          </g>
        );
      }
      const f = c.f - c.dur * 0.5;
      return <Stall c={c} uid="s51" tod="rain" rain cam={camMove({x: 1100, y: 1210, zoom: 1.4}, {x: 1100, y: 1210, zoom: 1.2}, f, 0, c.dur * 0.5)} back={<><Actor def={REHANA} x={830} y={STALL.platform} turn={15} pose={POSES.slump} expr="tired" /><Actor def={MITHU} outfit="shop" x={1160} y={STALL.platform} turn={keyAt([[0, -20], [30, 30]], f)} pose={sw(f, 30, POSES.stand, pourAt(c.g))} holdR={f > 30 ? <Kettle s={0.55} y={-6} /> : undefined} blisters expr="tired" /></>} />;
    },
  },
  {
    shot: 52,
    tod: 'neutral',
    render: (c) => {
      const rk = walkTo(c.f, 0, c.dur * 0.7, 2900, 2250, 110);
      const cam = camMove(MEETING.base, {x: 1950, y: 1150, zoom: 1.0}, c.f, c.dur * 0.15, c.dur);
      return <Meeting c={c} uid="s52" stand cam={cam} rx={rk.x} rehana={{turn: rk.moving ? -80 : -40, pose: rk.pose, expr: 'worried'}} />;
    },
  },
  {
    shot: 53,
    tod: 'neutral',
    render: (c) => {
      const cam = camMove({x: 2250, y: 1260, zoom: 3.6}, MEETING.rehanaClose, c.f, c.dur * 0.15, c.dur * 0.55);
      return <Meeting c={c} uid="s53" cam={{...cam, y: SEAT_DY + keyAt([[0, 1300], [c.dur * 0.55, 1235]], c.f)}} rehana={{pose: {...POSES.holdFront, headNod: 0.08}, expr: 'sad'}} />;
    },
  },
  {
    shot: 54,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const rev = dB('D27') - off + 6;
      if (c.f < rev) return <Meeting c={c} uid="s54" cam={push({x: 1300, y: 1215, zoom: 2.3}, 0.03, c.f, rev)} head={{turn: 30, pose: palm, expr: 'worried'}} />;
      return <Meeting c={c} uid="s54b" cam={{x: 2000, y: 1215, zoom: 1.6}} head={{turn: 30, expr: 'neutral'}} rehana={{expr: 'sad', pose: POSES.headDown}} />;
    },
  },
  {
    shot: 55,
    tod: 'neutral',
    render: (c) => <Meeting c={c} uid="s55" cam={c.g >= dA('D28') - 3 && c.g < dB('D28') + 6 ? mcu(1800, MEETING.floor, 170, {lead: 0.12}) : {x: 2050, y: 1210, zoom: 1.3}} t2={{turn: 45, pose: palm, expr: 'stern'}} rehana={{expr: exprAt([[0, 'sad'], [c.dur * 0.75, 'ashamed']], c.f), pose: POSES.headDown}} />,
  },
  {
    shot: 56,
    tod: 'neutral',
    glows: (c) => {
      const off = c.g - c.f;
      const mid = dA('D29') - off + (dB('D29') - dA('D29')) * 0.5;
      return c.f >= mid && c.f < mid + 50 ? stallGlows(STALL.medium, 'dawn4').map((g) => ({...g, strength: 0.25})) : [];
    },
    render: (c) => {
      const off = c.g - c.f;
      const mid = dA('D29') - off + (dB('D29') - dA('D29')) * 0.5;
      if (c.f >= mid && c.f < mid + 50) return <Stall c={c} uid="s56c" tod="dawn4" cam={STALL.medium} shutter={0.3} back={null} />;
      const cam = push(MEETING.rehanaClose, 0.08, c.f, c.dur);
      return <Meeting c={c} uid="s56" cam={{...cam, y: 1235 + SEAT_DY}} rehana={{expr: 'sad', pose: sw(c.f, mid, POSES.holdFront, POSES.palmsOpen)}} />;
    },
  },
];
void sA;
void shotSents;
void mithuStand;
void TwoHandsInsert;
void EXTRAS;
void CHAR_SCALE;
void CUSTOMER_B;
void LocalBus;
void handsLap;
void walkTo;
void Kettle;
void MOU;
