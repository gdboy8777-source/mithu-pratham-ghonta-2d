import React from 'react';
import {Sheet} from './Sheet';
import {INK, FONT_BN} from './tokens';
import {Panel, SafeGuides, fig, stallGlows, classSeated, BoardSum, KIDS, SEAT_POSE, Glow} from './EnvironmentSheets';
import {RegisterInsert, LedgerInsert, EssayInsert, TeaTray, FloorInsert} from './Inserts';
import {toScreen} from '../env/Grade';
import {Cam, CHAR_SCALE} from '../env/Stage';
import {TeaStallSet, STALL} from '../env/sets/TeaStall';
import {ClassroomSet, cproj, charScaleAt} from '../env/sets/Classroom';
import {ClassroomBenchSet, BENCH} from '../env/sets/ClassroomBench';
import {HomeSet, HOME} from '../env/sets/Home';
import {MeetingRoomSet, MEETING} from '../env/sets/MeetingRoom';
import {SchoolExteriorSet, SCHOOL} from '../env/sets/SchoolExterior';
import {BazaarSet, BAZAAR} from '../env/sets/Bazaar';
import {Character} from '../characters/Character';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, MOU, CLASS_SIR, HEAD_SIR, TEACHER2, NAIM, HASHEM, CUSTOMER_A, CUSTOMER_B, NARRATOR_MOTHER, SUMON} from '../characters/cast';
import {Book, TeaCup, Kettle, SandalPair} from '../props/Props';
import SHOTS from '../../production/shot_times.json';

const PACK = 'Key-scene board';
type Shot = {shot: number; start: number | null; end: number};
const S = SHOTS as Shot[];
const tc = (t: number) => {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
};
/** Audio range label for shots a..b (from production/shot_times.json — audio is the timing authority). */
export const range = (a: number, b = a) => {
  const sa = S.find((x) => x.shot === a);
  const sb = S.find((x) => x.shot === b);
  if (!sa || !sb || sa.start == null) return `SH${a}`;
  return `${a === b ? `SH${String(a).padStart(2, '0')}` : `SH${String(a).padStart(2, '0')}–${String(b).padStart(2, '0')}`} · ${tc(sa.start)} – ${tc(sb.end)}`;
};

type Meta = {
  size: string; // shot size + angle + lens
  place: string; // placement + gaze
  action: string; // pose / action
  props: string;
  layers: string; // FG / MG / BG
  camera: string;
  emotion: string;
  cue: string; // line / narration cue
  lips: string; // lip-sync statement
};
const FIELDS: [keyof Meta, string][] = [
  ['size', 'সাইজ/অ্যাঙ্গেল'],
  ['place', 'অবস্থান ও দৃষ্টি'],
  ['action', 'পোজ/অ্যাকশন'],
  ['props', 'প্রপস'],
  ['layers', 'FG/MG/BG'],
  ['camera', 'ক্যামেরা'],
  ['emotion', 'আবেগ/ফোকাস'],
  ['cue', 'লাইন কিউ'],
  ['lips', 'লিপ-সিঙ্ক'],
];

const Frame: React.FC<{x: number; code: string; title: string; shots: [number, number]; tod: string; glows?: Glow[]; meta: Meta; children: React.ReactNode}> = ({x, code, title, shots, tod, glows, meta, children}) => {
  const w = 900;
  return (
    <g>
      <rect x={x} y={104} width={w} height={40} fill="#8a2f2b" />
      <text x={x + 14} y={132} fontFamily={FONT_BN} fontSize={22} fontWeight={700} fill="#fff">
        {`${code} · ${title}`}
      </text>
      <text x={x + w - 14} y={132} fontFamily="monospace" fontSize={19} fontWeight={700} fill="#fbe7c8" textAnchor="end">
        {range(shots[0], shots[1])}
      </text>
      <Panel x={x} y={146} w={w} tod={tod} glows={glows} overlay={<SafeGuides />}>
        {children}
      </Panel>
      <rect x={x} y={670} width={w} height={372} fill="#fbf7ee" stroke="#cbbfa8" strokeWidth={2} rx={6} />
      {FIELDS.map(([k, label], i) => (
        <g key={k}>
          <text x={x + 14} y={702 + i * 39} fontFamily={FONT_BN} fontSize={17} fontWeight={700} fill="#8a2f2b">
            {label}
          </text>
          <text x={x + 168} y={702 + i * 39} fontFamily={FONT_BN} fontSize={17} fill={INK} {...(meta[k].length * 8.4 > 715 ? {textLength: 715, lengthAdjust: 'spacingAndGlyphs'} : {})}>
            {meta[k]}
          </text>
        </g>
      ))}
    </g>
  );
};

const KS: React.FC<{code: string; title: string; sub: string; children: React.ReactNode}> = ({code, title, sub, children}) => (
  <Sheet code={code} title={`${code} · ${title}`} subtitle={sub} pack={PACK}>
    {children}
  </Sheet>
);

// ---------------------------------------------------------------- helpers
const kidsNoTeacher = (empty: boolean, uid: string) => classSeated(empty, uid).slice(0, -1);
const standAt = (def: typeof MITHU, X: number, Z: number, o: Partial<React.ComponentProps<typeof Character>> = {}) => {
  const p = cproj(X, 0, Z);
  return {X, Z: Z + 0.35, node: <Character def={def} x={p.x} y={p.y} scale={charScaleAt(Z)} pose={POSES.stand} expr="neutral" {...o} />};
};
const benchKid = (x: number, turn: number, expr = 'neutral', pose: Pose = POSES.sitWrite) => (
  <Character def={KIDS[Math.abs(Math.round(x)) % 2]} outfit="school" x={x} y={1335} scale={CHAR_SCALE * 0.85} anchor="hip" pose={pose} turn={turn} expr={expr} shadow={false} />
);
const ROW_BACK = (expr = 'neutral', look = 0) => (
  <>
    {benchKid(330, 10 + look, expr)}
    {benchKid(530, -5 + look, expr)}
    {benchKid(970, 5 + look, expr)}
    {benchKid(1170, -10 + look, expr)}
    {benchKid(1550, 0 + look, expr)}
    {benchKid(1750, -15 + look, expr)}
  </>
);
const NarratorDesk: React.FC<{open?: boolean; text?: string}> = ({open = true, text}) => (
  <g>
    {open ? (
      <g transform={`translate(${BENCH.narratorX} ${BENCH.deskTop - 4}) scale(0.55)`}>
        <path d="M-70,0 L0,-6 L70,0 L66,10 L0,6 L-66,10Z" fill="#fbf6e8" stroke={INK} strokeWidth={2} />
        <line x1={0} y1={-6} x2={0} y2={6} stroke={INK} strokeWidth={1.5} />
        {text ? (
          <text x={-34} y={1} fontFamily={FONT_BN} fontSize={9} fill="#1f2a5a">
            {text}
          </text>
        ) : null}
      </g>
    ) : null}
    {/* narrator = faceless POV: only a sleeve + hand at the desk edge */}
    <path d={`M${BENCH.narratorX - 120},${BENCH.deskTop + 60} Q${BENCH.narratorX - 70},${BENCH.deskTop + 6} ${BENCH.narratorX - 30},${BENCH.deskTop + 2} L${BENCH.narratorX - 18},${BENCH.deskTop + 14} Q${BENCH.narratorX - 60},${BENCH.deskTop + 30} ${BENCH.narratorX - 90},${BENCH.deskTop + 80}Z`} fill="#e2e5e8" stroke={INK} strokeWidth={2} />
    <path d={`M${BENCH.narratorX - 34},${BENCH.deskTop + 4} l14,12`} stroke="#b9bec4" strokeWidth={4} />
    <ellipse cx={BENCH.narratorX - 24} cy={BENCH.deskTop + 6} rx={12} ry={8} fill="#a8714a" stroke={INK} strokeWidth={1.5} />
  </g>
);
const mithuSeated = (o: Partial<React.ComponentProps<typeof Character>> = {}) => (
  <Character def={MITHU} outfit="school" x={BENCH.mithuX} y={BENCH.seat} scale={CHAR_SCALE} anchor="hip" pose={POSES.sitWrite} turn={-12} expr="neutral" shadow={false} {...o} />
);
const mithuStanding = (o: Partial<React.ComponentProps<typeof Character>> = {}) => (
  <Character def={MITHU} outfit="school" x={BENCH.mithuX} y={BENCH.floor} scale={CHAR_SCALE} pose={POSES.headDown} turn={-15} expr="ashamed" {...o} />
);
const mathsBook = (
  <g>
    <path d={`M${BENCH.mithuX + 10},${BENCH.deskTop - 9} L${BENCH.mithuX + 70},${BENCH.deskTop - 9} L${BENCH.mithuX + 76},${BENCH.deskTop - 1} L${BENCH.mithuX + 4},${BENCH.deskTop - 1}Z`} fill="#2f6d9a" stroke={INK} strokeWidth={2} />
    <rect x={BENCH.mithuX + 4} y={BENCH.deskTop - 2} width={72} height={4} fill="#e9e1cf" stroke={INK} strokeWidth={1} />
  </g>
);
const lampGlow = (cam: Cam, s = 1): Glow[] => {
  const p = toScreen(cam, 1040, 1220);
  return [{x: p.x, y: p.y, r: 900 * p.s, strength: s}];
};
const reg = <Book kind="register" s={0.5} y={-10} />;
const pointBoard: Pose = {armR: {out: 50, fwd: 40, elbow: 20, hand: 'point', front: true}, armL: {out: 6, fwd: 10, elbow: 30, hand: 'hold', front: true}};
const palm: Pose = {armR: {out: 20, fwd: 45, elbow: 50, hand: 'open', front: true}, armL: {out: 8, fwd: 4, elbow: 10}};
const pour: Pose = {armR: {out: 14, fwd: 40, elbow: 50, hand: 'hold', front: true}, armL: {out: 10, fwd: 40, elbow: 70, hand: 'hold', front: true}, lean: 6};
const showPalm: Pose = {armR: {out: 28, fwd: 62, elbow: 35, hand: 'open', front: true}, armL: {out: 6, fwd: 10, elbow: 20}, headNod: 0.1};

// ================================================================= SHEETS
export const KS01: React.FC = () => (
  <KS code="KS01" title="ভুল ধারণার প্রতিষ্ঠা — স্কুলের সকাল" sub="SEQ 01 · audio-locked">
    <Frame
      x={40}
      code="K01"
      title="স্কুলের সকাল, মিঠু নেই"
      shots={[1, 1]}
      tod="morning"
      meta={{
        size: 'Wide 24mm · eye level · গেট FG-বামে, ভবন BG',
        place: 'ছাত্ররা গেট দিয়ে ঢুকে ডানে ভবনের দিকে; স্যার বারান্দায় register হাতে',
        action: 'ভিন্ন ভিন্ন walk cycle, কেউ ব্যাগ ঠিক করছে; স্যার খাতা দেখছেন',
        props: 'হাজিরা খাতা (স্যারের বাম হাতে) · জাতীয় পতাকা',
        layers: 'FG গাছ/ঘাস · MG গেট, মাঠ, ছাত্র · BG ভবন, আকাশ, গাছ',
        camera: 'ধীর বাম→ডান pan (০:০০–০:০৯) → SH02 হাজিরা খাতার insert-এ cut',
        emotion: 'স্বাভাবিক সকাল; মিঠুর অনুপস্থিতি চোখে পড়ে',
        cue: '“মিঠু প্রতিদিন স্কুলে দেরি করে আসতো…”',
        lips: 'নেই — narration (narrator অফ-স্ক্রিন)',
      }}
    >
      <SchoolExteriorSet
        uid="k1"
        tod="morning"
        frame={8}
        actors={
          <>
            {fig(SUMON, 900, SCHOOL.ground, {outfit: 'school', turn: 70, pose: POSES.walkA})}
            {fig(SUMON, 1260, SCHOOL.ground - 20, {outfit: 'school', turn: 80, pose: POSES.strap, expr: 'happy'})}
            {fig(SUMON, 1650, SCHOOL.ground - 50, {outfit: 'school', turn: 60, pose: POSES.walkB})}
            {fig(SUMON, 2250, 1560, {outfit: 'school', turn: 100, pose: POSES.walkA})}
            {fig(CLASS_SIR, 3350, 1500, {turn: -20, pose: POSES.holdFront, holdR: reg, expr: 'stern'})}
          </>
        }
      />
    </Frame>
    <Frame
      x={980}
      code="K02"
      title="হাজিরা খাতায় লাল “দেরি”"
      shots={[2, 3]}
      tod="neutral"
      meta={{
        size: 'Insert 85mm · top-down',
        place: 'মিঠুর সারি ফ্রেমের মাঝে; আগের ৫ দিন লাল “দেরি”',
        action: 'স্যারের হাত লাল কলমে নতুন “দেরি” লেখে (stroke reveal)',
        props: 'হাজিরা খাতা · লাল কলম (শেষে এই খাতায় কালো “উপস্থিত”)',
        layers: 'FG হাত+কলম · MG খাতার পাতা · BG টেবিলের কাঠ',
        camera: 'ধীর push-in মিঠুর সারিতে (লাল কালি = প্রথম strong accent)',
        emotion: 'বিচার — “অলস” ধারণা দৃশ্যমান',
        cue: '“…মিঠুর নামের পাশে প্রায় প্রতিদিন লাল কালি দিয়া লেখা থাকতো, দেরি।”',
        lips: 'নেই',
      }}
    >
      <RegisterInsert ink="late" progress={0.6} />
    </Frame>
  </KS>
);

export const KS02: React.FC = () => (
  <KS code="KS02" title="“আবার দেরি?” — নীরব মিঠু" sub="SEQ 01 · প্রথম দ্বন্দ্ব">
    <Frame
      x={40}
      code="K03"
      title="দরজায় দেরিতে মিঠু"
      shots={[4, 4]}
      tod="morning"
      meta={{
        size: 'Medium-wide 35mm · ক্লাসের পেছন থেকে, বোর্ড+দরজা ফ্রেমে',
        place: 'মিঠু ডান দরজায়, চোখ নিচে; স্যার বোর্ডের পাশে, দৃষ্টি দরজার দিকে',
        action: 'স্যার হাত তুলে প্রশ্ন; ছাত্ররা মাথা ঘুরিয়ে দেখে',
        props: 'ব্যাগ (মিঠুর কাঁধে) · টেবিলে হাজিরা খাতা · ঘড়ি',
        layers: 'FG পেছনের বেঞ্চ · MG সারি · BG বোর্ড, ঘড়ি, জানালা',
        camera: 'locked; D01-এর সাথে খুব ধীর push',
        emotion: 'অপমান; স্যারের বিরক্তি',
        cue: 'স্যার: “আবার দেরি? বাড়িতে ঘড়ি নাই?” (D01 · ২২.৯ সে.)',
        lips: 'স্যার (D01) — ছোট ফ্রেমেও মুখ visible',
      }}
    >
      <ClassroomSet
        uid="k3"
        cam={{x: 1130, y: 500, zoom: 2.1}}
        tod="morning"
        frame={10}
        seated={[
          ...kidsNoTeacher(true, 'k3'),
          standAt(CLASS_SIR, 0.6, 8.5, {turn: 60, pose: palm, expr: 'angry', mouth: 'OPEN_A_AA'}),
          standAt(MITHU, 3.25, 8.1, {outfit: 'school', turn: -70, pose: POSES.headDown, expr: 'ashamed'}),
        ]}
      />
    </Frame>
    <Frame
      x={980}
      code="K04"
      title="নীরবতা ও চায়ের দাগ"
      shots={[5, 5]}
      tod="morning"
      meta={{
        size: 'MCU 70mm · reverse (বোর্ডের দিক থেকে), eye level',
        place: 'মিঠু ডান-তৃতীয়াংশে, চোখ ডেস্কে; স্যার অফ-স্ক্রিন বামে (eyeline বামে)',
        action: 'মিঠু মাথা নিচু, কিছু বলে না; পেছনের সারি তাকিয়ে থাকে',
        props: 'নীল কলম বুকপকেটে · হলুদ চায়ের দাগ পকেটের পাশে',
        layers: 'FG narrator-এর হাত · MG মিঠু+ডেস্ক · BG পেছনের সারি, জানালা',
        camera: 'locked → ধীর tilt দাগের দিকে (insert prelap)',
        emotion: 'লজ্জা, কিন্তু চোখে ক্লান্তি — দর্শক প্রশ্ন করুক',
        cue: 'narration চলতে থাকে — মিঠুর কোনো সংলাপ নেই (SH05 পুরো অংশ)',
        lips: 'নেই (মিঠু চুপ)',
      }}
    >
      <ClassroomBenchSet
        uid="k4"
        cam={{x: 1110, y: 1250, zoom: 3.1}}
        tod="morning"
        rowBack={ROW_BACK('happy', 15)}
        actorsBack={mithuStanding()}
        deskItems={<NarratorDesk />}
      />
    </Frame>
  </KS>
);

export const KS03: React.FC = () => (
  <KS code="KS03" title="মেধা — ২৫০ × ৫" sub="SEQ 02 · ভুল ধারণায় প্রথম ফাটল">
    <Frame
      x={40}
      code="K05"
      title="বোর্ডের অংক"
      shots={[8, 8]}
      tod="morning"
      meta={{
        size: 'Wide 28mm · পেছন থেকে · বোর্ড ফ্রেমের মাঝে',
        place: 'স্যার বোর্ডের ডানে, আঙুল অংকে; ছাত্ররা বোর্ডমুখী',
        action: 'স্যার অংক বলেন; চক দিয়ে ২৫০ × ৫ লেখা',
        props: 'বোর্ডে “২৫০ × ৫ = ?”, “২০০০ − ? = ?” (শুধু গল্পের সংখ্যা)',
        layers: 'FG পেছনের ডেস্ক · MG সারি · BG বোর্ড, ঘড়ি',
        camera: 'ধীর push-in বোর্ডে',
        emotion: 'ক্লাসের সাধারণ চ্যালেঞ্জ',
        cue: 'স্যার: “একটা জিনিসের দাম দুইশ পঞ্চাশ টাকা…” (D02 · ৫১.৩ সে.)',
        lips: 'স্যার (D02)',
      }}
    >
      <ClassroomSet uid="k5" tod="morning" frame={12} boardText={<BoardSum />} seated={[...kidsNoTeacher(false, 'k5'), standAt(CLASS_SIR, 1.25, 8.6, {turn: -110, pose: pointBoard, expr: 'neutral', mouth: 'MID_E'})]} />
    </Frame>
    <Frame
      x={980}
      code="K06"
      title="খাতা না খুলেই উত্তর"
      shots={[9, 10]}
      tod="morning"
      meta={{
        size: 'Medium 50mm · reverse · মিঠুর বেঞ্চ',
        place: 'মিঠু ডান-মাঝে, দৃষ্টি স্ক্রিন-বামে (স্যার); narrator-এর হাত বামে',
        action: 'বন্ধ গণিত খাতা; মিঠু মাথা তুলে শান্তভাবে উত্তর দেয়',
        props: 'গণিত খাতা (নীল, বন্ধ) · narrator-এর খোলা খাতা',
        layers: 'FG narrator-এর হাত · MG মিঠু+ডেস্ক · BG বিস্মিত পেছনের সারি',
        camera: 'locked; “দোকানে হিসাব করি” লাইনে ধীর push',
        emotion: 'বিস্ময় → কৌতূহল',
        cue: 'মিঠু: “সাতশ পঞ্চাশ টাকা।” · “দোকানে হিসাব করি স্যার।”',
        lips: 'মিঠু (D03, D05); স্যার অফ-স্ক্রিন D04 → reverse cut',
      }}
    >
      <ClassroomBenchSet uid="k6" cam={BENCH.medium} tod="morning" rowBack={ROW_BACK('surprised', 25)} actorsBack={mithuSeated({pose: SEAT_POSE, expr: 'determined', mouth: 'OPEN_A_AA', turn: -20})} deskItems={<>{mathsBook}<NarratorDesk text="২৫০ × ৫" /></>} />
    </Frame>
  </KS>
);

export const KS04: React.FC = () => (
  <KS code="KS04" title="বাসস্ট্যান্ডের চায়ের দোকান" sub="SEQ 03 · পরিবার ও ঋণ">
    <Frame
      x={40}
      code="K07"
      title="দোকানের প্রতিষ্ঠা"
      shots={[12, 13]}
      tod="day"
      meta={{
        size: 'Wide 24mm · eye level · বাসস্ট্যান্ড FG-ডানে',
        place: 'দোকান MG-বামে; রেহানা ও মিঠু কাউন্টারের ভেতরে, খদ্দের বেঞ্চে',
        action: 'বাস ডান→বাম পার হয়; মিঠু কেটলি হাতে',
        props: '৩টি কেটলি · কাচের বয়াম · বেঞ্চ · “চা” সাইন',
        layers: 'FG ছাউনি · MG দোকান, রাস্তা, বাস · BG শহর, খুঁটি',
        camera: 'বাসের পর ধীর push-in দোকানে (SH13 inserts-এ cut)',
        emotion: 'কাজের জগৎ, বাস্তব ও উষ্ণ',
        cue: '“…রেহানা খালা বাসস্ট্যান্ডের পাশে একটা ছোট্ট চায়ের দোকান চালান।”',
        lips: 'নেই',
      }}
    >
      <TeaStallSet uid="k7" cam={{x: 1300, y: 1200, zoom: 0.72}} tod="day" frame={40} bus={{x: 2500, scheme: 0, speed: 30}} actorsBack={<>{fig(REHANA, 870, STALL.platform, {turn: 15, pose: POSES.holdFront})}{fig(MITHU, 1110, STALL.platform, {outfit: 'shop', turn: -30, pose: POSES.carryKettle, expr: 'determined', holdR: <Kettle s={0.55} y={-6} />})}</>} actors={<>{fig(CUSTOMER_A, 760, STALL.benchSeat + 12, {anchor: 'hip', pose: POSES.sit, turn: 70, shadow: false})}</>} />
    </Frame>
    <Frame
      x={980}
      code="K08"
      title="দুই মায়ের কথোপকথন"
      shots={[15, 15]}
      tod="day"
      meta={{
        size: 'Medium two-shot 40mm · কাউন্টার লেভেল',
        place: 'রেহানা কাউন্টারের ভেতরে বামে; narrator-এর মা ফুটপাতে ডানে; চোখাচোখি',
        action: 'রেহানা কাপ মুছতে মুছতে কথা; narrator-এর মা নরম অনুরোধ',
        props: 'কাপ, কেটলি, বয়াম (একই জায়গায়)',
        layers: 'FG কাউন্টার কিনারা · MG দুই মা · BG তাক, ইটের দেয়াল',
        camera: 'locked; কথার পালায় সামান্য reframe',
        emotion: 'অসহায়তা বনাম সহানুভূতি',
        cue: 'রেহানা: “পোলাডারে পড়াইতে চাই…” · মা: “পোলারে পড়তে দেন…”',
        lips: 'রেহানা (D06, D08) · narrator-এর মা (D07)',
      }}
    >
      <TeaStallSet uid="k8" cam={{x: 1060, y: 1260, zoom: 1.6}} tod="day" frame={40} actorsBack={fig(REHANA, 900, STALL.platform, {turn: 35, pose: POSES.holdFront, expr: 'worried', mouth: 'MID_E'})} actors={fig(NARRATOR_MOTHER, 1300, STALL.ground, {turn: -45, expr: 'gentle', pose: POSES.standRelaxed})} />
    </Frame>
  </KS>
);

export const KS05: React.FC = () => (
  <KS code="KS05" title="ভোর চারটার কাজ" sub="SEQ 04 · deep blue + amber">
    <Frame
      x={40}
      code="K09"
      title="ভোর ৪টার আগে ঘুম ভাঙা"
      shots={[16, 16]}
      tod="dawn4"
      glows={[{x: 980, y: 930, r: 760, strength: 1}]}
      meta={{
        size: 'Medium-wide 35mm · ঘরের ভেতর, নিচু অ্যাঙ্গেল',
        place: 'মিঠু মাদুরের পাশে বামে; রেহানা ট্রাঙ্কের কাছে হারিকেন জ্বালান',
        action: 'মিঠু চোখ ডলে শার্টের বোতাম লাগায়; মা আলো বাড়ান',
        props: 'হারিকেন · মাদুর · স্কুল ব্যাগ · দড়িতে স্কুল ড্রেস',
        layers: 'FG চৌকির কিনারা · MG মিঠু, মা · BG টিনের দেয়াল, নীল জানালা',
        camera: 'locked → মিঠুর দিকে ধীর push',
        emotion: 'ক্লান্তি, কিন্তু অভ্যাসের দৃঢ়তা',
        cue: '“মিঠু প্রতিদিন ভোর চারটায় ঘুম থেকে উঠতো।” (১১৩.৩ সে.)',
        lips: 'নেই',
      }}
    >
      <HomeSet uid="k9" cam={{x: 1100, y: 1150, zoom: 1.1}} tod="dawn4" window="dark" actorsBack={fig(MITHU, 700, HOME.floor + 6, {outfit: 'shop', turn: 25, pose: POSES.holdFront, expr: 'tired', blink: 0.5})} actors={fig(REHANA, 1320, HOME.floor, {turn: -50, expr: 'tired', pose: POSES.holdFront})} />
    </Frame>
    <Frame
      x={980}
      code="K10"
      title="চুলায় আগুন, দোকান খোলা"
      shots={[18, 20]}
      tod="dawn4"
      glows={stallGlows(STALL.medium, 'dawn4')}
      meta={{
        size: 'Medium 40mm · কাউন্টারের সামনে থেকে',
        place: 'মিঠু চুলার পাশে ডানে কেটলি হাতে; রেহানা বয়ামের কাছে বামে',
        action: 'আগুন ধরানো → দুধ ফুটানো → বিস্কুট সাজানো (montage match-cut)',
        props: '৩ কেটলি (মাঝেরটি চুলায়, ধোঁয়া) · বয়াম · কাপ',
        layers: 'FG বেঞ্চ · MG কাউন্টার+দুজন · BG ঘুমন্ত শহর',
        camera: 'ছোট lateral track; প্রতিটি কাজ insert-এ cut',
        emotion: 'শ্রম — উষ্ণ, চকচকে নয়',
        cue: '“চুলায় আগুন ধরাইতো।” (SH18) → দুধ, চা-পাতা, বিস্কুট (SH19–20)',
        lips: 'নেই',
      }}
    >
      <TeaStallSet uid="k10" cam={STALL.medium} tod="dawn4" frame={22} actorsBack={<>{fig(REHANA, 820, STALL.platform, {turn: 20, pose: POSES.holdFront, expr: 'tired'})}{fig(MITHU, 1240, STALL.platform, {outfit: 'shop', turn: -40, pose: POSES.carryKettle, expr: 'determined', holdR: <Kettle s={0.55} y={-6} steam={0.6} />})}</>} />
    </Frame>
  </KS>
);

export const KS06: React.FC = () => (
  <KS code="KS06" title="খদ্দের, হিসাব, তারপর স্কুল" sub="SEQ 04 · ৮:৩০">
    <Frame
      x={40}
      code="K11"
      title="“এক কাপ লাল চা দে”"
      shots={[21, 23]}
      tod="day"
      meta={{
        size: 'Medium 40mm · কাউন্টার লেভেল',
        place: 'ড্রাইভার বেঞ্চে বামে, হেলপার ডানে দাঁড়িয়ে; মিঠু মাঝখানে কাউন্টারের ভেতরে',
        action: 'মিঠু কেটলি থেকে কাপে ঢালে (ডান হাত, একই screen direction)',
        props: 'কাপ · কেটলি · বয়াম · বাকির খাতা তাকে',
        layers: 'FG বেঞ্চ, খদ্দের · MG মিঠু, রেহানা · BG তাক',
        camera: 'locked; অর্ডারে ছোট pan',
        emotion: 'দক্ষতা — চিনি ঠিকঠাক মনে রাখে',
        cue: 'ড্রাইভার: “এই মিঠু, এক কাপ লাল চা দে।” · হেলপার: “আর আমারটা চিনি ছাড়া।”',
        lips: 'Customer A (D09), Customer B (D10)',
      }}
    >
      <TeaStallSet uid="k11" cam={{x: 1180, y: 1230, zoom: 1.3}} tod="day" frame={50} actorsBack={<>{fig(REHANA, 820, STALL.platform, {turn: 20, pose: POSES.holdFront})}{fig(MITHU, 1080, STALL.platform, {outfit: 'shop', turn: -20, pose: pour, expr: 'happy', holdR: <Kettle s={0.55} y={-6} />})}</>} actors={<>{fig(CUSTOMER_A, 780, STALL.benchSeat + 12, {anchor: 'hip', pose: POSES.sit, turn: 60, shadow: false, mouth: 'OPEN_A_AA', expr: 'happy'})}{fig(CUSTOMER_B, 1640, STALL.ground, {turn: -60, pose: POSES.standRelaxed, mouth: 'WIDE_I_EE'})}</>} />
    </Frame>
    <Frame
      x={980}
      code="K12"
      title="সাড়ে আটটায় স্কুলের পথে"
      shots={[24, 24]}
      tod="day"
      meta={{
        size: 'Wide 28mm · দোকান + ফুটপাত',
        place: 'মিঠু স্কুল ড্রেসে ফুটপাতে স্ক্রিন-বামে (স্কুলের দিক); মা কাউন্টারের ভেতরে',
        action: 'ব্যাগ কাঁধে নিয়ে বামে দৌড় (“তারপর দৌড়”); মা হাত নাড়েন',
        props: 'ব্যাগ · নীল কলম পকেটে · ফিতা খোলা জুতা',
        layers: 'FG ছাউনি · MG দোকান, মিঠু · BG শহর',
        camera: 'মিঠুকে অনুসরণ করে বামে truck',
        emotion: 'দেরির আসল কারণ পরিষ্কার',
        cue: '“সকাল সাড়ে আটটার দিকে দোকান গুছাইয়া বইয়ের ব্যাগটা কাঁধে নিত। তারপর দৌড়।”',
        lips: 'নেই',
      }}
    >
      <TeaStallSet uid="k12" cam={{x: 820, y: 1230, zoom: 0.85}} tod="day" frame={60} actorsBack={fig(REHANA, 950, STALL.platform, {turn: -20, pose: POSES.wave, expr: 'gentle'})} actors={fig(MITHU, 380, STALL.ground + 10, {outfit: 'school', turn: -75, pose: POSES.runA, expr: 'determined'})} />
    </Frame>
  </KS>
);

export const KS07: React.FC = () => (
  <KS code="KS07" title="“আমার জীবনের লক্ষ্য”" sub="SEQ 05 · ছোট স্বপ্ন">
    <Frame
      x={40}
      code="K13"
      title="কলম থেমে যায়"
      shots={[28, 30]}
      tod="morning"
      meta={{
        size: 'Medium 50mm · reverse · মিঠুর বেঞ্চ',
        place: 'মিঠু ডান-মাঝে, দৃষ্টি খাতায়; narrator-এর খাতা ও হাত বামে',
        action: 'অন্যরা লিখছে; মিঠুর কলম থেমে থাকে, তারপর ধীরে লেখে',
        props: 'রচনা খাতা · নীল কলম · narrator-এর খাতায় “ইঞ্জিনিয়ার”',
        layers: 'FG narrator-এর হাত · MG মিঠু · BG লেখায় ব্যস্ত সারি',
        camera: 'locked → ধীর push মিঠুর মুখে',
        emotion: 'দ্বিধা, ভেতরের ভার',
        cue: 'POV: “কি রে? লিখতেছিস না কেন?” · মিঠু: “লিখতেছি।”',
        lips: 'মিঠু (D16); narrator POV অফ-স্ক্রিন — লিপ নেই',
      }}
    >
      <ClassroomBenchSet uid="k13" cam={BENCH.medium} tod="morning" rowBack={ROW_BACK('neutral', 0)} actorsBack={mithuSeated({expr: 'sad', turn: -5})} deskItems={<NarratorDesk text="ইঞ্জিনিয়ার" />} />
    </Frame>
    <Frame
      x={980}
      code="K14"
      title="রচনার লাইন"
      shots={[31, 31]}
      tod="neutral"
      meta={{
        size: 'Insert 85mm · top-down',
        place: 'খাতা সামান্য কাত; মিঠুর ডান হাত কলমসহ ডানে',
        action: 'লাইনগুলো লেখা হয় (WRITTEN_TEXT, audio অনুযায়ী reveal)',
        props: 'রচনা খাতা: “আমার জীবনের লক্ষ্য” + মিঠুর ৩ লাইন',
        layers: 'FG হাত · MG পাতা · BG ডেস্ক',
        camera: 'ধীর push “ভোর চারটায়” শব্দে',
        emotion: 'স্বপ্ন — মায়ের জন্য দোকান',
        cue: '“আমি বড় হইয়া একটা দোকান করমু…” (২০৫.৭–২১২.৬)',
        lips: 'নেই — লেখা (W02)',
      }}
    >
      <EssayInsert reveal={1} stopped />
    </Frame>
  </KS>
);

export const KS08: React.FC = () => (
  <KS code="KS08" title="ভুল বিচার — “মনোযোগ নাই”" sub="SEQ 06 · ফল ও অভিযোগ">
    <Frame
      x={40}
      code="K15"
      title="স্যারের অভিযোগ"
      shots={[35, 37]}
      tod="morning"
      meta={{
        size: 'Medium-wide 35mm · reverse · সামান্য উঁচু অ্যাঙ্গেল',
        place: 'স্যার aisle-এ বামে, দৃষ্টি ডানে মিঠুর দিকে; মিঠু দাঁড়িয়ে চোখ নিচে',
        action: 'স্যার খাতা হাতে ইঙ্গিত; মিঠু উত্তর দিতে গিয়ে থামে',
        props: 'ফলের খাতা (স্যারের হাতে) · গণিত খাতা ডেস্কে',
        layers: 'FG ডেস্ক কিনারা · MG স্যার+মিঠু · BG পেছনের সারি',
        camera: 'locked; D19-এ মিঠুর দিকে ছোট push',
        emotion: 'অন্যায় চাপ; মিঠুর নিঃশব্দ সততা',
        cue: 'স্যার: “মাথা আছে, কিন্তু মনোযোগ নাই…” · মিঠু: “মা তো সকালে আসতে পারবো না স্যার…”',
        lips: 'স্যার (D17, D18, D20) · মিঠু (D19)',
      }}
    >
      <ClassroomBenchSet uid="k15" cam={{x: 980, y: 1250, zoom: 1.9}} tod="morning" rowBack={ROW_BACK('worried', 20)} actorsBack={<>{fig(CLASS_SIR, 700, BENCH.floor - 4, {turn: 55, pose: palm, expr: 'stern', mouth: 'OPEN_A_AA', holdL: reg})}{mithuStanding({turn: -35, expr: 'sad'})}</>} deskItems={mathsBook} />
    </Frame>
    <Frame
      x={980}
      code="K16"
      title="স্কুল থেকে বাজারে, ট্রে হাতে"
      shots={[38, 39]}
      tod="afternoon"
      meta={{
        size: 'Wide 28mm · বাজারের লেন',
        place: 'মিঠু বাম→ডান হাঁটে (বাজার = স্ক্রিন-ডান); হাসেম দোকানে, রিকশা',
        action: 'স্কুল ড্রেসেই চায়ের ট্রে নিয়ে দোকানে দোকানে',
        props: 'চায়ের ট্রে (৪ কাপ) · বস্তা, দাঁড়িপাল্লা',
        layers: 'FG রাস্তা · MG দোকান, মিঠু · BG গাছ, আকাশ',
        camera: 'মিঠুর সাথে ডানে truck',
        emotion: '“আরেকটা স্কুল” — জীবনের হিসাব',
        cue: '“একা একা হাঁটতে হাঁটতে বাজারের দিকে চইলা গেল।” → SH39 “…বইয়ের বদলে কেটলি।”',
        lips: 'নেই',
      }}
    >
      <BazaarSet uid="k16" cam={{x: 1300, y: 1320, zoom: 1.25}} tod="afternoon" frame={30} actorsBack={fig(HASHEM, 1500, BAZAAR.shopFloor, {turn: 25, pose: POSES.standRelaxed})} actors={fig(MITHU, 1050, BAZAAR.road + 60, {outfit: 'school', turn: 75, pose: POSES.carryKettle, holdR: <TeaTray s={0.9} y={20} />, expr: 'tired'})} />
    </Frame>
  </KS>
);

export const KS09: React.FC = () => (
  <KS code="KS09" title="বৃষ্টি, খালি বেঞ্চ, ফোসকা" sub="SEQ 07 · slate blue/grey">
    <Frame
      x={40}
      code="K17"
      title="খালি বেঞ্চ — ১০টা, ১১টা"
      shots={[40, 42]}
      tod="rain"
      meta={{
        size: 'Medium 50mm · reverse · locked',
        place: 'মিঠুর জায়গা খালি (ডান-মাঝে); narrator-এর হাত বামে; জানালায় বৃষ্টি',
        action: 'স্থির ফ্রেমে শুধু বৃষ্টি ও পেছনের ছাত্রদের নড়াচড়া; সময় গড়ায়',
        props: 'খালি বেঞ্চ · narrator-এর খাতা · জানালার গ্রিল',
        layers: 'FG ডেস্ক · MG খালি জায়গা · BG বৃষ্টি-জানালা, সারি',
        camera: 'locked wide → খুব ধীর push খালি জায়গায়',
        emotion: 'অনুপস্থিতির শূন্যতা',
        cue: '“ক্লাস শুরু হইয়া গেল।” · স্যার (অফ): “মিঠু মনে হয় পড়াশোনা ছেড়েই দিছে।” (D21)',
        lips: 'নেই (D21-এ স্যার অফ-স্ক্রিন)',
      }}
    >
      <ClassroomBenchSet uid="k17" cam={{x: 1180, y: 1250, zoom: 1.9}} tod="rain" frame={30} rowBack={ROW_BACK('neutral', 0)} deskItems={<NarratorDesk />} />
    </Frame>
    <Frame
      x={980}
      code="K18"
      title="ডান হাতের দুই আঙুলে ফোসকা"
      shots={[46, 47]}
      tod="rain"
      meta={{
        size: 'MCU 70mm · narrator POV, সামান্য নিচ থেকে',
        place: 'মিঠু ফ্রেমের মাঝে, দোকানের ভেতর; ডান হাত সামনে খোলা',
        action: 'হাত দেখায়, তারপর গুটিয়ে নেয়; চোখ এড়ায়',
        props: 'ফোসকা — ডান তর্জনী ও মধ্যমা (continuity lock)',
        layers: 'FG হাত · MG মিঠু · BG ভেজা দোকান, বৃষ্টি',
        camera: 'হাতে ধীর push (evidence beat)',
        emotion: 'কষ্ট লুকানো; narrator-এর উপলব্ধি শুরু',
        cue: 'POV: “ডাক্তার দেখাইছোস?” · মিঠু: “ওষুধ কিনছি। এখন ঠিক আছে।”',
        lips: 'মিঠু (D25)',
      }}
    >
      <TeaStallSet uid="k18" cam={{x: 1130, y: 1170, zoom: 2.5}} tod="rain" frame={30} rain actorsBack={fig(MITHU, 1130, STALL.platform, {outfit: 'shop', turn: -5, pose: showPalm, expr: 'tired', blisters: true, mouth: 'MID_E'})} />
    </Frame>
  </KS>
);

export const KS10: React.FC = () => (
  <KS code="KS10" title="খাতার সত্য" sub="SEQ 07 · evidence">
    <Frame
      x={40}
      code="K19"
      title="সব অংক করা খাতা"
      shots={[48, 49]}
      tod="rain"
      meta={{
        size: 'Medium 40mm · narrator POV · কাউন্টারের সামনে',
        place: 'মিঠু কাউন্টারের ভেতরে ডানে, খাতা ক্যামেরার দিকে; রেহানা পেছনে (অসুস্থ)',
        action: 'মিঠু দুই হাতে গণিত খাতা এগিয়ে দেয়',
        props: 'গণিত খাতা (নীল) — বাকির খাতা থেকে আলাদা · ৩ কেটলি',
        layers: 'FG কাউন্টার · MG মিঠু · BG রেহানা, তাক',
        camera: 'locked → খাতায় ছোট push',
        emotion: 'নীরব প্রমাণ — সে পড়া ছাড়েনি',
        cue: 'মিঠু: “স্যার যেই অংক দিছিলেন, বাসায় বইসা করছি…”',
        lips: 'মিঠু (D26)',
      }}
    >
      <TeaStallSet uid="k19" cam={{x: 1060, y: 1190, zoom: 2.0}} tod="rain" frame={44} rain actorsBack={<>{fig(REHANA, 830, STALL.platform, {turn: 15, pose: POSES.slump, expr: 'tired'})}{fig(MITHU, 1160, STALL.platform, {outfit: 'shop', turn: -10, pose: POSES.holdFront, expr: 'gentle', mouth: 'OPEN_A_AA', holdR: <Book kind="maths" s={0.5} y={-30} />, blisters: true})}</>} />
    </Frame>
    <Frame
      x={980}
      code="K20"
      title="হিসাবের শেষ পাতা"
      shots={[50, 51]}
      tod="neutral"
      meta={{
        size: 'Insert 85mm · top-down',
        place: 'পাতা ফ্রেম জুড়ে; ৪টি লাইন audio অনুযায়ী একে একে',
        action: 'লাইন reveal; শেষে “স্যান্ডেল” লাইনে highlight',
        props: 'মিঠুর ব্যক্তিগত হিসাবের খাতা: ৬,৫০০ · ১,৮০০ · ২২০ · ১৫০ (§৪.৩)',
        layers: 'FG কলম · MG পাতা · BG কাঠের টেবিল',
        camera: 'push-in “আম্মার জন্য নতুন স্যান্ডেল” লাইনে',
        emotion: 'শিশুর হাতে সংসারের পুরো হিসাব',
        cue: '“হাসপাতালের বাকি ছয় হাজার পাঁচশ টাকা…” (W03 ৩৮৫.৪ · W04 ৩৯৫.২ সে.)',
        lips: 'নেই — লেখা (W03, W04)',
      }}
    >
      <LedgerInsert reveal={4} highlight={3} />
    </Frame>
  </KS>
);

export const KS11: React.FC = () => (
  <KS code="KS11" title="অভিভাবক সভা → স্যার দোকানে" sub="SEQ 08–09">
    <Frame
      x={40}
      code="K21"
      title="“দুইটা হাত দিয়া তিনজনের কাজ”"
      shots={[56, 58]}
      tod="neutral"
      meta={{
        size: 'Wide 28mm · static · টেবিল একপাশে',
        place: 'শিক্ষকরা টেবিলের পেছনে বামে; রেহানা ডান-সামনে, শিক্ষকদের দিকে তাকিয়ে',
        action: 'রেহানা দুই হাত খুলে দেখান; শিক্ষকরা স্থির',
        props: 'সবুজ কাপড়ের টেবিল · পানির গ্লাস · খাতা',
        layers: 'FG অভিভাবকদের বেঞ্চ · MG রেহানা, টেবিল · BG নোটিশ বোর্ড, জানালা',
        camera: 'static — নীরবতাকে নড়াচড়ায় ঢাকা হবে না',
        emotion: 'সমস্যার নাম দেওয়া; ঘর নীরব',
        cue: 'রেহানা: “মিঠু না থাকলে আমারে একা দুইটা হাত দিয়া তিনজনের কাজ করতে হয়।”',
        lips: 'রেহানা (D29, D30, D32) · স্যার (D31); শ্রোতারা স্থির',
      }}
    >
      <MeetingRoomSet uid="k21" cam={{x: 1850, y: 1120, zoom: 0.92}} tod="neutral" frame={10} actorsBack={<>{fig(HEAD_SIR, 1180, MEETING.floor, {turn: 15, expr: 'worried'})}{fig(CLASS_SIR, 1500, MEETING.floor, {turn: 20, expr: 'stern'})}{fig(TEACHER2, 1800, MEETING.floor, {turn: 10})}</>} actors={<>{fig(REHANA, 2250, MEETING.floor + 120, {turn: -40, expr: 'sad', pose: POSES.palmsOpen, mouth: 'OPEN_A_AA'})}{fig(NARRATOR_MOTHER, 2560, MEETING.floor + 120, {turn: -40, expr: 'worried'})}</>} />
    </Frame>
    <Frame
      x={980}
      code="K22"
      title="“তুমি পড়তে চাও?”"
      shots={[61, 64]}
      tod="afternoon"
      meta={{
        size: 'Medium 40mm · দোকানের সামনে, কাউন্টার লেভেল',
        place: 'স্যার বেঞ্চে বামে কাপ হাতে, দৃষ্টি ডানে; মিঠু কাউন্টারের ভেতরে ডানে',
        action: 'স্যার চায়ে চুমুক → প্রশ্ন; মিঠু থেমে উত্তর',
        props: 'চায়ের কাপ (এক চামচ চিনি) · কেটলি · বয়াম',
        layers: 'FG বেঞ্চ · MG স্যার, মিঠু · BG রেহানা, তাক',
        camera: 'shot/reverse; D39-এ মিঠুর MCU push',
        emotion: 'শোনা — বিচার থেকে বোঝাপড়া',
        cue: 'স্যার: “তুমি পড়তে চাও?” · মিঠু: “চাই স্যার।”',
        lips: 'স্যার (D34, D36, D38) · মিঠু (D33, D35, D37, D39); D40 প্রতিশ্রুতি SH65-এ',
      }}
    >
      <TeaStallSet uid="k22" cam={{x: 980, y: 1250, zoom: 1.45}} tod="afternoon" frame={20} actorsBack={<>{fig(REHANA, 900, STALL.platform, {turn: 15, expr: 'worried'})}{fig(MITHU, 1160, STALL.platform, {outfit: 'school', turn: -35, pose: POSES.standRelaxed, expr: 'surprised', mouth: 'MID_E'})}</>} actors={fig(CLASS_SIR, 700, STALL.benchSeat + 12, {anchor: 'hip', pose: POSES.sit, turn: 60, shadow: false, expr: 'gentle', holdR: <TeaCup s={0.5} y={10} tea="milk" />, mouth: 'ROUND_O_U'})} />
    </Frame>
  </KS>
);

export const KS12: React.FC = () => (
  <KS code="KS12" title="দান নয়, কাজের ব্যবস্থা" sub="SEQ 10">
    <Frame
      x={40}
      code="K23"
      title="শুক্রবারের বৈঠক — নাঈম"
      shots={[67, 69]}
      tod="neutral"
      meta={{
        size: 'Wide 28mm · ধীর অর্ধবৃত্ত pan',
        place: 'হাসেম বামে খোলা হাতে; নাঈম পাশে; স্যার মাঝে; রেহানা ডানে',
        action: 'হাসেম দোকানের কাজ বোঝান; নাঈম সম্মতিতে মাথা নাড়ে',
        props: 'অসমান বেঞ্চ ও চেয়ার · ছোট টেবিল · কাগজ',
        layers: 'FG বেঞ্চ · MG চারজন · BG নোটিশ বোর্ড, জানালা',
        camera: 'semi-circular pan, শেষে হাসেম ও নাঈম',
        emotion: 'বাস্তব সমাধান — মর্যাদা রক্ষা',
        cue: '“হাসেম চাচার মুদি দোকানের পাশে নাঈম নামে এক যুবক…”',
        lips: 'নেই (narration)',
      }}
    >
      <MeetingRoomSet uid="k23" layout="common" cam={{x: 1525, y: 1170, zoom: 1.05}} tod="neutral" frame={10} actors={<>{fig(HASHEM, 900, MEETING.floor, {turn: 40, pose: palm, expr: 'gentle'})}{fig(NAIM, 1250, MEETING.floor, {turn: 25, pose: POSES.holdFront, expr: 'happy'})}{fig(CLASS_SIR, 1700, MEETING.floor, {turn: -10})}{fig(REHANA, 2150, MEETING.floor, {turn: -40, expr: 'worried'})}</>} />
    </Frame>
    <Frame
      x={980}
      code="K24"
      title="“তুই এখন স্কুলে যাইবি?”"
      shots={[72, 74]}
      tod="neutral"
      meta={{
        size: 'Medium two-shot 50mm · eye level',
        place: 'রেহানা বামে, দৃষ্টি নিচে মিঠুর দিকে; মিঠু ডানে, মায়ের দিকে মুখ তুলে',
        action: 'মা ধীরে হাত ঢিলে করেন; মিঠু দৃঢ় উত্তর',
        props: 'গণিত খাতা মিঠুর হাতে',
        layers: 'FG বেঞ্চ (soft) · MG মা-ছেলে · BG হাসেম/নাঈম soft',
        camera: 'locked → D45-এ ধীর push',
        emotion: 'দ্বিধা ভেঙে আশা',
        cue: 'রেহানা: “তুই এখন স্কুলে যাইবি?” · মিঠু: “আম্মা, এবার আর অংকের খাতা বাদ যাইবো না।”',
        lips: 'রেহানা (D41, D43, D44) · হাসেম (D42) · মিঠু (D45)',
      }}
    >
      <MeetingRoomSet uid="k24" layout="common" cam={{x: 1650, y: 1250, zoom: 1.7}} tod="neutral" frame={10} actorsBack={<>{fig(HASHEM, 1200, MEETING.floor - 30, {turn: 30, expr: 'gentle', scale: CHAR_SCALE * 0.95})}{fig(NAIM, 1380, MEETING.floor - 30, {turn: 20, scale: CHAR_SCALE * 0.95})}</>} actors={<>{fig(REHANA, 1560, MEETING.floor + 60, {turn: 50, expr: 'worried', mouth: 'OPEN_A_AA', pose: POSES.headDown})}{fig(MITHU, 1800, MEETING.floor + 60, {outfit: 'school', turn: -50, expr: 'determined', pose: POSES.holdFront, holdR: <Book kind="maths" s={0.45} y={-30} />})}</>} />
    </Frame>
  </KS>
);

export const KS13: React.FC = () => (
  <KS code="KS13" title="প্রথম ঘণ্টার আগে" sub="SEQ 11 · balanced green/cream/warm">
    <Frame
      x={40}
      code="K25"
      title="৮:৫৫ — গেট পুরো খোলেনি"
      shots={[75, 78]}
      tod="morning"
      meta={{
        size: 'Medium-wide 35mm · গেট FG',
        place: 'মিঠু গেটের ফাঁক দিয়ে ঢুকছে, দৃষ্টি সামনে ভবনের দিকে (ডানে)',
        action: 'পরিষ্কার সাদা শার্ট, জুতার ফিতা বাঁধা; হাতে কেটলি/ট্রে নেই',
        props: 'ব্যাগ · নীল কলম · ফিতা বাঁধা পুরোনো জুতা',
        layers: 'FG গেটের খুঁটি · MG মিঠু · BG ভবন, গাছ (FG ঝোপ এই শটে বাদ)',
        camera: 'জুতা insert → tilt up → মুখ; তারপর বারান্দায় pan',
        emotion: 'শান্ত আনন্দ, নতুন শুরু',
        cue: 'POV: “আজকে এত আগে?” · মিঠু: “আজকে ঘণ্টা বাজার আগেই আইছি।”',
        lips: 'মিঠু (D47); POV অফ-স্ক্রিন',
      }}
    >
      <SchoolExteriorSet uid="k25" hideFg cam={{x: 900, y: 1280, zoom: 1.2}} tod="morning" frame={10} actors={fig(MITHU, 980, SCHOOL.ground, {outfit: 'clean', turn: 50, pose: POSES.strap, expr: 'happy', lacesTied: true, mouth: 'OPEN_A_AA'})} />
    </Frame>
    <Frame
      x={980}
      code="K26"
      title="“উপস্থিত স্যার” — কালো কালি"
      shots={[79, 80]}
      tod="neutral"
      meta={{
        size: 'Insert 85mm · top-down (একই খাতা, একই সারি)',
        place: 'মিঠুর সারি মাঝে; আগের লাল “দেরি”-গুলো এখনও দেখা যায়',
        action: 'স্যারের হাত কালো কলমে “উপস্থিত” লেখে',
        props: 'হাজিরা খাতা · কালো কলম',
        layers: 'FG হাত · MG পাতা · BG টেবিল',
        camera: 'push-in (attendance entry beat)',
        emotion: 'স্বীকৃতি — K02-এর উত্তর',
        cue: 'স্যার: “মিঠু।” · মিঠু: “উপস্থিত স্যার।”',
        lips: 'আগের শটে স্যার (D48) ও মিঠু (D49); insert-এ নেই',
      }}
    >
      <RegisterInsert ink="present" progress={0.7} />
    </Frame>
  </KS>
);

export const KS14: React.FC = () => (
  <KS code="KS14" title="মায়ের গর্ব ও নতুন স্যান্ডেল" sub="SEQ 12">
    <Frame
      x={40}
      code="K27"
      title="ফলাফল দেখা"
      shots={[83, 84]}
      tod="day"
      meta={{
        size: 'Medium 40mm · ঘরের ভেতর, দিনের আলো',
        place: 'রেহানা মাঝে ফলের কাগজ হাতে; মিঠু ডানে, মৌ বামে চৌকির পাশে',
        action: 'মা কাগজ দেখে চোখ মোছেন; মিঠুর কাঁধে হাত',
        props: 'ফলের কাগজ · জানালায় দিনের আলো',
        layers: 'FG চৌকি · MG তিনজন · BG টিনের দেয়াল, জানালা',
        camera: 'locked → D52-এ মায়ের মুখে ধীর push',
        emotion: 'গর্ব ও শোক একসাথে',
        cue: 'রেহানা: “তোর আব্বা বেঁচে থাকলে অনেক খুশি হইতো রে।”',
        lips: 'রেহানা (D52)',
      }}
    >
      <HomeSet uid="k27" cam={{x: 1420, y: 1180, zoom: 1.35}} tod="day" window="day" lamp={false} actors={<>{fig(MOU, 1180, HOME.floor, {turn: 30, expr: 'happy'})}{fig(REHANA, 1430, HOME.floor, {turn: 10, expr: 'crying', pose: POSES.holdFront, mouth: 'MID_E', holdR: <rect x={-30} y={-60} width={60} height={80} fill="#fbf6ea" stroke={INK} strokeWidth={2} />})}{fig(MITHU, 1680, HOME.floor, {outfit: 'school', turn: -40, expr: 'proud'})}</>} />
    </Frame>
    <Frame
      x={980}
      code="K28"
      title="নতুন স্যান্ডেল"
      shots={[88, 89]}
      tod="day"
      meta={{
        size: 'Insert 70mm · নিচু অ্যাঙ্গেল, দোকানের মেঝে',
        place: 'রেহানার পা ফ্রেমের মাঝে; পুরোনো জোড়া পাশে রাখা',
        action: 'মা এক পা সামনে রাখেন — নতুন স্যান্ডেল',
        props: 'মায়ের স্যান্ডেল: পুরোনো → নতুন (continuity lock)',
        layers: 'FG পুরোনো জোড়া · MG পা · BG দোকানের মেঝে',
        camera: 'ধীর push (স্যান্ডেলের হিসাবের উত্তর)',
        emotion: 'ছোট জয়, বড় অর্থ',
        cue: 'POV: “এইবার কিনছিস?” · মিঠু: “হ। গত হাটবারে কিনছি।” → SH89 W05 অঙ্গীকার',
        lips: 'insert-এ নেই; D56 মিঠুর MCU-তে (SH88), W05 লেখা — লিপ নেই',
      }}
    >
      <FloorInsert wet={0.2}>
        <SandalPair x={470} y={900} s={3.2} rot={-8} />
        <Character def={REHANA} x={1150} y={1010} scale={7.5} turn={20} pose={POSES.stand} newSandals shadow={false} />
      </FloorInsert>
    </Frame>
  </KS>
);

export const KS15: React.FC = () => (
  <KS code="KS15" title="উত্তরাধিকার ও সমাপ্তি" sub="SEQ 13–14">
    <Frame
      x={40}
      code="K29"
      title="“আগে জিজ্ঞাসা করেন”"
      shots={[91, 95]}
      tod="morning"
      meta={{
        size: 'Medium 50mm · reverse (K04-এর মিরর: একই বেঞ্চ, এবার মাথা উঁচু)',
        place: 'মিঠু নিজের বেঞ্চে দাঁড়িয়ে, দৃষ্টি স্ক্রিন-বামে (স্যার ও দরজায় সুমন অফ-স্ক্রিন)',
        action: 'মিঠু দাঁড়িয়ে নরম কিন্তু দৃঢ় কথা; স্যার থেমে সুমনের দিকে ফেরেন',
        props: 'ব্যাগ (সুমন) · হাজিরা খাতা টেবিলে',
        layers: 'FG narrator-এর হাত · MG মিঠু+ডেস্ক · BG বিস্মিত পেছনের সারি, জানালা',
        camera: 'SH91 দরজার wide (K03 framing) → এই reverse; D58-এ ধীর push',
        emotion: 'সহমর্মিতার উত্তরাধিকার',
        cue: 'মিঠু: “স্যার, আগে জিজ্ঞাসা করেন, ওর সকালটা কেমন কাটে।”',
        lips: 'মিঠু (D58) · স্যার (D57, D59)',
      }}
    >
      <ClassroomBenchSet
        uid="k29"
        cam={{x: 1080, y: 1230, zoom: 2.2}}
        tod="morning"
        rowBack={ROW_BACK('surprised', 25)}
        actorsBack={mithuStanding({outfit: 'clean', pose: POSES.explain, turn: -40, expr: 'determined', mouth: 'OPEN_A_AA'})}
        deskItems={<>{mathsBook}<NarratorDesk /></>}
      />
    </Frame>
    <Frame
      x={980}
      code="K30"
      title="স্কুলের পরও দোকান, কিন্তু ভোরে নয়"
      shots={[99, 105]}
      tod="afternoon"
      meta={{
        size: 'Wide→medium 35mm · শেষে POV push',
        place: 'নাঈম চুলার পাশে; রেহানা (নতুন স্যান্ডেল) পাশে; মিঠু বেঞ্চে হিসাব লেখে',
        action: 'মিঠু লিখতে লিখতে মায়ের দিকে তাকিয়ে হাসে',
        props: '৩ কেটলি · বয়াম · বাকির খাতা তাকে (দেনা শেষ হয়নি) · হিসাবের খাতা',
        layers: 'FG ছাউনি · MG দোকান, তিনজন · BG শহর, বিকেলের আকাশ',
        camera: 'ধীর push → শেষ প্রশ্নে POV ক্যামেরা সামনে তাকায়',
        emotion: 'বাস্তব আশা — সব শেষ হয়নি, কিন্তু সকাল বদলেছে',
        cue: 'শেষ প্রশ্ন: “আপনার স্কুলে কি এমন কোনো মিঠু আছিল, যারে সবাই অলস ভাবতো?”',
        lips: 'নেই (narration)',
      }}
    >
      <TeaStallSet uid="k30" cam={{x: 1150, y: 1230, zoom: 1.15}} tod="afternoon" frame={70} actorsBack={<>{fig(REHANA, 860, STALL.platform, {turn: 25, expr: 'gentle', newSandals: true})}{fig(NAIM, 1260, STALL.platform, {turn: -25, pose: POSES.carryKettle, holdR: <Kettle s={0.55} y={-6} />})}</>} actors={fig(MITHU, 1000, STALL.benchSeat + 12, {outfit: 'school', anchor: 'hip', pose: POSES.sitWrite, turn: 35, shadow: false, expr: 'happy', holdL: <Book kind="personal" s={0.4} y={-10} />})} />
    </Frame>
  </KS>
);

export const KS_STILLS: {id: string; component: React.FC}[] = [
  {id: 'KS01-school-morning', component: KS01},
  {id: 'KS02-late-silence', component: KS02},
  {id: 'KS03-maths', component: KS03},
  {id: 'KS04-stall-family', component: KS04},
  {id: 'KS05-dawn-work', component: KS05},
  {id: 'KS06-customers-school', component: KS06},
  {id: 'KS07-essay', component: KS07},
  {id: 'KS08-judgement-bazaar', component: KS08},
  {id: 'KS09-rain-blisters', component: KS09},
  {id: 'KS10-ledger', component: KS10},
  {id: 'KS11-meeting-teacher', component: KS11},
  {id: 'KS12-work-arrangement', component: KS12},
  {id: 'KS13-return', component: KS13},
  {id: 'KS14-pride-sandals', component: KS14},
  {id: 'KS15-legacy-ending', component: KS15},
];
