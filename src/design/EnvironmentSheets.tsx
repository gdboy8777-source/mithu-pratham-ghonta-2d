import React from 'react';
import {Sheet, Label, Swatch} from './Sheet';
import {INK, FONT_BN} from './tokens';
import {TextureDefs, WoodPlanks, PlasterWall, BrickWall, CorrugatedTin, Floor, Tree, SignBoard, Sky, SKY} from '../env/textures';
import {Grade, toScreen} from '../env/Grade';
import {Cam, CHAR_SCALE} from '../env/Stage';
import {LocalBus, Rickshaw} from '../env/vehicles';
import {TeaStallSet, STALL} from '../env/sets/TeaStall';
import {ClassroomSet, CLASSROOM, cproj, charScaleAt, Seated} from '../env/sets/Classroom';
import {HomeSet, HOME, Mora, MORA_H} from '../env/sets/Home';
import {MeetingRoomSet, MEETING} from '../env/sets/MeetingRoom';
import {SchoolExteriorSet, SCHOOL} from '../env/sets/SchoolExterior';
import {BazaarSet, BAZAAR} from '../env/sets/Bazaar';
import {Character} from '../characters/Character';
import {POSES} from '../characters/pose';
import {MITHU, REHANA, MOU, CLASS_SIR, HEAD_SIR, TEACHER2, NAIM, HASHEM, CUSTOMER_A, CUSTOMER_B, NARRATOR_MOTHER, SUMON} from '../characters/cast';
import {CharacterDef} from '../characters/types';

const PACK = 'Environment design pack';
export const PH = (w: number) => (w * 9) / 16;

export type Glow = {x: number; y: number; r: number; color?: string; strength?: number};

/** A 16:9 frame of a set rendered at full 1920×1080 then scaled into a panel. */
export const Panel: React.FC<{x: number; y: number; w: number; label?: string; sub?: string; tod?: string; glows?: Glow[]; children: React.ReactNode; overlay?: React.ReactNode; grade?: boolean; labelInside?: boolean}> = ({x, y, w, label, sub, tod = 'day', glows, children, overlay, grade = true, labelInside = false}) => {
  const h = PH(w);
  return (
    <g>
      <svg x={x} y={y} width={w} height={h} viewBox="0 0 1920 1080" overflow="hidden">
        <TextureDefs />
        <rect width={1920} height={1080} fill="#cfd6d8" />
        {children}
        {grade ? <Grade tod={tod} glows={glows} /> : null}
        {overlay}
      </svg>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={3} />
      {label && labelInside ? (
        <g>
          <rect x={x + 3} y={y + 3} width={label.length * 11.5 + 24} height={36} fill="#2f2326" opacity={0.88} />
          <text x={x + 15} y={y + 29} fontFamily={FONT_BN} fontSize={20} fontWeight={700} fill="#f6efe2">
            {label}
          </text>
        </g>
      ) : null}
      {label && !labelInside ? (
        <text x={x} y={y + h + 28} fontFamily={FONT_BN} fontSize={22} fontWeight={700} fill={INK}>
          {label}
        </text>
      ) : null}
      {sub ? (
        <text x={x + w} y={y + h + 28} fontFamily={FONT_BN} fontSize={18} fill="#6a5a50" textAnchor="end">
          {sub}
        </text>
      ) : null}
    </g>
  );
};

export const Notes: React.FC<{x: number; y: number; lines: string[]; size?: number; title?: string; w?: number}> = ({x, y, lines, size = 20, title, w = 520}) => (
  <g>
    {title ? <Label x={x} y={y} text={title} size={size + 4} weight={700} anchor="start" /> : null}
    {lines.map((l, i) => (
      <g key={i}>
        <circle cx={x + 6} cy={y + (title ? 34 : 0) + i * (size * 1.55) - size * 0.32} r={3.5} fill="#8a2f2b" />
        <text x={x + 20} y={y + (title ? 34 : 0) + i * (size * 1.55)} fontFamily={FONT_BN} fontSize={size} fill={INK} style={{whiteSpace: 'pre'}}>
          {l}
        </text>
      </g>
    ))}
    <rect x={x - 14} y={y - (title ? 34 : size + 8)} width={w} height={(title ? 50 : 18) + lines.length * size * 1.55} fill="none" stroke="#cbbfa8" strokeWidth={2} rx={8} />
  </g>
);

export const fig = (def: CharacterDef, x: number, y: number, o: Partial<React.ComponentProps<typeof Character>> = {}) => <Character def={def} x={x} y={y} scale={CHAR_SCALE} pose={POSES.stand} expr="neutral" {...o} />;

/** Camera frame rectangle of `c` drawn over a panel rendered at `base` (both depth 1). */
export const CamFrame: React.FC<{base: Cam; c: Cam; label: string; color?: string; dash?: boolean}> = ({base, c, label, color = '#d23c2c', dash}) => {
  const p = toScreen(base, c.x, c.y);
  const w = (1920 / c.zoom) * base.zoom;
  const h = (1080 / c.zoom) * base.zoom;
  return (
    <g>
      <rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} fill="none" stroke={color} strokeWidth={8} strokeDasharray={dash ? '28 16' : undefined} />
      <rect x={p.x - w / 2} y={p.y - h / 2 - 54} width={label.length * 26 + 30} height={54} fill={color} />
      <text x={p.x - w / 2 + 14} y={p.y - h / 2 - 14} fontFamily={FONT_BN} fontSize={38} fontWeight={700} fill="#fff">
        {label}
      </text>
    </g>
  );
};
export const Arrow: React.FC<{pts: [number, number][]; color?: string; w?: number; dash?: boolean}> = ({pts, color = '#d23c2c', w = 8, dash}) => {
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const L = 34;
  return (
    <g>
      <path d={'M' + pts.map((p) => p.join(',')).join(' L')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash ? '22 14' : undefined} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${b[0]},${b[1]} L${b[0] - L * Math.cos(ang - 0.45)},${b[1] - L * Math.sin(ang - 0.45)} L${b[0] - L * Math.cos(ang + 0.45)},${b[1] - L * Math.sin(ang + 0.45)}Z`} fill={color} />
    </g>
  );
};
export const SafeGuides: React.FC = () => (
  <g fill="none" strokeWidth={4}>
    <rect x={96} y={54} width={1728} height={972} stroke="#2c7be5" strokeDasharray="20 12" />
    <rect x={192} y={108} width={1536} height={864} stroke="#2c9e5b" strokeDasharray="10 10" />
    <line x1={640} y1={0} x2={640} y2={1080} stroke="#ffffff" opacity={0.5} />
    <line x1={1280} y1={0} x2={1280} y2={1080} stroke="#ffffff" opacity={0.5} />
    <line x1={0} y1={360} x2={1920} y2={360} stroke="#ffffff" opacity={0.5} />
    <line x1={0} y1={720} x2={1920} y2={720} stroke="#ffffff" opacity={0.5} />
  </g>
);

// ---------------------------------------------------------------- stage dressing helpers
const stallActors = (cam: Cam, tod: string) => ({
  back: (
    <>
      {fig(REHANA, 870, STALL.platform, {turn: 15, pose: POSES.holdFront, expr: tod === 'dawn4' ? 'tired' : 'gentle'})}
      {fig(MITHU, 1110, STALL.platform, {outfit: 'shop', turn: -30, pose: POSES.carryKettle, expr: 'determined'})}
    </>
  ),
  front: (
    <>
      {fig(CUSTOMER_A, 760, STALL.benchSeat + 12, {anchor: 'hip', pose: POSES.sit, turn: 70, shadow: false})}
      {fig(CUSTOMER_B, 1840, STALL.ground, {turn: -60, pose: POSES.standRelaxed})}
    </>
  ),
});
export const stallGlows = (cam: Cam, tod: string): Glow[] => {
  if (tod !== 'dawn4' && tod !== 'dawn' && tod !== 'night') return [];
  const s = toScreen(cam, STALL.stoveX, STALL.counterTop - 40);
  const b = toScreen(cam, 1050, 992);
  return [
    {x: s.x, y: s.y, r: 520 * s.s, strength: tod === 'dawn' ? 0.6 : 1},
    {x: b.x, y: b.y, r: 420 * b.s, color: 'bulb', strength: tod === 'dawn' ? 0.3 : 0.7},
  ];
};
export const Stall: React.FC<{cam?: Cam; tod?: string; frame?: number; shutter?: number; bus?: boolean; people?: boolean; uid: string; only?: 'bg' | 'mg' | 'fg'}> = ({cam = STALL.base, tod = 'day', frame = 0, shutter = 0, bus, people = true, uid, only}) => {
  const a = stallActors(cam, tod);
  return <TeaStallSet uid={uid} cam={cam} tod={tod} frame={frame} shutter={shutter} only={only} actorsBack={people ? a.back : null} actors={people ? a.front : null} bus={bus ? {x: 3300, scheme: 0, speed: 30} : undefined} rain={tod === 'rain'} />;
};

export const SEAT_POSE = {...POSES.sit, armR: {out: 16, fwd: 18, elbow: 55, back: true}, armL: {out: 16, fwd: 18, elbow: 55, back: true}, lean: 8, headNod: 0.1};
import {EXTRA_NOBAG} from '../characters/extras';
export const noBag = (d: CharacterDef): CharacterDef => ({...d, outfits: {...d.outfits, school: {...d.outfits.school, bag: undefined}}});
export const KIDS = [noBag(SUMON), noBag(MITHU)];
export const classSeated = (empty?: boolean, uid = ''): Seated[] => {
  const kids: Seated[] = [];
  CLASSROOM.rows.forEach((Z, r) =>
    [...CLASSROOM.leftCols, ...CLASSROOM.rightCols].forEach((X, c) => {
      [0.3, 0.85].forEach((dx, k) => {
        const isMithu = X === CLASSROOM.mithuSeat.X && Z === CLASSROOM.mithuSeat.Z && k === 0;
        const isNarr = X === CLASSROOM.narratorSeat.X && Z === CLASSROOM.narratorSeat.Z && k === 0;
        if (isNarr) return; // narrator is POV / faceless
        if (empty && isMithu) return;
        if ((r * 4 + c + k) % 3 === 2 && !isMithu) return; // gaps
        const p = cproj(X + dx, 0.45, Z - 0.42);
        const def = isMithu ? KIDS[1] : EXTRA_NOBAG[(r * 5 + c * 2 + k * 3) % EXTRA_NOBAG.length];
        const cid = `kid${uid}_${r}_${c}_${k}`;
        kids.push({
          X: X + dx,
          Z: Z - 0.42,
          node: (
            <g>
              <clipPath id={cid}>
                <rect x={-2000} y={-2000} width={6000} height={p.y + p.s * 0.02 + 2000} />
              </clipPath>
              <g clipPath={`url(#${cid})`}>
                <Character def={def} outfit="school" x={p.x} y={p.y} scale={charScaleAt(Z - 0.42)} anchor="hip" pose={SEAT_POSE} turn={180} shadow={false} />
              </g>
            </g>
          ),
        });
      });
    }),
  );
  const t = cproj(CLASSROOM.teacherSpot.X, 0, CLASSROOM.teacherSpot.Z);
  kids.push({X: 0.2, Z: CLASSROOM.teacherSpot.Z + 0.35, node: <Character def={CLASS_SIR} x={t.x} y={t.y} scale={charScaleAt(CLASSROOM.teacherSpot.Z)} pose={POSES.explain} expr="stern" turn={10} />});
  return kids;
};

export const BoardSum: React.FC = () => {
  const p = cproj(-1.6, 2.2, 9.39);
  return (
    <g fill="#f4f4ee" fontFamily={FONT_BN} opacity={0.92}>
      <text x={p.x} y={p.y} fontSize={34 * (p.s / 110)}>২৫০ × ৫ = ?</text>
      <text x={p.x} y={p.y + 44 * (p.s / 110)} fontSize={34 * (p.s / 110)}>২০০০ − ? = ?</text>
    </g>
  );
};

// ---------------------------------------------------------------- PLAN VIEW
type PItem = {x: number; y: number; w: number; h: number; label: string; fill?: string; dashed?: boolean};
type PCam = {x: number; y: number; ang: number; fov: number; label: string; len?: number};
const Plan: React.FC<{x: number; y: number; w: number; h: number; mW: number; mH: number; title: string; items: PItem[]; cams?: PCam[]; paths?: {pts: [number, number][]; color?: string; label?: string}[]}> = ({x, y, w, h, mW, mH, title, items, cams = [], paths = []}) => {
  const k = Math.min(w / mW, h / mH);
  const X = (m: number) => x + m * k;
  const Y = (m: number) => y + m * k;
  return (
    <g>
      <rect x={x - 10} y={y - 46} width={w + 20} height={h + 64} fill="#fbf7ee" stroke={INK} strokeWidth={2.5} rx={8} />
      <Label x={x} y={y - 16} text={title} size={20} weight={700} anchor="start" />
      {Array.from({length: Math.floor(mW) + 1}).map((_, i) => (
        <line key={`gx${i}`} x1={X(i)} y1={y} x2={X(i)} y2={Y(mH)} stroke="#e6dccb" strokeWidth={1} />
      ))}
      {Array.from({length: Math.floor(mH) + 1}).map((_, i) => (
        <line key={`gy${i}`} x1={x} y1={Y(i)} x2={X(mW)} y2={Y(i)} stroke="#e6dccb" strokeWidth={1} />
      ))}
      {items.map((it, i) => (
        <g key={i}>
          <rect x={X(it.x)} y={Y(it.y)} width={it.w * k} height={it.h * k} fill={it.fill ?? '#d9cdb4'} stroke={INK} strokeWidth={1.8} strokeDasharray={it.dashed ? '6 4' : undefined} />
          <text x={X(it.x + it.w / 2)} y={Y(it.y + it.h / 2) + 6} fontFamily={FONT_BN} fontSize={Math.min(16, Math.max(11, it.w * k * 0.14))} textAnchor="middle" fill={INK}>
            {it.label}
          </text>
        </g>
      ))}
      {paths.map((p, i) => (
        <g key={`p${i}`}>
          <Arrow pts={p.pts.map(([a, b]) => [X(a), Y(b)] as [number, number])} color={p.color ?? '#2c7be5'} w={3} dash />
          {p.label
            ? (() => {
                const q = p.pts[Math.floor((p.pts.length - 1) / 2)];
                const q2 = p.pts[Math.floor((p.pts.length - 1) / 2) + 1];
                const lx = X((q[0] + q2[0]) / 2);
                const ly = Y((q[1] + q2[1]) / 2) - 10;
                return (
                  <g>
                    <rect x={lx - p.label.length * 4.2 - 4} y={ly - 15} width={p.label.length * 8.4 + 8} height={20} rx={4} fill="#fbf7ee" opacity={0.92} />
                    <text x={lx} y={ly} fontFamily={FONT_BN} fontSize={14} fontWeight={700} textAnchor="middle" fill={p.color ?? '#2c7be5'}>
                      {p.label}
                    </text>
                  </g>
                );
              })()
            : null}
        </g>
      ))}
      {cams.map((c, i) => {
        const L = (c.len ?? 3) * k;
        const a0 = ((c.ang - c.fov / 2) * Math.PI) / 180;
        const a1 = ((c.ang + c.fov / 2) * Math.PI) / 180;
        const cx = X(c.x);
        const cy = Y(c.y);
        return (
          <g key={`c${i}`}>
            <path d={`M${cx},${cy} L${cx + Math.cos(a0) * L},${cy + Math.sin(a0) * L} L${cx + Math.cos(a1) * L},${cy + Math.sin(a1) * L}Z`} fill="#d23c2c" opacity={0.12} stroke="#d23c2c" strokeWidth={1.5} />
            <rect x={cx - 9} y={cy - 7} width={18} height={14} fill="#d23c2c" transform={`rotate(${c.ang} ${cx} ${cy})`} />
            <text x={cx + 12} y={cy - 10} fontFamily={FONT_BN} fontSize={14} fontWeight={700} fill="#d23c2c">
              {c.label}
            </text>
          </g>
        );
      })}
      <g>
        <line x1={X(mW) - 2 * k} y1={Y(mH) + 10} x2={X(mW)} y2={Y(mH) + 10} stroke={INK} strokeWidth={3} />
        <text x={X(mW) - k} y={Y(mH) + 4} fontFamily={FONT_BN} fontSize={13} textAnchor="middle" fill={INK}>
          ২ মি.
        </text>
      </g>
    </g>
  );
};

// ================================================================= SHEETS
export const ED01: React.FC = () => (
  <Sheet code="ED01" title="ED01 · চায়ের দোকান — বাসস্ট্যান্ডের পাশে (wide, দিন)" subtitle="SH12–15, 21–23, 44, 60–65, 85–88, 99–100" pack={PACK}>
    <Panel x={40} y={120} w={1240} label="Wide 24–28mm · base camera" sub="FG বাসস্ট্যান্ড ছাউনি (ডানে) · MG দোকান (বামে) · BG শহর" tod="day">
      <Stall uid="a" tod="day" frame={30} bus />
    </Panel>
    <Panel x={1310} y={120} w={570} label="Medium 35–50mm · কাউন্টার" tod="day">
      <Stall uid="b" cam={STALL.medium} tod="day" frame={30} />
    </Panel>
    <Panel x={1310} y={480} w={570} label="Close 70–85mm · তিনটি কেটলি, বয়াম" tod="day">
      <Stall uid="c" cam={STALL.counterClose} tod="day" frame={30} people={false} />
    </Panel>
    <Notes
      x={60}
      y={880}
      w={1820}
      size={19}
      lines={[
        'টিনের চাল (মরিচা), কাঠের তক্তার কাউন্টার, কালো ধোঁয়ার দাগসহ ইটের পেছনের দেয়াল, পুরোনো সিমেন্টের মেঝেতে পানির দাগ · সাইনে শুধু “চা” — কোনো ব্র্যান্ড/লোগো নেই',
        'ঠিক ৩টি অ্যালুমিনিয়াম কেটলি (মাঝেরটি চুলার উপর, ধোঁয়া), কাচের বিস্কুট বয়াম, পেছনের তাকে কাপ, চা-পাতা, চিনি, দুধের পাতিল, পুরোনো হিসাবের খাতা · মাটি/ইটের চুলা, LPG ব্র্যান্ড নেই',
        'বাসস্ট্যান্ড ডান-সামনে, রাস্তায় লোকাল বাস ও প্যাডেল রিকশা (অটো নয়) · মানুষ ৩–৫টি পরিষ্কার silhouette · স্মার্টফোন/LED বিলবোর্ড নেই',
      ]}
    />
  </Sheet>
);

export const ED02: React.FC = () => {
  const cam = STALL.medium;
  return (
    <Sheet code="ED02" title="ED02 · চায়ের দোকান — ভোর ৪টা ও ভোরের আলো" subtitle="SH16–24 · labour montage: warm, not glamorous" pack={PACK}>
      <Panel x={40} y={120} w={900} label="ভোর ৪টা · deep blue + চুলার amber" sub="শাটার অর্ধেক তোলা, বাল্ব জ্বলছে" tod="dawn4" glows={stallGlows(cam, 'dawn4')}>
        <TeaStallSet uid="a" cam={cam} tod="dawn4" frame={12} shutter={0.16} actorsBack={fig(REHANA, 1060, STALL.platform, {turn: 25, pose: POSES.holdFront, expr: 'tired'})} />
      </Panel>
      <Panel x={980} y={120} w={900} label="ভোর · টিনের কিনারায় কমলা আলো, ধোঁয়ায় আলো" sub="প্রথম খদ্দের, মিঠু কেটলি হাতে" tod="dawn" glows={stallGlows(cam, 'dawn')}>
        <Stall uid="b" cam={cam} tod="dawn" frame={40} />
      </Panel>
      <Panel x={40} y={660} w={560} label="৪টা · wide (শহর ঘুমন্ত)" tod="dawn4" glows={stallGlows(STALL.base, 'dawn4')}>
        <TeaStallSet uid="c" tod="dawn4" frame={12} shutter={0.35} />
      </Panel>
      <Panel x={640} y={660} w={560} label="৮:৩০ · দিন, দোকান গুছানো" tod="day">
        <Stall uid="d" cam={STALL.medium} tod="day" frame={80} people={false} />
      </Panel>
      <Notes
        x={1250}
        y={700}
        w={630}
        size={19}
        title="আলো ও রঙের নিয়ম"
        lines={['৪টা: সব কিছু নীল multiply (০.৭৮), চুলা ও বাল্ব amber glow', 'ভোর: নীল-বেগুনি থেকে কমলা আকাশ, glow অর্ধেক', 'দিন: কোনো grade নয়, পরিষ্কার দিনের আলো', 'Grade পুরো ফ্রেমে — চরিত্রও একই আলোয়', 'মুখ ও লেখা সব সময় পড়া যায়']}
      />
    </Sheet>
  );
};

export const ED03: React.FC = () => (
  <Sheet code="ED03" title="ED03 · চায়ের দোকান — লেয়ার ব্রেকডাউন ও প্ল্যান" subtitle="BG depth 0.25/0.5/0.75 · MG 1.0 · FG 1.3 (parallax)" pack={PACK}>
    <Panel x={40} y={120} w={440} label="BG · আকাশ, শহর, খুঁটি, পাশের দোকান" grade={false}>
      <Stall uid="a" only="bg" />
    </Panel>
    <Panel x={510} y={120} w={440} label="MG · দোকান, ফুটপাত, রাস্তা, চরিত্র" grade={false}>
      <rect width={1920} height={1080} fill="#e9e4da" />
      <Stall uid="b" only="mg" bus />
    </Panel>
    <Panel x={980} y={120} w={440} label="FG · বাসস্ট্যান্ড ছাউনি" grade={false}>
      <rect width={1920} height={1080} fill="#e9e4da" />
      <Stall uid="c" only="fg" />
    </Panel>
    <Panel x={1450} y={120} w={430} label="Composite" tod="day">
      <Stall uid="d" bus />
    </Panel>
    <Panel x={40} y={430} w={760} label="Parallax test · camera ডানে প্যান + zoom" sub="FG বেশি সরে, BG কম" tod="day">
      <Stall uid="e" cam={{x: 3000, y: 1150, zoom: 0.55}} />
    </Panel>
    <Plan
      x={850}
      y={480}
      w={1010}
      h={380}
      mW={26}
      mH={10}
      title="Top plan (মিটার) · রাস্তা নিচে, দোকান উপরে"
      items={[
        {x: 1, y: 0.5, w: 4.6, h: 3, label: 'দোকান (প্ল্যাটফর্ম)', fill: '#e4cfb4'},
        {x: 1.2, y: 0.6, w: 4.2, h: 0.5, label: 'তাক · ইটের দেয়াল', fill: '#b77a5c'},
        {x: 1.3, y: 2.3, w: 4, h: 0.5, label: 'কাউন্টার', fill: '#9a6a42'},
        {x: 4.4, y: 1.4, w: 0.7, h: 0.7, label: 'চুলা', fill: '#d0763a'},
        {x: 0.6, y: 3.6, w: 2.2, h: 0.4, label: 'বেঞ্চ', fill: '#9a6a42'},
        {x: 0, y: 3.5, w: 26, h: 1.2, label: 'ফুটপাত', fill: '#d8d2c2', dashed: true},
        {x: 0, y: 4.7, w: 26, h: 5.3, label: '', fill: '#9a9b9b'},
        {x: 9, y: 5.2, w: 9, h: 1.6, label: 'বাস (পার্ক)', fill: '#c9a24a'},
        {x: 17, y: 2.6, w: 4, h: 1.4, label: 'বাসস্ট্যান্ড ছাউনি (FG)', fill: '#6f9a8a'},
        {x: 7, y: 1.5, w: 2.8, h: 2, label: 'মুদি দোকান', fill: '#cfc4b0'},
      ]}
      cams={[
        {x: 9, y: 9.7, ang: -100, fov: 70, label: 'A wide', len: 6},
        {x: 3.5, y: 7.5, ang: -90, fov: 40, label: 'B medium', len: 3.5},
        {x: 4.6, y: 5.6, ang: -95, fov: 22, label: 'C close', len: 2.5},
      ]}
      paths={[
        {pts: [[24, 7.8], [2, 7.8]], color: '#c48a10', label: 'চলমান বাস'},
        {pts: [[19, 3.9], [7, 4.1], [3.6, 3.4]], color: '#2c7be5', label: 'স্যার/খদ্দের আগমন'},
        {pts: [[4.3, 1.8], [2.2, 3.2]], color: '#2c9e5b', label: 'মিঠু: চুলা→বেঞ্চ'},
      ]}
    />
  </Sheet>
);

export const ED04: React.FC = () => (
  <Sheet code="ED04" title="ED04 · চায়ের দোকান — সময় ও আবহাওয়া ভেরিয়েন্ট" subtitle="একই সেট, বিভিন্ন sequence" pack={PACK}>
    <Panel x={40} y={120} w={900} label="বিকাল · স্যার দোকানে (SH60–65)" sub="উষ্ণ, নরম আলো" tod="afternoon">
      <TeaStallSet uid="a" tod="afternoon" frame={20} actorsBack={fig(REHANA, 930, STALL.platform, {turn: 15, pose: POSES.holdFront, expr: 'worried'})} actors={<>{fig(CLASS_SIR, 820, STALL.benchSeat + 12, {anchor: 'hip', pose: POSES.sit, turn: 60, shadow: false, expr: 'gentle'})}{fig(MITHU, 1700, STALL.ground, {outfit: 'school', turn: -50})}</>} />
    </Panel>
    <Panel x={980} y={120} w={900} label="বৃষ্টি · স্লেট নীল/ধূসর, গর্তে ঢেউ" sub="বৃষ্টি মুখ বা লেখা ঢাকবে না" tod="rain">
      <Stall uid="b" tod="rain" frame={44} />
    </Panel>
    <Panel x={40} y={672} w={680} labelInside label="শেষ দৃশ্য · প্রাকৃতিক আলো, নাঈম চা বানায় (SH85–88, 99–100)" tod="day">
      <TeaStallSet uid="c" tod="day" frame={60} actorsBack={<>{fig(NAIM, 1240, STALL.platform, {turn: -20, pose: POSES.carryKettle})}{fig(REHANA, 900, STALL.platform, {turn: 10, expr: 'proud'})}</>} actors={fig(MITHU, 980, STALL.benchSeat + 12, {outfit: 'school', anchor: 'hip', pose: POSES.sitWrite, turn: 30, shadow: false, expr: 'happy'})} />
    </Panel>
    <Notes
      x={780}
      y={720}
      w={1100}
      size={19}
      title="Continuity"
      lines={['কেটলি সব সময় ৩টি; চুলার উপরেরটি ধোঁয়া দেয়', 'শেষে দোকান ও ঋণ এখনও আছে — সেট অপরিবর্তিত, শুধু আলো স্বাভাবিক', 'বৃষ্টির দিনে বেঞ্চ খালি/কম মানুষ, মেঝে ভেজা', 'চলমান বাস FG রাস্তায় ডান→বাম; চাকা frame-driven ঘোরে', 'বাসের গায়ে শুধু সাধারণ রুট বোর্ড (“লোকাল”, “ঢাকা”) — কোনো কোম্পানি নাম নেই']}
    />
  </Sheet>
);

export const ED05: React.FC = () => (
  <Sheet code="ED05" title="ED05 · স্কুল — বাইরের দৃশ্য ও গেট" subtitle="SH01, 38, 40, 43, 75–78" pack={PACK}>
    <Panel x={40} y={120} w={1240} label="Wide · সকাল, দুইতলা বারান্দা-ভবন, মাঠ, সবুজ লোহার গেট" sub="ক্রিম দেয়াল + মেরুন ব্যান্ড" tod="morning">
      <SchoolExteriorSet uid="a" tod="morning" frame={10} actors={<>{fig(MITHU, 1500, SCHOOL.ground, {outfit: 'school', turn: 70, pose: POSES.walkA})}{fig(SUMON, 2900, 1580, {outfit: 'school', turn: -20, pose: POSES.strap})}{fig(CLASS_SIR, 3400, 1560, {turn: 0})}</>} />
    </Panel>
    <Panel x={1310} y={120} w={570} label="গেট ৮:৫৫ · পুরো খোলেনি (SH75)" tod="morning">
      <SchoolExteriorSet uid="b" cam={SCHOOL.gateClose} tod="morning" frame={10} actors={fig(MITHU, 1050, SCHOOL.ground, {outfit: 'school', turn: 40, pose: POSES.strap, expr: 'happy'})} />
    </Panel>
    <Panel x={1310} y={480} w={570} label="বৃষ্টির সকাল (SH40)" tod="rain">
      <SchoolExteriorSet uid="c" tod="rain" frame={30} />
    </Panel>
    <Notes
      x={60}
      y={880}
      w={1820}
      size={19}
      lines={[
        'চুন-ক্রিম দেয়াল, ফিকে সবুজ ব্যান্ড, স্যাঁতসেঁতে দাগ ও খসা প্লাস্টার, মেরুন কার্নিশ · সবুজ লোহার গেটে খসা রং ও মরিচা · ইটের সীমানা প্রাচীর',
        'সাইন শুধু “উচ্চ বিদ্যালয়” (কোনো নির্দিষ্ট নাম নয়) · জাতীয় পতাকা (সবুজ-লাল) ধীরে দোলে · আম, গোল ও তাল গাছ',
        'চরিত্রের হাঁটা পথ: গেট → মাটির পথ → সিঁড়ি (মাঝের বে) · বৃষ্টিতে মাঠে গর্ত ও ঢেউ',
      ]}
    />
  </Sheet>
);

export const ED06: React.FC = () => (
  <Sheet code="ED06" title="ED06 · স্কুল বাইরের — লেয়ার, বিকাল ও প্ল্যান" subtitle="BG গাছ 0.55 · MG ভবন/মাঠ 1.0 · FG গাছ/ঘাস 1.35" pack={PACK}>
    <Panel x={40} y={120} w={440} label="BG" grade={false}>
      <SchoolExteriorSet uid="a" only="bg" />
    </Panel>
    <Panel x={510} y={120} w={440} label="MG" grade={false}>
      <rect width={1920} height={1080} fill="#e9e4da" />
      <SchoolExteriorSet uid="b" only="mg" />
    </Panel>
    <Panel x={980} y={120} w={440} label="FG" grade={false}>
      <rect width={1920} height={1080} fill="#e9e4da" />
      <SchoolExteriorSet uid="c" only="fg" />
    </Panel>
    <Panel x={1450} y={120} w={430} label="বিকাল · ছুটির পর (SH43)" tod="afternoon">
      <SchoolExteriorSet uid="d" tod="afternoon" />
    </Panel>
    <Panel x={40} y={430} w={760} label="বারান্দা medium · ক্লাসে যাওয়ার পথ" tod="morning">
      <SchoolExteriorSet uid="e" cam={SCHOOL.verandah} tod="morning" actors={fig(MITHU, 2350, SCHOOL.ground - 60, {outfit: 'school', turn: 90, pose: POSES.walkB})} />
    </Panel>
    <Plan
      x={850}
      y={480}
      w={1010}
      h={380}
      mW={26}
      mH={10}
      title="Top plan · স্কুল চত্বর"
      items={[
        {x: 5.5, y: 0.5, w: 12, h: 2.4, label: 'দুইতলা ভবন (৯ বে)', fill: '#efe4c8'},
        {x: 5.5, y: 2.9, w: 12, h: 0.8, label: 'বারান্দা', fill: '#e2d6bd', dashed: true},
        {x: 0, y: 6.4, w: 5.4, h: 0.3, label: 'সীমানা দেয়াল', fill: '#a65a3e'},
        {x: 2.6, y: 6.2, w: 2, h: 0.7, label: 'গেট', fill: '#2c5a3e'},
        {x: 12, y: 4.4, w: 0.4, h: 0.4, label: '', fill: '#d8d8dc'},
        {x: 0, y: 3.8, w: 26, h: 2.4, label: 'মাঠ', fill: '#b9c48d', dashed: true},
      ]}
      cams={[
        {x: 9, y: 9.6, ang: -95, fov: 70, label: 'A wide', len: 6},
        {x: 3.3, y: 9, ang: -92, fov: 40, label: 'B gate', len: 3},
        {x: 10, y: 6.5, ang: -85, fov: 45, label: 'C বারান্দা', len: 3},
      ]}
      paths={[{pts: [[3.6, 7.5], [3.6, 6], [7, 4.6], [11, 3.6]], color: '#2c9e5b', label: 'মিঠু গেট→ক্লাস'}]}
    />
  </Sheet>
);

export const ED07: React.FC = () => (
  <Sheet code="ED07" title="ED07 · ক্লাসরুম — ষষ্ঠ শ্রেণি" subtitle="SH02–10, 28–37, 40–42, 79–81, 90–98" pack={PACK}>
    <Panel x={40} y={120} w={1240} label="Wide · পেছন থেকে বোর্ডের দিকে (one-point perspective)" sub="গ্রিলের জানালা বামে, দরজা ডানে" tod="morning">
      <ClassroomSet uid="a" tod="morning" frame={20} seated={classSeated(false, "a")} boardText={<BoardSum />} />
    </Panel>
    <Panel x={1310} y={120} w={570} label="বৃষ্টি · খালি বেঞ্চ, ১০টা–১১টা (SH40–42)" tod="rain">
      <ClassroomSet uid="b" tod="rain" frame={30} seated={classSeated(true, "b")} />
    </Panel>
    <Panel x={1310} y={480} w={570} label="Close · মিঠুর বেঞ্চ (৩য় সারি, বাম জানালার পাশে)" tod="morning">
      <ClassroomSet uid="c" cam={{x: 470, y: 580, zoom: 2.0}} tod="morning" frame={20} seated={classSeated(false, "c")} />
    </Panel>
    <Notes
      x={60}
      y={880}
      w={1820}
      size={19}
      lines={[
        'গাঢ় সবুজ চকবোর্ড, কাঠের বেঞ্চ-ডেস্ক (৫ সারি × ৪), শিক্ষকের টেবিলে হাজিরা খাতা + লাল/কালো কলম, দেয়ালঘড়ি, ধীরে ঘোরা দুইটি সিলিং ফ্যান, টিউবলাইট',
        'সকাল: diffuse, জানালা দিয়ে মেঝেতে নরম আলো, cool-neutral, লাল কালি accent · বৃষ্টি: slate grey, জানালায় বৃষ্টি, কোনো floor light নেই',
        'Narrator-এর আসন (মিঠুর ডানে) ফাঁকা — POV, মুখহীন · বোর্ডে শুধু গল্পের সংখ্যা (২৫০ × ৫, ২০০০)',
      ]}
    />
  </Sheet>
);

export const ED08: React.FC = () => {
  const base = CLASSROOM.base;
  const m = cproj(CLASSROOM.mithuSeat.X + 0.3, 1.0, CLASSROOM.mithuSeat.Z);
  const t = cproj(0.2, 1.4, CLASSROOM.teacherSpot.Z);
  return (
    <Sheet code="ED08" title="ED08 · ক্লাসরুম — ক্যামেরা ও ব্লকিং" subtitle="2.5D: ক্যামেরা z-depth-এ নয়, 2D zoom/pan" pack={PACK}>
      <Panel
        x={40}
        y={120}
        w={1100}
        label="ক্যামেরা ফ্রেম ও চলার পথ (base wide-এর উপর)"
        tod="morning"
        overlay={
          <g>
            <SafeGuides />
            <CamFrame base={base} c={{x: Math.max(m.x + 20, 500), y: m.y - 20, zoom: 2.0}} label="মিঠু close" />
            <CamFrame base={base} c={{x: t.x, y: t.y + 40, zoom: 2.4}} label="স্যার MCU" color="#2c7be5" />
            <CamFrame base={base} c={{x: 960, y: 560, zoom: 1.35}} label="সারি medium" color="#2c9e5b" dash />
            <Arrow pts={[[t.x + 160, t.y + 60], [t.x + 380, t.y + 120], [1560, 980]]} color="#2c7be5" dash />
            <text x={1400} y={760} fontFamily={FONT_BN} fontSize={34} fill="#2c7be5" fontWeight={700}>
              স্যার → দরজা (SH91)
            </text>
          </g>
        }
      >
        <ClassroomSet uid="a" tod="morning" frame={20} seated={classSeated(false, "e8")} />
      </Panel>
      <Plan
        x={1190}
        y={170}
        w={680}
        h={560}
        mW={9}
        mH={11}
        title="Top plan · ৭.৬ × ৯.৪ মি."
        items={[
          {x: 0.7, y: 0.3, w: 7.6, h: 0.15, label: '', fill: '#2f5b46'},
          {x: 3, y: 0.15, w: 3.6, h: 0.2, label: 'বোর্ড', fill: '#2f5b46'},
          {x: 3.6, y: 1.4, w: 1.5, h: 0.6, label: 'টেবিল', fill: '#7f5532'},
          ...[2.3, 3.5, 4.7, 5.9, 7.1].flatMap((z, r) =>
            [-3.0, -1.75, 1.05, 2.3].map((x, c) => ({x: x + 4.5, y: 9.7 - z, w: 1.15, h: 0.42, label: r === 2 && c === 0 ? 'মিঠু' : r === 2 && c === 1 ? 'আমি' : '', fill: r === 2 && c < 2 ? '#e8b84a' : '#a07850'})),
          ),
          {x: 0.62, y: 2, w: 0.1, h: 6.5, label: '', fill: '#3f6f6a'},
          {x: 8.25, y: 1.1, w: 0.12, h: 1, label: '', fill: '#6f4e33'},
        ]}
        cams={[
          {x: 5.4, y: 10.3, ang: -90, fov: 62, label: 'A base', len: 7},
          {x: 2.6, y: 7.2, ang: -60, fov: 30, label: 'B মিঠু', len: 2.4},
          {x: 4.4, y: 4, ang: -90, fov: 26, label: 'C স্যার', len: 2.4},
        ]}
        paths={[
          {pts: [[4.6, 1.7], [4.6, 4.8], [2.7, 4.8]], color: '#2c7be5', label: 'স্যার→মিঠু'},
          {pts: [[8.3, 1.6], [7.2, 1.6], [5.2, 2]], color: '#c48a10', label: 'সুমন দরজা'},
        ]}
      />
      <Notes
        x={60}
        y={890}
        w={1820}
        size={19}
        lines={[
          'নীল ড্যাশ = action-safe ৯০%, সবুজ = title-safe ৮০% · গুরুত্বপূর্ণ মুখ/হাজিরা খাতা title-safe-এর ভেতরে · তৃতীয়াংশ গ্রিড সাদা',
          'জানালা সবসময় স্ক্রিনের বামে (screen direction lock), দরজা ডানে · মিঠু = ৩য় সারি বাম কলাম, narrator তার ডানে',
          'চরিত্রের scale = depth অনুযায়ী (charScaleAt) — পেছনের সারি ছোট · ক্যামেরা মুভ ধীর (ease), zoom সর্বোচ্চ ২.৫×',
        ]}
      />
    </Sheet>
  );
};

export const ED09: React.FC = () => {
  const lampGlow = (cam: Cam, s = 1): Glow[] => {
    const p = toScreen(cam, 1040, 1220);
    return [{x: p.x, y: p.y, r: 900 * p.s, strength: s}];
  };
  return (
    <Sheet code="ED09" title="ED09 · মিঠুর ঘর — টিনের এক কামরা" subtitle="SH16, 26–27, 45, 74, 83–84" pack={PACK}>
      <Panel x={40} y={120} w={1240} label="ভোর ৪টা · হারিকেনের আলো, জানালায় গাঢ় নীল" sub="মাদুর, স্কুল ব্যাগ, ভাঁজ করা পোশাক" tod="dawn4" glows={lampGlow(HOME.base)}>
        <HomeSet
          uid="a"
          tod="dawn4"
          frame={10}
          window="dark"
          actorsBack={fig(MITHU, 640, HOME.floor + 6, {outfit: 'shop', turn: 30, pose: POSES.slump, expr: 'tired'})}
          actors={fig(REHANA, 1650, HOME.floor, {turn: -40, expr: 'gentle', pose: POSES.standRelaxed})}
        />
      </Panel>
      <Panel x={1310} y={120} w={570} label="দিন · ফলাফল দেখা (SH83–84)" tod="day">
        <HomeSet uid="b" cam={HOME.medium} tod="day" window="day" lamp={false} actors={<>{fig(REHANA, 1480, HOME.floor, {turn: 20, expr: 'proud', pose: POSES.holdFront})}{fig(MOU, 1820, HOME.floor, {turn: -30, expr: 'happy'})}</>} />
      </Panel>
      <Panel x={1310} y={480} w={570} label="রাত · পড়া, ঘুম পায় (SH26–27)" tod="night" glows={lampGlow(HOME.matClose, 0.9)}>
        <HomeSet uid="c" cam={HOME.matClose} tod="night" window="dark" actorsBack={<><Mora x={700} y={HOME.floor + 4} s={0.62} />{fig(MITHU, 700, HOME.floor + 4 - MORA_H * 0.62, {outfit: 'shop', anchor: 'hip', pose: POSES.sitWrite, turn: 70, shadow: false, expr: 'tired', holdL: undefined})}</>} />
      </Panel>
      <Notes
        x={60}
        y={880}
        w={1820}
        size={19}
        lines={[
          'ঢেউটিনের দেয়াল (মরিচা), কাঠের ফ্রেম, জানালায় লোহার শিক, ভেতরে কাঠের কপাট · চৌকি + কাঁথা-বালিশ, মেঝেতে চাটাই, নীল টিনের ট্রাঙ্কে হারিকেন ও অংক খাতা',
          'দড়িতে স্কুলের সাদা শার্ট ও নেভি প্যান্ট, রেহানার নীল-ধূসর শাড়ি, মৌয়ের গামছা · দারিদ্র্য দেখানো হবে মর্যাদার সাথে — পরিষ্কার, গোছানো',
          'আলো: ৪টা/রাত = নীল multiply + হারিকেন amber glow; দিন = জানালা দিয়ে প্রাকৃতিক আলো',
        ]}
      />
    </Sheet>
  );
};

export const ED10: React.FC = () => (
  <Sheet code="ED10" title="ED10 · অভিভাবক সভা কক্ষ ও শুক্রবারের বৈঠক" subtitle="SH52–59 (static camera) · SH66–74" pack={PACK}>
    <Panel x={40} y={120} w={920} label="অভিভাবক সভা · টেবিল একপাশে, শিক্ষকরা পেছনে, অভিভাবকরা সামনে" tod="neutral">
      <MeetingRoomSet
        uid="a"
        tod="neutral"
        frame={10}
        actorsBack={<>{fig(HEAD_SIR, 1180, MEETING.floor, {turn: 10, expr: 'stern', pose: POSES.palmsOpen})}{fig(CLASS_SIR, 1500, MEETING.floor, {turn: -10, expr: 'stern'})}{fig(TEACHER2, 1800, MEETING.floor, {turn: -20})}</>}
        actors={<>{fig(REHANA, 2250, MEETING.floor + 120, {turn: -30, expr: 'ashamed', pose: POSES.headDown})}{fig(NARRATOR_MOTHER, 2560, MEETING.floor + 120, {turn: -40})}</>}
      />
    </Panel>
    <Panel x={1000} y={120} w={880} label="শুক্রবার · অসমান বেঞ্চ ও চেয়ার (SH66)" tod="neutral">
      <MeetingRoomSet uid="b" layout="common" tod="neutral" frame={10} actors={<>{fig(HASHEM, 900, MEETING.floor, {turn: 40, pose: POSES.palmsOpen, expr: 'gentle'})}{fig(NAIM, 1300, MEETING.floor, {turn: 20, pose: POSES.holdFront})}{fig(REHANA, 2200, MEETING.floor, {turn: -40, expr: 'worried'})}{fig(CLASS_SIR, 1760, MEETING.floor, {turn: -10})}</>} />
    </Panel>
    <Panel x={40} y={700} w={420} label="রেহানা close (SH53)" tod="neutral">
      <MeetingRoomSet uid="c" cam={MEETING.rehanaClose} tod="neutral" actors={fig(REHANA, 2250, MEETING.floor + 120, {turn: -30, expr: 'ashamed', pose: POSES.headDown})} />
    </Panel>
    <Plan
      x={520}
      y={740}
      w={560}
      h={230}
      mW={12}
      mH={6}
      title="Top plan · সভা কক্ষ"
      items={[
        {x: 2.4, y: 1.2, w: 5.5, h: 1, label: 'টেবিল (সবুজ কাপড়)', fill: '#2f6d6a'},
        {x: 0.2, y: 0.2, w: 1.4, h: 0.6, label: 'আলমারি', fill: '#7a8c8f'},
        {x: 2.8, y: 0.2, w: 3, h: 0.2, label: 'নোটিশ বোর্ড', fill: '#c9a777'},
        {x: 8.6, y: 3, w: 2.6, h: 1.4, label: 'অভিভাবক', fill: '#e4cfb4'},
      ]}
      cams={[{x: 6, y: 5.8, ang: -90, fov: 70, label: 'A static', len: 4}]}
    />
    <Notes x={1140} y={770} w={740} size={18} title="নিয়ম" lines={['ক্যামেরা বেশিরভাগ স্থির; শুধু ধীর push-in', 'হেডস্যার চশমা খুলে টেবিলে রাখেন (SH59)', 'নোটিশে শুধু সাধারণ শিরোনাম, নির্দিষ্ট তারিখ/নাম নেই', 'শুক্রবার: খোলা, অনানুষ্ঠানিক সাজ — দান নয়, কাজের আলোচনা']} />
  </Sheet>
);

export const ED11: React.FC = () => (
  <Sheet code="ED11" title="ED11 · বাজার ও হাসেম চাচার মুদি দোকান" subtitle="SH38–39, 67–69" pack={PACK}>
    <Panel x={40} y={120} w={1240} label="Wide · বাজারের সারি — কাপড়, মুদি, ফার্মেসী" sub="বস্তা, ঝোলানো প্যাকেট, দাঁড়িপাল্লা" tod="day">
      <BazaarSet
        uid="a"
        frame={20}
        actorsBack={fig(HASHEM, 1500, BAZAAR.shopFloor, {turn: 15, pose: POSES.palmsOpen, expr: 'gentle'})}
        actors={<>{fig(NAIM, 2350, BAZAAR.road + 40, {turn: -40, pose: POSES.holdFront})}{fig(MITHU, 420, BAZAAR.road + 60, {outfit: 'shop', turn: 80, pose: POSES.carryKettle})}</>}
      />
    </Panel>
    <Panel x={1310} y={120} w={570} label="Medium · হাসেম ও নাঈম (SH67)" tod="day">
      <BazaarSet uid="b" cam={BAZAAR.shopMedium} frame={20} actorsBack={fig(HASHEM, 1500, BAZAAR.shopFloor, {turn: 15, pose: POSES.palmsOpen, expr: 'gentle'})} actors={fig(NAIM, 1950, BAZAAR.road + 40, {turn: -40, pose: POSES.holdFront})} />
    </Panel>
    <Panel x={1310} y={480} w={570} label="বিকাল · স্কুল থেকে বাজারে ট্রে হাতে (SH38)" tod="afternoon">
      <BazaarSet uid="c" tod="afternoon" frame={40} actors={fig(MITHU, 1700, BAZAAR.road + 60, {outfit: 'school', turn: -80, pose: POSES.walkA})} />
    </Panel>
    <Notes
      x={60}
      y={880}
      w={1820}
      size={19}
      lines={[
        'সাইন শুধু সাধারণ শব্দ: “মুদি দোকান”, “বস্ত্রালয়”, “ফার্মেসী” — কোনো ব্র্যান্ড বা কোম্পানির লোগো নেই · প্যাকেটে কোনো লেখা নেই, শুধু রং',
        'বস্তায় চাল, ডাল, মশলা · হাতের দাঁড়িপাল্লা · টিনের শাটার, বৈদ্যুতিক খুঁটি ও তার · রাস্তায় প্যাডেল রিকশা',
        'হাসেম কাউন্টারের পেছনে (প্ল্যাটফর্মে), নাঈম ও মিঠু রাস্তায় — উচ্চতার পার্থক্যে সম্পর্ক পরিষ্কার',
      ]}
    />
  </Sheet>
);

const SCRIPT: {seq: string; t: string; name: string; tod: string; set: string; note: string}[] = [
  {seq: '০১', t: '০:০০', name: 'দেরি — লাল কালি', tod: 'morning', set: 'class', note: 'cool-neutral + লাল'},
  {seq: '০২', t: '০:৪১', name: 'মেধা ও হিসাব', tod: 'morning', set: 'class', note: 'cool-neutral'},
  {seq: '০৩', t: '১:১৩', name: 'চায়ের দোকান', tod: 'day', set: 'stall', note: 'দিনের আলো'},
  {seq: '০৪', t: '১:৫৩', name: 'ভোর ৪টার কাজ', tod: 'dawn4', set: 'stall4', note: 'নীল + amber'},
  {seq: '০৫', t: '২:৩৮', name: 'ঘুম, পড়া, স্বপ্ন', tod: 'night', set: 'home', note: 'হারিকেন'},
  {seq: '০৬', t: '৩:৪৫', name: 'ফল ও ভুল বিচার', tod: 'afternoon', set: 'bazaar', note: 'উষ্ণ বিকাল'},
  {seq: '০৭', t: '৪:৫৩', name: 'বৃষ্টি, খাতার সত্য', tod: 'rain', set: 'schoolRain', note: 'স্লেট নীল'},
  {seq: '০৮', t: '৬:৫৩', name: 'অভিভাবক সভা', tod: 'neutral', set: 'meeting', note: 'নিরপেক্ষ'},
  {seq: '০৯', t: '৮:১০', name: 'স্যার দোকানে', tod: 'afternoon', set: 'stall', note: 'নরম উষ্ণ'},
  {seq: '১০', t: '৯:০৮', name: 'কাজের ব্যবস্থা', tod: 'neutral', set: 'common', note: 'নিরপেক্ষ'},
  {seq: '১১', t: '১০:২৫', name: 'প্রথম ঘণ্টার আগে', tod: 'morning', set: 'school', note: 'উজ্জ্বল সকাল'},
  {seq: '১২', t: '১১:৩০', name: 'ফল ও নতুন রুটিন', tod: 'day', set: 'homeDay', note: 'সবুজ/ক্রিম/উষ্ণ'},
  {seq: '১৩', t: '১২:৫৭', name: 'সুমন — উত্তরাধিকার', tod: 'morning', set: 'class', note: 'ভারসাম্য'},
  {seq: '১৪', t: '১৩:৩৭', name: 'সমাপ্তি', tod: 'day', set: 'stall', note: 'প্রাকৃতিক'},
];

const Thumb: React.FC<{set: string; tod: string; uid: string}> = ({set, tod, uid}) => {
  switch (set) {
    case 'class':
      return <ClassroomSet uid={uid} tod={tod} seated={classSeated(false, uid)} />;
    case 'stall':
      return <Stall uid={uid} tod={tod} cam={STALL.medium} />;
    case 'stall4':
      return <TeaStallSet uid={uid} tod="dawn4" cam={STALL.medium} shutter={0.35} actorsBack={fig(REHANA, 1060, STALL.platform, {turn: 25, expr: 'tired'})} />;
    case 'home':
      return <HomeSet uid={uid} cam={HOME.matClose} tod="night" />;
    case 'homeDay':
      return <HomeSet uid={uid} cam={HOME.medium} tod="day" window="day" lamp={false} />;
    case 'bazaar':
      return <BazaarSet uid={uid} tod={tod} />;
    case 'schoolRain':
      return <SchoolExteriorSet uid={uid} tod="rain" frame={20} />;
    case 'school':
      return <SchoolExteriorSet uid={uid} tod={tod} cam={SCHOOL.gateClose} />;
    case 'meeting':
      return <MeetingRoomSet uid={uid} tod={tod} />;
    case 'common':
      return <MeetingRoomSet uid={uid} layout="common" tod={tod} />;
    default:
      return null;
  }
};
const thumbGlow = (set: string): Glow[] | undefined => {
  if (set === 'stall4') return stallGlows(STALL.medium, 'dawn4');
  if (set === 'home') {
    const p = toScreen(HOME.matClose, 1040, 1220);
    return [{x: p.x, y: p.y, r: 900 * p.s}];
  }
  return undefined;
};

export const ED12: React.FC = () => (
  <Sheet code="ED12" title="ED12 · কালার স্ক্রিপ্ট — অডিও টাইমলাইন (১৪:৪৭)" subtitle="sequence শুরুর সময় sentence_times.json থেকে" pack={PACK}>
    {SCRIPT.map((s, i) => {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const x = 40 + col * 263;
      const y = 150 + row * 360;
      return (
        <g key={i}>
          <text x={x} y={y - 12} fontFamily={FONT_BN} fontSize={20} fontWeight={700} fill={INK}>
            {`SEQ ${s.seq} · ${s.t}`}
          </text>
          <Panel x={x} y={y} w={248} tod={s.tod} glows={thumbGlow(s.set)}>
            <Thumb set={s.set} tod={s.tod} uid={`t${i}`} />
          </Panel>
          <text x={x} y={y + 172} fontFamily={FONT_BN} fontSize={19} fontWeight={600} fill={INK}>
            {s.name}
          </text>
          <text x={x} y={y + 198} fontFamily={FONT_BN} fontSize={16} fill="#6a5a50">
            {s.note}
          </text>
          <rect x={x} y={y + 212} width={248} height={26} fill={(SKY[s.tod] ?? SKY.day)[0]} stroke={INK} strokeWidth={1.5} />
          <rect x={x + 124} y={y + 212} width={124} height={26} fill={(SKY[s.tod] ?? ['#f2efe8', '#e9e2d0'])[1]} stroke={INK} strokeWidth={1.5} />
        </g>
      );
    })}
    {/* emotional temperature strip */}
    <g>
      <Label x={40} y={960} text="আবেগের তাপমাত্রা" size={20} weight={700} anchor="start" />
      <rect x={240} y={940} width={1640} height={30} fill="#efe6cf" stroke={INK} strokeWidth={2} />
      {SCRIPT.map((s, i) => {
        const starts = [0, 40.66, 73.44, 113.3, 158.48, 225.22, 293.42, 412.64, 489.88, 548.42, 625.42, 690.38, 777.2, 816.72, 887];
        const x0 = 240 + (starts[i] / 887) * 1640;
        const x1 = 240 + (starts[i + 1] / 887) * 1640;
        const c = {morning: '#a9c4cf', day: '#e3d29a', dawn4: '#2e3f78', night: '#2c3d70', afternoon: '#e8b47a', rain: '#7d8b98', neutral: '#c9c2b2'}[s.tod] ?? '#ccc';
        return (
          <g key={i}>
            <rect x={x0} y={940} width={x1 - x0} height={30} fill={c} stroke={INK} strokeWidth={1} />
            <text x={(x0 + x1) / 2} y={961} fontFamily={FONT_BN} fontSize={14} textAnchor="middle" fill={s.tod === 'dawn4' || s.tod === 'night' ? '#fff' : INK}>
              {s.seq}
            </text>
          </g>
        );
      })}
      <text x={240} y={1000} fontFamily={FONT_BN} fontSize={17} fill="#6a5a50">
        শীতল ভুল বিচার → উষ্ণ শ্রম (কিন্তু চকচকে নয়) → বৃষ্টির ধূসর সংকট → নিরপেক্ষ সভা → উজ্জ্বল ফেরা → ভারসাম্যপূর্ণ সবুজ/ক্রিম/উষ্ণ সমাপ্তি
      </text>
    </g>
  </Sheet>
);

export const ED13: React.FC = () => {
  const sb = STALL.base;
  const ob = SCHOOL.base;
  const bb = BAZAAR.base;
  const hb = HOME.base;
  const pS = (b: Cam, x: number, y: number): [number, number] => {
    const p = toScreen(b, x, y);
    return [p.x, p.y];
  };
  return (
    <Sheet code="ED13" title="ED13 · ক্যামেরা-নিরাপদ স্টেজিং ও চলার পথ" subtitle="লাল = ক্যামেরা ফ্রেম · নীল/সবুজ = চরিত্রের পথ" pack={PACK}>
      <Panel
        x={120}
        y={112}
        w={800}
        labelInside
        label="চায়ের দোকান · A wide → B medium → C close (push-in)"
        tod="day"
        overlay={
          <g>
            <CamFrame base={sb} c={STALL.medium} label="B" />
            <CamFrame base={sb} c={STALL.counterClose} label="C" color="#c48a10" />
            <CamFrame base={sb} c={{x: 3000, y: 1360, zoom: 0.55}} label="pan end" color="#2c7be5" dash />
            <Arrow pts={[pS(sb, 4300, 1560), pS(sb, 2400, 1560), pS(sb, 1400, 1530)]} color="#2c7be5" dash />
            <Arrow pts={[pS(sb, 1390, 1400), pS(sb, 1100, 1420), pS(sb, 900, 1450)]} color="#2c9e5b" dash />
          </g>
        }
      >
        <Stall uid="a" />
      </Panel>
      <Panel
        x={1000}
        y={112}
        w={800}
        labelInside
        label="স্কুল · গেট close → বারান্দা pan (SH75–78)"
        tod="morning"
        overlay={
          <g>
            <CamFrame base={ob} c={SCHOOL.gateClose} label="gate" />
            <CamFrame base={ob} c={SCHOOL.verandah} label="বারান্দা" color="#c48a10" />
            <Arrow pts={[pS(ob, 760, 1250), pS(ob, 1600, 1180), pS(ob, 2400, 1080)]} color="#d23c2c" />
            <Arrow pts={[pS(ob, 900, 1640), pS(ob, 1700, 1610), pS(ob, 2600, 1570)]} color="#2c9e5b" dash />
          </g>
        }
      >
        <SchoolExteriorSet uid="b" />
      </Panel>
      <Panel
        x={120}
        y={588}
        w={800}
        labelInside
        label="বাজার · truck right, শেষে হাসেম-নাঈম (SH67)"
        tod="day"
        overlay={
          <g>
            <CamFrame base={bb} c={BAZAAR.shopMedium} label="end" />
            <CamFrame base={bb} c={{x: 600, y: 1100, zoom: 0.9}} label="start" color="#2c7be5" dash />
            <Arrow pts={[pS(bb, 700, 1250), pS(bb, 1450, 1210)]} color="#d23c2c" />
            <Arrow pts={[pS(bb, 3000, 1640), pS(bb, 2000, 1620)]} color="#2c9e5b" dash />
          </g>
        }
      >
        <BazaarSet uid="c" />
      </Panel>
      <Panel
        x={1000}
        y={588}
        w={800}
        labelInside
        label="ঘর · ধীর push-in মাদুরে (SH16)"
        tod="day"
        overlay={
          <g>
            <SafeGuides />
            <CamFrame base={hb} c={HOME.matClose} label="mat" />
            <CamFrame base={hb} c={HOME.medium} label="চৌকি" color="#c48a10" />
          </g>
        }
      >
        <HomeSet uid="d" tod="day" window="day" lamp={false} />
      </Panel>
    </Sheet>
  );
};

export const ED14: React.FC = () => {
  const T = (x: number, y: number, label: string, node: React.ReactNode) => (
    <g>
      <svg x={x} y={y} width={200} height={150} viewBox="0 0 400 300">
        {node}
      </svg>
      <rect x={x} y={y} width={200} height={150} fill="none" stroke={INK} strokeWidth={2.5} />
      <Label x={x + 100} y={y + 176} text={label} size={18} />
    </g>
  );
  return (
    <Sheet code="ED14" title="ED14 · উপকরণ, সাইন, গাছপালা ও যানবাহন" subtitle="সব procedural SVG — seeded, deterministic" pack={PACK}>
      <TextureDefs />
      <Label x={40} y={140} text="উপকরণ (materials)" size={24} weight={700} anchor="start" />
      {T(40, 160, 'কাঠের তক্তা', <WoodPlanks x={0} y={0} w={400} h={300} seed={3} wear={0.8} />)}
      {T(260, 160, 'চুন-প্লাস্টার + ব্যান্ড', <PlasterWall x={0} y={0} w={400} h={300} band="#8fae94" bandH={90} damp={0.9} chips={6} />)}
      {T(480, 160, 'ইট + ধোঁয়া', <BrickWall x={0} y={0} w={400} h={300} soot={0.7} />)}
      {T(700, 160, 'ঢেউটিন + মরিচা', <CorrugatedTin x={0} y={0} w={400} h={300} rust={0.9} />)}
      {T(920, 160, 'সিমেন্ট মেঝে (ভেজা)', <Floor x={0} y={0} w={400} h={300} cracks={6} wet={1} />)}
      {T(1140, 160, 'রাস্তা/মাঠ', <Floor x={0} y={0} w={400} h={300} color="#b0a593" cracks={10} wet={0.3} seed={9} />)}
      <Label x={1380} y={140} text="প্যালেট" size={24} weight={700} anchor="start" />
      <Swatch x={1380} y={160} color="#efe4c8" name="স্কুল ক্রিম" />
      <Swatch x={1640} y={160} color="#8a2f2b" name="মেরুন ব্যান্ড" />
      <Swatch x={1380} y={220} color="#2c5a3e" name="গেট সবুজ" />
      <Swatch x={1640} y={220} color="#3f6f6a" name="জানালা ফ্রেম" />
      <Swatch x={1380} y={280} color="#9c5539" name="দোকানের ইট" />
      <Swatch x={1640} y={280} color="#8e979a" name="টিন" />
      <Label x={40} y={390} text="সাইন (শুধু সাধারণ বাংলা শব্দ)" size={24} weight={700} anchor="start" />
      <SignBoard x={40} y={410} w={150} h={80} text="চা" bg="#f2c23c" fg="#5a1f18" size={54} />
      <SignBoard x={210} y={410} w={300} h={80} text="বাসস্ট্যান্ড" bg="#1f5e3a" size={44} />
      <SignBoard x={530} y={410} w={330} h={80} text="উচ্চ বিদ্যালয়" bg="#1f5e3a" size={44} />
      <SignBoard x={880} y={410} w={280} h={80} text="মুদি দোকান" bg="#1f5e3a" size={42} />
      <SignBoard x={1180} y={410} w={240} h={80} text="ফার্মেসী" bg="#2f6d9a" size={42} />
      <SignBoard x={1440} y={410} w={240} h={80} text="বস্ত্রালয়" bg="#7a2f2b" size={42} />
      <SignBoard x={1700} y={410} w={180} h={80} text="ষষ্ঠ শ্রেণি" bg="#2f4a3c" size={30} />
      <Label x={40} y={560} text="গাছপালা" size={24} weight={700} anchor="start" />
      <svg x={40} y={570} width={560} height={300} viewBox="0 0 1120 600">
        <Tree x={180} y={590} s={0.85} seed={3} />
        <Tree x={560} y={590} s={0.85} seed={5} kind="mango" />
        <Tree x={930} y={590} s={1.0} seed={7} kind="palm" />
      </svg>
      <Label x={180} y={900} text="গোল" size={18} />
      <Label x={320} y={900} text="আম" size={18} />
      <Label x={490} y={900} text="তাল" size={18} />
      <Label x={660} y={560} text="যানবাহন (বাংলাদেশি লোকাল বাস, প্যাডেল রিকশা — অটো নয়)" size={24} weight={700} anchor="start" />
      <svg x={660} y={580} width={1220} height={330} viewBox="0 0 3700 1000">
        <LocalBus x={40} y={520} s={0.46} scheme={0} />
        <LocalBus x={1290} y={520} s={0.46} scheme={1} route="ঢাকা" />
        <LocalBus x={2540} y={520} s={0.46} scheme={2} />
        <Rickshaw x={300} y={980} s={0.75} seed={1} hood="#7a2f2b" />
        <Rickshaw x={1500} y={980} s={0.75} seed={2} />
        <Rickshaw x={3400} y={980} s={0.75} seed={3} hood="#2f8a57" flip />
      </svg>
      <Notes x={60} y={960} w={1820} size={18} lines={['কোনো ছবি/AI asset নেই; সব টেক্সচার seed-ভিত্তিক — প্রতিটি frame-এ একই ফল · বাসে কোম্পানির নাম নেই, শুধু সাধারণ রুট বোর্ড']} />
    </Sheet>
  );
};

export const ENV_STILLS: {id: string; component: React.FC}[] = [
  {id: 'ED01-teastall-wide', component: ED01},
  {id: 'ED02-teastall-dawn', component: ED02},
  {id: 'ED03-teastall-layers-plan', component: ED03},
  {id: 'ED04-teastall-variants', component: ED04},
  {id: 'ED05-school-exterior', component: ED05},
  {id: 'ED06-school-layers-plan', component: ED06},
  {id: 'ED07-classroom', component: ED07},
  {id: 'ED08-classroom-cameras', component: ED08},
  {id: 'ED09-home', component: ED09},
  {id: 'ED10-meeting-room', component: ED10},
  {id: 'ED11-bazaar', component: ED11},
  {id: 'ED12-colour-script', component: ED12},
  {id: 'ED13-camera-paths', component: ED13},
  {id: 'ED14-materials-signs', component: ED14},
];
