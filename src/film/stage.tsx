import React from 'react';
import {Actor, Ctx} from './core';
import {Cam, CHAR_SCALE} from '../env/Stage';
import {ClassroomSet, cproj, charScaleAt, Seated} from '../env/sets/Classroom';
import {ClassroomBenchSet, BENCH} from '../env/sets/ClassroomBench';
import {TeaStallSet, STALL} from '../env/sets/TeaStall';
import {classSeated, KIDS, SEAT_POSE} from '../design/EnvironmentSheets';
import {POSES, Pose} from '../characters/pose';
import {CharacterProps} from '../characters/Character';
import {CharacterDef} from '../characters/types';
import {SUMON, MITHU} from '../characters/cast';
import {EXTRA_POOL, EXTRA_NOBAG} from '../characters/extras';
import {TeaCup} from '../props/Props';
import {INK, FONT_BN} from '../design/tokens';
import {osc, walk, hash, lerp} from './anim';

type AP = Partial<CharacterProps> & {seed?: number; talk?: boolean};

/** Generic classmates (not Mithu, not Sumon): varied pool without Mithu's pen / tea stain. */
export const EXTRAS = EXTRA_NOBAG.slice(0, 4);
export const EXTRAS_BAG = EXTRA_POOL;

/** Zoom wrapper for full-frame inserts: scale z around (cx, cy) which is moved to the frame centre. */
export const Zm: React.FC<{z: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z, cx = 960, cy = 540, children}) => {
  // never expose the frame edge: keep the zoom centre inside the safe range for this zoom
  const zz = Math.max(1, z);
  const x = Math.min(1920 - 960 / zz, Math.max(960 / zz, cx));
  const y = Math.min(1080 - 540 / zz, Math.max(540 / zz, cy));
  return <g transform={`translate(960 540) scale(${zz}) translate(${-x} ${-y})`}>{children}</g>;
};

/** Hard-cut helper: pick the active segment of a shot by local frame. */
export const pick = <T,>(f: number, cuts: number[], items: T[]): {i: number; item: T; f0: number; f1: number} => {
  let i = 0;
  while (i < cuts.length && f >= cuts[i]) i++;
  return {i, item: items[i], f0: i === 0 ? 0 : cuts[i - 1], f1: cuts[i] ?? Infinity};
};

// ------------------------------------------------------------------ classroom (one-point, from the back)
export const kids = (empty: boolean, uid: string): Seated[] => classSeated(empty, uid).slice(0, -1);
/** M1: medium close-up on a classroom character standing at (X, Z) in classroom metres. */
export const classMCU = (X: number, Z: number, heightCm: number, o: {span?: number; lead?: number; seated?: number} = {}): Cam => {
  const p = cproj(X, 0, Z);
  const h = (heightCm / 100) * p.s;
  const Hf = (o.span ?? 0.62) * h;
  return {x: p.x - (o.lead ?? 0) * Hf * (16 / 9), y: p.y - h + 0.42 * Hf + (o.seated ?? 0) * p.s, zoom: 1080 / Hf};
};
export const inClass = (def: CharacterDef, X: number, Z: number, o: AP = {}): Seated => {
  const p = cproj(X, 0, Z);
  return {X, Z: Z + 0.35, node: <Actor def={def} x={p.x} y={p.y} scale={charScaleAt(Z)} pose={POSES.stand} expr="neutral" {...o} />};
};
/** Scene time + class sign for every classroom wide (story continuity: C3/C4). Keys are shot uids. */
const CLASS_SCENE: Record<string, {clock: string; seven?: boolean}> = {
  s3: {clock: '09:00'}, s4: {clock: '09:30'},
  s7: {clock: '10:10'}, s8: {clock: '10:15'}, s10: {clock: '10:18'},
  s28: {clock: '11:05'}, s33: {clock: '11:40'}, s34: {clock: '12:20'},
  s39d: {clock: '10:10'}, s42: {clock: '09:15'}, s79: {clock: '09:10'},
  s90: {clock: '09:10', seven: true}, s91: {clock: '09:35', seven: true}, s92: {clock: '09:35', seven: true},
  s94w: {clock: '09:36', seven: true}, s95: {clock: '09:37', seven: true}, s97: {clock: '10:00', seven: true},
  s98: {clock: '08:55', seven: true}, s103: {clock: '09:20', seven: true},
  s31w: {clock: '11:20'}, s105w: {clock: '09:05', seven: true},
};
export const ClassWide: React.FC<{c: Ctx; cam?: Cam; empty?: boolean; extra?: Seated[]; board?: React.ReactNode; tod?: string; uid: string; drop?: (s: Seated) => boolean; clock?: string; seated?: Seated[]}> = ({c, cam, empty = false, extra = [], board, tod = 'morning', uid, drop, clock, seated}) => {
  const sc = CLASS_SCENE[uid] ?? {clock: '09:30'};
  return (
    <ClassroomSet
      uid={uid}
      cam={cam}
      tod={tod}
      frame={c.g}
      windowRain={tod === 'rain'}
      boardText={board}
      clock={clock ?? sc.clock}
      classLabel={sc.seven ? 'সপ্তম শ্রেণি' : 'ষষ্ঠ শ্রেণি'}
      seated={seated ?? [...kids(empty, uid).filter((k) => !(drop && drop(k))), ...extra]}
    />
  );
};

/** Board content per scene (C2). 'sum' / 'solved' use only the approved numbers; 'lesson' is illegible chalk
 *  handwriting + a diagram (another lesson, no invented text); 'erased' is a wiped board with chalk haze. */
export const Chalk: React.FC<{k: 'sum' | 'solved' | 'lesson' | 'erased'; seed?: number}> = ({k, seed = 1}) => {
  if (k === 'sum' || k === 'solved') {
    const p = cproj(-1.6, 2.2, 9.39);
    const fs = 34 * (p.s / 110);
    return (
      <g fill="#f4f4ee" fontFamily={FONT_BN} opacity={0.92}>
        <text x={p.x} y={p.y} fontSize={fs}>{k === 'sum' ? '২৫০ × ৫ = ?' : '২৫০ × ৫ = ১২৫০'}</text>
        <text x={p.x} y={p.y + 44 * (p.s / 110)} fontSize={fs}>{k === 'sum' ? '২০০০ − ? = ?' : '২০০০ − ১২৫০ = ৭৫০'}</text>
      </g>
    );
  }
  const L = cproj(-1.85, 2.3, 9.39);
  const R = cproj(1.85, 1.2, 9.39);
  const w = R.x - L.x;
  const h = R.y - L.y;
  if (k === 'erased') {
    return (
      <g opacity={0.5}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${L.x + w * (0.05 + 0.3 * i)},${L.y + h * (0.25 + 0.2 * hash(seed + i))} q${w * 0.12},${-h * 0.15} ${w * 0.25},0 t${w * 0.2},${h * 0.05}`} stroke="#e8efe9" strokeWidth={h * 0.12} strokeLinecap="round" fill="none" opacity={0.12} />
        ))}
      </g>
    );
  }
  // illegible handwriting rows: short wavy scribbles of varied length, plus a simple diagram
  const rows = 4;
  const diagRight = hash(seed * 3) > 0.5;
  const textW = w * 0.6;
  const x0 = diagRight ? L.x + w * 0.04 : L.x + w * 0.36;
  return (
    <g stroke="#eef2ec" strokeWidth={Math.max(1.4, h * 0.012)} fill="none" strokeLinecap="round" opacity={0.85}>
      {Array.from({length: rows}).map((_, r) => {
        let x = x0 + (r === 0 ? 0 : w * 0.02);
        const y = L.y + h * (0.14 + r * 0.2);
        const words: React.ReactNode[] = [];
        let n = 0;
        while (x < x0 + textW * (r === 0 ? 0.55 : 0.75 + 0.25 * hash(seed + r * 7)) && n < 9) {
          const ww = w * (0.04 + 0.06 * hash(seed * 11 + r * 5 + n));
          const amp = h * 0.03;
          const segs = Math.max(2, Math.round(ww / (w * 0.012)));
          let d = `M${x},${y}`;
          for (let i = 1; i <= segs; i++) d += ` L${x + (ww * i) / segs},${y + (i % 2 ? -amp : amp * 0.4) * (0.6 + 0.4 * hash(seed + r + n + i))}`;
          words.push(<path key={n} d={d} />);
          if (r === 0 && n === 0) words.push(<line key="ul" x1={x} y1={y + h * 0.06} x2={x + ww * 1.8} y2={y + h * 0.06} />);
          x += ww + w * 0.025;
          n++;
        }
        return <g key={r}>{words}</g>;
      })}
      {(() => {
        const cx = diagRight ? L.x + w * 0.82 : L.x + w * 0.16;
        const cy = L.y + h * 0.5;
        const r = h * 0.28;
        const kind = Math.floor(hash(seed * 5) * 3);
        if (kind === 0) return <path d={`M${cx - r},${cy + r} L${cx + r},${cy + r} L${cx - r * 0.2},${cy - r} Z`} />;
        if (kind === 1) return <g><circle cx={cx} cy={cy} r={r} /><line x1={cx} y1={cy} x2={cx + r} y2={cy} /></g>;
        return <g><rect x={cx - r} y={cy - r * 0.7} width={r * 2} height={r * 1.4} /><line x1={cx - r} y1={cy + r * 0.7} x2={cx + r} y2={cy - r * 0.7} /></g>;
      })()}
    </g>
  );
};

// ------------------------------------------------------------------ reverse bench (from the board side)
const backKid = (c: Ctx, x: number, i: number, expr: string, look: number) => {
  const w = osc(c.g, 26 + i * 3, i) * 6;
  const pose: Pose = {...POSES.sitWrite, armR: {...POSES.sitWrite.armR, elbow: 70 + w}};
  return <Actor key={i} def={EXTRA_NOBAG[i % 6]} outfit="school" x={x} y={1335} scale={CHAR_SCALE * 0.85} anchor="hip" pose={look ? SEAT_POSE : pose} turn={[10, -5, 5, -10, 0, -15][i] + look} expr={expr} shadow={false} seed={i * 31} talk={false} />;
};
/** Back-row kids sit ON the three back benches (240–620, 880–1260, 1460–1840). The middle bench only seats one
 *  kid at its left end so no head ever pokes out of Mithu's shoulder (Mithu sits at x 1150 in front of it). */
const BACK_SEATS = [330, 530, 925, 1550, 1750];
export const BackRow: React.FC<{c: Ctx; expr?: string; look?: number; drop?: number[]}> = ({c, expr = 'neutral', look = 0, drop = []}) => (
  <>{BACK_SEATS.map((x, i) => (drop.includes(i) ? null : backKid(c, x, i, expr, look)))}</>
);
export const DeskBook: React.FC<{x?: number; color?: string}> = ({x = BENCH.mithuX + 10, color = '#2f6d9a'}) => (
  <g>
    <path d={`M${x},${BENCH.deskTop - 9} L${x + 60},${BENCH.deskTop - 9} L${x + 66},${BENCH.deskTop - 1} L${x - 6},${BENCH.deskTop - 1}Z`} fill={color} stroke={INK} strokeWidth={2} />
    <rect x={x - 6} y={BENCH.deskTop - 2} width={72} height={4} fill="#e9e1cf" stroke={INK} strokeWidth={1} />
  </g>
);
export const OpenBook: React.FC<{x: number; text?: string}> = ({x, text}) => (
  <g transform={`translate(${x} ${BENCH.deskTop - 4}) scale(0.55)`}>
    <path d="M-70,0 L0,-6 L70,0 L66,10 L0,6 L-66,10Z" fill="#fbf6e8" stroke={INK} strokeWidth={2} />
    <line x1={0} y1={-6} x2={0} y2={6} stroke={INK} strokeWidth={1.5} />
    {text ? (
      <text x={-34} y={1} fontFamily={FONT_BN} fontSize={9} fill="#1f2a5a">
        {text}
      </text>
    ) : null}
  </g>
);
export const mithuSeat = (o: AP = {}) => <Actor def={KIDS[1]} outfit="school" x={BENCH.mithuX} y={BENCH.seat} anchor="hip" pose={POSES.sitWrite} turn={-12} expr="neutral" shadow={false} {...o} />;
export const mithuStand = (o: AP = {}) => <Actor def={KIDS[1]} outfit="school" x={BENCH.mithuX} y={BENCH.floor} pose={POSES.headDown} turn={-15} expr="ashamed" {...o} />;
export const Bench: React.FC<{c: Ctx; cam: Cam; tod?: string; mithu?: React.ReactNode; back?: string; look?: number; desk?: React.ReactNode; uid: string; front?: React.ReactNode; backDrop?: number[]}> = ({c, cam, tod = 'morning', mithu, back = 'neutral', look = 0, desk, uid, front, backDrop}) => (
  <ClassroomBenchSet uid={uid} cam={cam} tod={tod} frame={c.g} rowBack={<BackRow c={c} expr={back} look={look} drop={backDrop} />} actorsBack={mithu} deskItems={desk ?? <OpenBook x={BENCH.narratorX} />} actors={front} />
);
export {BENCH};

// ------------------------------------------------------------------ tea stall
export const cupRow = (n: number, x0 = 1150, y = STALL.counterTop - 2, gap = 34) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <TeaCup key={i} x={x0 + (i % 8) * gap} y={y} s={0.42} tea={i % 3 ? 'milk' : 'red'} steam={0.4} />
    ))}
  </g>
);
export const Stall: React.FC<{c: Ctx; cam?: Cam; tod?: string; back?: React.ReactNode; front?: React.ReactNode; bus?: {x: number; scheme?: number; speed?: number}; rain?: boolean; shutter?: number; uid: string; fg?: React.ReactNode; hideFg?: boolean}> = ({c, cam, tod = 'day', back, front, bus, rain, shutter, uid, fg, hideFg}) => (
  <TeaStallSet uid={uid} cam={cam} tod={tod} frame={c.g} actorsBack={back} actors={front} bus={bus ? {x: bus.x, scheme: bus.scheme ?? 0, speed: bus.speed ?? 30} : undefined} rain={rain} shutter={shutter} fg={fg} hideFg={hideFg} />
);
export {STALL};

// ------------------------------------------------------------------ crowd of students walking (school exterior)
export const Students: React.FC<{c: Ctx; ground: number; n?: number; x0?: number; x1?: number; seed?: number; umbrellas?: boolean}> = ({c, ground, n = 6, x0 = 300, x1 = 3300, seed = 1, umbrellas}) => (
  <>
    {Array.from({length: n})
      .map((_, i) => {
        // evenly spread walkers (no clumps): fixed spacing + small jitter, similar speeds
        const sp = 3.6 + hash(seed + i) * 0.7;
        const start = x0 - i * 300 - hash(seed * 7 + i) * 120;
        const x = Math.min(x1, start + c.f * sp);
        const dy = (i % 2 ? 26 : -18) + hash(seed * 3 + i) * 16;
        return {i, x, dy, start};
      })
      .sort((a, b) => a.dy - b.dy)
      .map(({i, x, dy, start}) => {
        const moving = x < x1;
        const base = moving ? walk(x - start, 110 + i * 6, i % 3 === 0 && !umbrellas ? POSES.strap : undefined) : POSES.standRelaxed;
        // umbrella held properly in the right hand (shaft from the fist, canopy above the head)
        const pose: Pose = umbrellas ? {...base, armR: {out: 12, fwd: 55, elbow: 100, hand: 'hold', front: true}} : base;
        const col = ['#2f3f6a', '#7a2f2b', '#2f5e3a'][i % 3];
        const umb = umbrellas ? (
          <g>
            <line x1={0} y1={30} x2={0} y2={-360} stroke="#3a2a20" strokeWidth={7} />
            <path d="M0,30 q0,22 -16,22" stroke="#3a2a20" strokeWidth={7} fill="none" />
            <path d="M-210,-330 Q0,-520 210,-330 Q160,-350 105,-330 Q52,-352 0,-330 Q-52,-352 -105,-330 Q-160,-350 -210,-330Z" fill={col} stroke={INK} strokeWidth={5} />
          </g>
        ) : undefined;
        return <Actor key={i} def={EXTRAS_BAG[i % 6]} outfit="school" x={x} y={ground + dy} turn={moving ? 80 : 40} pose={pose} holdR={umb} expr={i % 2 ? 'happy' : 'neutral'} seed={seed * 11 + i} talk={false} />;
      })}
  </>
);

/** Big typographic overlay (storyboard-approved “৬০ কাপ”). */
export const TypeOverlay: React.FC<{text: string; o: number}> = ({text, o}) => (
  <g opacity={o}>
    <rect x={1290} y={760} width={500} height={150} rx={18} fill="#2f2326" opacity={0.78} />
    <text x={1540} y={865} fontFamily={FONT_BN} fontSize={92} fontWeight={700} fill="#fbe7c8" textAnchor="middle">
      {text}
    </text>
  </g>
);
export {lerp};

// ------------------------------------------------------------------ light + weather helpers
import {toScreen} from '../env/Grade';
import {Glow} from '../design/EnvironmentSheets';
export const homeGlow = (cam: Cam, s = 1): Glow[] => {
  const p = toScreen(cam, 1040, 1220);
  return [{x: p.x, y: p.y, r: 900 * p.s, strength: s}];
};
/** Screen-space rain streaks (drawn under the grade, never over faces at full opacity). */
export const RainFx: React.FC<{f: number; o?: number; n?: number}> = ({f, o = 0.35, n = 90}) => (
  <g opacity={o} stroke="#dfe8ee" strokeWidth={2} strokeLinecap="round">
    {Array.from({length: n}).map((_, i) => {
      const x = (hash(i * 13) * 2100 - 90 + f * 7) % 2000;
      const y = ((hash(i * 7 + 3) * 1200 + f * (38 + hash(i) * 14)) % 1300) - 110;
      return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 46} />;
    })}
  </g>
);
/** Faceless narrator POV hands holding an object (no face, no lip-sync). */
export const PovHands: React.FC<{y?: number; children?: React.ReactNode; sway?: number}> = ({y = 0, children, sway = 0}) => (
  <g transform={`translate(${sway} ${y})`}>
    {children}
    <Hand x={640} y={980} s={2.2} rot={-20} sleeve="#f1eee6" />
    <g transform="translate(1280 980) scale(-1 1)"><Hand x={0} y={0} s={2.2} rot={-20} sleeve="#f1eee6" /></g>
  </g>
);
import {Hand} from '../design/Inserts';

// ------------------------------------------------------------------ tea-stall regulars (C8)
import {STALL_CROWD} from '../characters/extras';
type CrowdSlot = {i: number; x: number; sit: boolean; turn: number; cup?: boolean};
const CROWD_SLOTS: CrowdSlot[] = [
  {i: 0, x: 720, sit: true, turn: 40, cup: true},
  {i: 1, x: 900, sit: true, turn: 25, cup: true},
  {i: 2, x: 1090, sit: true, turn: -15},
  {i: 3, x: 1420, sit: false, turn: -60, cup: true},
  {i: 4, x: 1620, sit: false, turn: -50},
  {i: 5, x: 520, sit: false, turn: 55, cup: true},
];
/** Customers filling the stall. `arrive[k]` = local frame when standing slot k walks in (seated slots are already there).
 *  `call` = {k, at}: that customer raises a hand toward Mithu from frame `at` (calls him by name). */
export const StallCrowd: React.FC<{c: Ctx; n?: number; arrive?: number[]; call?: {k: number; at: number}; nod?: number}> = ({c, n = 6, arrive = [], call}) => (
  <>
    {CROWD_SLOTS.slice(0, n).map((s, k) => {
      const def = STALL_CROWD[s.i];
      const sip = (1 + osc(c.g, 70 + k * 9, k * 2)) / 2;
      const calling = call && call.k === k && c.f >= call.at;
      const callPose: Partial<Pose> = calling ? {armR: {out: 30, fwd: 70, elbow: 50 + 20 * Math.max(0, osc(c.g, 14, k)), hand: 'open', front: true}} : {};
      if (s.sit) {
        const pose: Pose = {...POSES.sit, armR: {out: 10, fwd: 60, elbow: 70 + 30 * sip, hand: 'hold', front: true}, ...callPose};
        return <Actor key={k} def={def} x={s.x} y={STALL.benchSeat + 12} anchor="hip" pose={pose} turn={s.turn} holdR={s.cup && !calling ? <TeaCup s={1.0} y={6} /> : undefined} shadow={false} expr={calling ? 'happy' : 'neutral'} seed={k * 17} talk={false} />;
      }
      const at = arrive[k] ?? -1;
      if (c.f < at) return null;
      const dir = s.x < 900 ? -1 : 1;
      const t = at < 0 ? 1 : Math.min(1, (c.f - at) / 34);
      const x = s.x + dir * 420 * (1 - t);
      const moving = t < 1;
      const pose: Pose = moving ? walk(c.f * 4, 110) : {...POSES.standRelaxed, armR: {out: 10, fwd: 55, elbow: 60 + 30 * sip, hand: 'hold', front: true}, ...callPose};
      return <Actor key={k} def={def} x={x} y={STALL.ground + (k % 2) * 14} pose={pose} turn={moving ? -dir * 80 : s.turn} holdR={s.cup && !moving && !calling ? <TeaCup s={1.0} y={8} /> : undefined} expr={calling ? 'happy' : 'neutral'} seed={k * 17} talk={false} />;
    })}
  </>
);

// ------------------------------------------------------------------ sleeping figure on the chouki (generalised from C19 Mou)
import {HOME, Kantha} from '../env/sets/Home';
/** A character lying on the home chouki under a kantha (head on the pillow), eyes closed by default, slow breathing.
 *  `wake` 0..1 opens the eyes (used for SH16 waking). */
export const InBed: React.FC<{def: CharacterDef; f: number; outfit?: string; expr?: CharacterProps['expr']; wake?: number; cloth?: boolean}> = ({def, f, outfit, expr = 'neutral', wake = 0, cloth}) => {
  const H = def.heightCm * 4 * CHAR_SCALE;
  const fx = 1855 - H;
  const fy = HOME.bed.top - 26;
  const br = 1 + 0.012 * Math.sin(f / 22);
  return (
    <g>
      <g transform={`rotate(90 ${fx} ${fy})`}>
        <Actor def={def} outfit={outfit} x={fx} y={fy} pose={{...POSES.stand, armR: {out: 6, fwd: 0, elbow: 10}, armL: {out: 6, fwd: 0, elbow: 10}}} turn={-90} expr={expr} blink={1 - wake} talk={false} shadow={false} />
        {cloth ? <rect x={fx - 30} y={fy - H * 0.96} width={22} height={38} rx={4} fill="#f4f7f8" stroke={INK} strokeWidth={2} /> : null}
      </g>
      <g transform={`translate(${fx - 80} ${HOME.bed.top + 20}) scale(1 ${br}) translate(${-(fx - 80)} ${-(HOME.bed.top + 20)})`}>
        <Kantha x={fx - 80} y={HOME.bed.top - 78} w={H * 0.74 + 80} h={100} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ M15: background passers-by (adults) for streets / bus stand / bazaar
/** Adults walking both ways through a street, wrapping around [x0, x1] on the global clock so they never pop between
 *  cuts of the same set. Evenly phased (no clumps), alternating depth lanes, depth-sorted. */
export const Passers: React.FC<{c: Ctx; ground: number; n?: number; x0?: number; x1?: number; seed?: number; scale?: number; lane?: number}> = ({c, ground, n = 4, x0 = -200, x1 = 4000, seed = 1, scale = 1, lane = 22}) => {
  const span = x1 - x0;
  return (
    <>
      {Array.from({length: n})
        .map((_, i) => {
          const dir = (i + seed) % 2 ? 1 : -1;
          const sp = dir > 0 ? 3.5 : 3.1; // one speed per direction: same-way walkers never bunch up
          const phase = (i / n) * span + hash(seed * 13 + i) * (span / n) * 0.4;
          const d = (((phase + dir * c.g * sp) % span) + span) % span;
          const dy = (i % 2 ? lane : -lane * 0.6) + hash(seed + i * 3) * 10;
          return {i, x: x0 + d, dir, dy, dist: c.g * sp};
        })
        .sort((a, b) => a.dy - b.dy)
        .map(({i, x, dir, dy, dist}) => (
          <Actor key={i} def={STALL_CROWD[(i * 2 + seed) % STALL_CROWD.length]} x={x} y={ground + dy} scale={CHAR_SCALE * scale} turn={dir * 80} pose={walk(dist, 118 + (i % 3) * 6)} expr="neutral" seed={seed * 17 + i} talk={false} />
        ))}
    </>
  );
};
