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
import {TeaCup} from '../props/Props';
import {INK, FONT_BN} from '../design/tokens';
import {osc, walk, hash, lerp} from './anim';

type AP = Partial<CharacterProps> & {seed?: number; talk?: boolean};

/** Generic classmates (not Mithu, not Sumon): approved kid rig with varied skin, hair and height. */
const mk = (b: CharacterDef, id: string, skin: string, hair: CharacterDef['hair'], h: number, bag: boolean): CharacterDef => {
  const d: CharacterDef = {...b, id, nameBn: 'সহপাঠী', nameEn: 'Classmate', skin, hair, heightCm: h, tiredEyes: 0, blistersRightHand: false};
  return bag ? d : {...d, outfits: {...d.outfits, school: {...d.outfits.school, bag: undefined}}};
};
export const EXTRAS = [
  mk(SUMON, 'kid_a', '#9c6844', 'boyMessy', 138, false),
  mk(MITHU, 'kid_b', '#c28c62', 'boyNeat', 145, false),
  mk(SUMON, 'kid_c', '#8a5a3a', 'boyNeat', 143, false),
  mk(MITHU, 'kid_d', '#b5835c', 'boyMessy', 140, false),
];
export const EXTRAS_BAG = EXTRAS.map((d, i) => mk(i % 2 ? MITHU : SUMON, d.id + '_bag', d.skin, d.hair, d.heightCm, true));

/** Zoom wrapper for full-frame inserts: scale z around (cx, cy) which is moved to the frame centre. */
export const Zm: React.FC<{z: number; cx?: number; cy?: number; children: React.ReactNode}> = ({z, cx = 960, cy = 540, children}) => <g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;

/** Hard-cut helper: pick the active segment of a shot by local frame. */
export const pick = <T,>(f: number, cuts: number[], items: T[]): {i: number; item: T; f0: number; f1: number} => {
  let i = 0;
  while (i < cuts.length && f >= cuts[i]) i++;
  return {i, item: items[i], f0: i === 0 ? 0 : cuts[i - 1], f1: cuts[i] ?? Infinity};
};

// ------------------------------------------------------------------ classroom (one-point, from the back)
export const kids = (empty: boolean, uid: string): Seated[] => classSeated(empty, uid).slice(0, -1);
export const inClass = (def: CharacterDef, X: number, Z: number, o: AP = {}): Seated => {
  const p = cproj(X, 0, Z);
  return {X, Z: Z + 0.35, node: <Actor def={def} x={p.x} y={p.y} scale={charScaleAt(Z)} pose={POSES.stand} expr="neutral" {...o} />};
};
export const ClassWide: React.FC<{c: Ctx; cam?: Cam; empty?: boolean; extra?: Seated[]; board?: React.ReactNode; tod?: string; uid: string; drop?: (s: Seated) => boolean}> = ({c, cam, empty = false, extra = [], board, tod = 'morning', uid, drop}) => (
  <ClassroomSet uid={uid} cam={cam} tod={tod} frame={c.g} windowRain={tod === 'rain'} boardText={board} seated={[...kids(empty, uid).filter((k) => !(drop && drop(k))), ...extra]} />
);

// ------------------------------------------------------------------ reverse bench (from the board side)
const backKid = (c: Ctx, x: number, i: number, expr: string, look: number) => {
  const w = osc(c.g, 26 + i * 3, i) * 6;
  const pose: Pose = {...POSES.sitWrite, armR: {...POSES.sitWrite.armR, elbow: 70 + w}};
  return <Actor key={i} def={EXTRAS[i % 4]} outfit="school" x={x} y={1335} scale={CHAR_SCALE * 0.85} anchor="hip" pose={look ? SEAT_POSE : pose} turn={[10, -5, 5, -10, 0, -15][i] + look} expr={expr} shadow={false} seed={i * 31} talk={false} />;
};
export const BackRow: React.FC<{c: Ctx; expr?: string; look?: number}> = ({c, expr = 'neutral', look = 0}) => (
  <>{[330, 530, 970, 1170, 1550, 1750].map((x, i) => backKid(c, x, i, expr, look))}</>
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
export const Bench: React.FC<{c: Ctx; cam: Cam; tod?: string; mithu?: React.ReactNode; back?: string; look?: number; desk?: React.ReactNode; uid: string; front?: React.ReactNode}> = ({c, cam, tod = 'morning', mithu, back = 'neutral', look = 0, desk, uid, front}) => (
  <ClassroomBenchSet uid={uid} cam={cam} tod={tod} frame={c.g} rowBack={<BackRow c={c} expr={back} look={look} />} actorsBack={mithu} deskItems={desk ?? <OpenBook x={BENCH.narratorX} />} actors={front} />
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
export const Stall: React.FC<{c: Ctx; cam?: Cam; tod?: string; back?: React.ReactNode; front?: React.ReactNode; bus?: {x: number; scheme?: number}; rain?: boolean; shutter?: number; uid: string; fg?: React.ReactNode; hideFg?: boolean}> = ({c, cam, tod = 'day', back, front, bus, rain, shutter, uid, fg, hideFg}) => (
  <TeaStallSet uid={uid} cam={cam} tod={tod} frame={c.g} actorsBack={back} actors={front} bus={bus ? {x: bus.x, scheme: bus.scheme ?? 0, speed: 30} : undefined} rain={rain} shutter={shutter} fg={fg} hideFg={hideFg} />
);
export {STALL};

// ------------------------------------------------------------------ crowd of students walking (school exterior)
export const Students: React.FC<{c: Ctx; ground: number; n?: number; x0?: number; x1?: number; seed?: number; umbrellas?: boolean}> = ({c, ground, n = 6, x0 = 300, x1 = 3300, seed = 1, umbrellas}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const sp = 3.2 + hash(seed + i) * 1.6;
      const start = x0 - hash(seed * 7 + i) * 900;
      const x = Math.min(x1, start + c.f * sp);
      const dy = -30 + hash(seed * 3 + i) * 80;
      const moving = x < x1;
      const pose = moving ? walk(x - start, 110 + i * 6, i % 3 === 0 ? POSES.strap : undefined) : POSES.standRelaxed;
      return (
        <g key={i}>
          <Actor def={EXTRAS_BAG[i % 4]} outfit="school" x={x} y={ground + dy} turn={moving ? 80 : 40} pose={pose} expr={i % 2 ? 'happy' : 'neutral'} seed={seed * 11 + i} talk={false} />
          {umbrellas ? <path d={`M${x - 70},${ground + dy - 360} q70,-70 140,0 Z M${x},${ground + dy - 360} l0,90`} fill={['#2f3f6a', '#7a2f2b', '#2f5e3a'][i % 3]} stroke={INK} strokeWidth={3} /> : null}
        </g>
      );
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
