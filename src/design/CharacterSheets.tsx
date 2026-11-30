import React from 'react';
import {Sheet, Label, Swatch} from './Sheet';
import {Character, charHeight} from '../characters/Character';
import {CAST, MITHU, REHANA, CLASS_SIR, HEAD_SIR, NAIM, HASHEM, MOU, SUMON, TEACHER2, NARRATOR_MOTHER, CUSTOMER_A, CUSTOMER_B} from '../characters/cast';
import {CharacterDef} from '../characters/types';
import {POSES} from '../characters/pose';
import {Viseme} from '../characters/expressions';
import {INK, PALETTE} from './tokens';
import {Kettle, BiscuitJar, TeaCup, Pen, Book, RegisterRow, SandalPair, Stove} from '../props/Props';

const GROUND = 930;
const headY = (d: CharacterDef, centreY: number, sc: number) => centreY + (charHeight(d) - (charHeight(d) / d.heads) * 0.5) * sc;

/* ---------- CD01: line-up & height comparison ---------- */
export const CastLineup: React.FC = () => {
  const order: CharacterDef[] = [MOU, SUMON, MITHU, REHANA, NARRATOR_MOTHER, HASHEM, NAIM, CUSTOMER_B, CUSTOMER_A, HEAD_SIR, CLASS_SIR, TEACHER2];
  const sc = 0.9;
  const xs = order.map((_, i) => 120 + i * 134);
  return (
    <Sheet title="চরিত্র পরিচিতি ও উচ্চতা তুলনা" subtitle="Cast line-up · height comparison with key props" code="CD01">
      {[100, 120, 140, 160, 180].map((cm) => {
        const yy = GROUND - cm * 4 * sc;
        return (
          <g key={cm}>
            <line x1={60} y1={yy} x2={1860} y2={yy} stroke="#c9b9a0" strokeWidth={1.5} strokeDasharray="8 8" />
            <Label x={58} y={yy - 6} text={`${cm} সেমি`} size={16} anchor="start" color="#8a7a66" />
          </g>
        );
      })}
      <line x1={40} y1={GROUND} x2={1880} y2={GROUND} stroke={INK} strokeWidth={3} />
      {order.map((d, i) => (
        <g key={d.id}>
          <Character def={d} x={xs[i]} y={GROUND} scale={sc} turn={i % 2 === 0 ? 12 : -12} pose={POSES.stand} expr="neutral" />
          <Label x={xs[i]} y={GROUND + 40} text={d.shortBn ?? d.nameBn} size={20} weight={700} />
          <Label x={xs[i]} y={GROUND + 64} text={`${d.heightCm} cm`} size={15} color="#7a6a5e" />
        </g>
      ))}
      {/* props for scale: tea-stall bench (45 cm) with a kettle (24 cm) */}
      <g>
        <rect x={1690} y={GROUND - 45 * 4 * sc} width={170} height={14} rx={3} fill="#7a4f2e" stroke={INK} strokeWidth={3} />
        <rect x={1702} y={GROUND - 45 * 4 * sc + 14} width={14} height={45 * 4 * sc - 14} fill="#5a3820" stroke={INK} strokeWidth={2.5} />
        <rect x={1834} y={GROUND - 45 * 4 * sc + 14} width={14} height={45 * 4 * sc - 14} fill="#5a3820" stroke={INK} strokeWidth={2.5} />
        <Kettle x={1775} y={GROUND - 45 * 4 * sc - 96 * sc} s={0.82 * sc} soot={0.6} />
        <Label x={1775} y={GROUND + 40} text="বেঞ্চ ও কেটলি" size={20} weight={700} />
        <Label x={1775} y={GROUND + 64} text="45 cm · 24 cm" size={15} color="#7a6a5e" />
      </g>
    </Sheet>
  );
};

/* ---------- Turnaround sheet per character ---------- */
const VIEWS: {t: number; bn: string; en: string}[] = [
  {t: 0, bn: 'সামনে', en: 'Front'},
  {t: 35, bn: 'তিন-চতুর্থাংশ', en: '3/4'},
  {t: 90, bn: 'পাশ', en: 'Side'},
  {t: 180, bn: 'পেছন', en: 'Back'},
];

export const Turnaround: React.FC<{id: string; outfit?: string; code: string}> = ({id, outfit, code}) => {
  const d = CAST[id];
  const o = d.outfits[outfit ?? d.defaultOutfit];
  const H = charHeight(d);
  const sc = Math.min(1.35, 700 / H);
  const ground = 900;
  const colors: [string, string][] = [
    [d.skin, 'ত্বক · skin'],
    [d.hairColor, 'চুল · hair'],
    [o.topColor, 'উপরের পোশাক · top'],
    [o.bottomColor, 'নিচের পোশাক · bottom'],
    [o.footwearColor, 'জুতা · footwear'],
  ];
  if (o.sariBorder) colors.push([o.sariBorder, 'পাড় · sari border']);
  if (o.gamchha) colors.push([o.gamchha, 'গামছা · gamchha']);
  if (o.bag) colors.push([o.bag, 'ব্যাগ · school bag']);
  if (o.pen) colors.push([PALETTE.penBlue, 'নীল কলম · blue pen']);
  if (o.teaStain) colors.push([PALETTE.teaStain, 'চায়ের দাগ · tea stain']);
  return (
    <Sheet title={`${d.nameBn} — টার্নঅ্যারাউন্ড`} subtitle={`${d.nameEn} · ${o.label} · ${d.heightCm} cm · ${d.heads} heads`} code={code}>
      <line x1={40} y1={ground} x2={1300} y2={ground} stroke={INK} strokeWidth={2.5} />
      {VIEWS.map((v, i) => (
        <g key={v.t}>
          <Character def={d} outfit={outfit} x={170 + i * 310} y={ground} scale={sc} turn={v.t} pose={POSES.stand} expr="neutral" />
          <Label x={170 + i * 310} y={ground + 46} text={v.bn} size={26} weight={700} />
          <Label x={170 + i * 310} y={ground + 72} text={v.en} size={18} color="#7a6a5e" />
        </g>
      ))}
      {/* face close-ups */}
      <rect x={1340} y={120} width={540} height={370} rx={16} fill="#fbf6ea" stroke="#d6c7ab" strokeWidth={2} />
      <Label x={1360} y={156} text="মুখের কাছাকাছি · face detail" size={22} weight={700} anchor="start" />
      <clipPath id="facepanel">
        <rect x={1342} y={170} width={536} height={318} rx={14} />
      </clipPath>
      <g clipPath="url(#facepanel)">
        <Character def={d} outfit={outfit} x={1490} y={headY(d, 300, (175 / (H / d.heads)))} scale={(175 / (H / d.heads))} turn={0} pose={POSES.stand} expr="neutral" shadow={false} />
        <Character def={d} outfit={outfit} x={1740} y={headY(d, 300, (175 / (H / d.heads)))} scale={(175 / (H / d.heads))} turn={60} pose={POSES.stand} expr="gentle" shadow={false} />
      </g>
      <rect x={1340} y={490} width={540} height={10} fill="#f6efe2" />
      {/* palette */}
      <Label x={1360} y={545} text="রঙ · palette (outline #351f22, 3.4% head-height stroke)" size={20} weight={700} anchor="start" />
      {colors.slice(0, 10).map(([c, n], i) => (
        <Swatch key={n} x={1360 + (i % 2) * 265} y={565 + Math.floor(i / 2) * 62} color={c} name={n} />
      ))}
      {/* notes */}
      {d.notes.slice(0, 4).map((n, i) => (
        <foreignObject key={i} x={1360} y={890 + i * 38} width={520} height={40}>
          <div style={{fontFamily: 'Hind Siliguri', fontSize: 15, color: '#3b2b26', lineHeight: '17px'}}>• {n}</div>
        </foreignObject>
      ))}
    </Sheet>
  );
};

/* ---------- Expression sheets ---------- */
const EXPR_LIST: {k: string; bn: string}[] = [
  {k: 'neutral', bn: 'স্বাভাবিক'},
  {k: 'happy', bn: 'খুশি'},
  {k: 'sad', bn: 'দুঃখী'},
  {k: 'angry', bn: 'রাগ'},
  {k: 'worried', bn: 'চিন্তিত'},
  {k: 'surprised', bn: 'অবাক'},
  {k: 'embarrassed', bn: 'লজ্জা'},
  {k: 'crying', bn: 'কান্না'},
  {k: 'tired', bn: 'ক্লান্ত'},
  {k: 'determined', bn: 'দৃঢ়'},
  {k: 'ashamed', bn: 'মাথা নিচু'},
  {k: 'proud', bn: 'গর্ব (চোখে পানি)'},
];

export const ExpressionSheet: React.FC<{id: string; code: string; list?: string[]}> = ({id, code, list}) => {
  const d = CAST[id];
  const H = charHeight(d);
  const items = list ? EXPR_LIST.filter((e) => list.includes(e.k)) : EXPR_LIST;
  const cols = 6;
  const cellW = 300;
  const cellH = 450;
  const faceScale = 250 / (H / d.heads);
  return (
    <Sheet title={`${d.nameBn} — অভিব্যক্তি`} subtitle={`${d.nameEn} · expression sheet`} code={code}>
      {items.map((e, i) => {
        const cx = 60 + (i % cols) * cellW + cellW / 2;
        const top = 120 + Math.floor(i / cols) * cellH;
        const headTop = top + 30;
        return (
          <g key={e.k}>
            <rect x={cx - cellW / 2 + 10} y={top} width={cellW - 20} height={cellH - 24} rx={16} fill="#fbf6ea" stroke="#d6c7ab" strokeWidth={2} />
            <clipPath id={`ex${i}`}>
              <rect x={cx - cellW / 2 + 12} y={top + 2} width={cellW - 24} height={cellH - 90} rx={14} />
            </clipPath>
            <g clipPath={`url(#ex${i})`}>
              <Character def={d} x={cx} y={headY(d, top + 170, faceScale)} scale={faceScale} turn={i % 3 === 1 ? 20 : i % 3 === 2 ? -20 : 0} pose={e.k === 'crying' ? POSES.stand : POSES.stand} expr={e.k} shadow={false} />
            </g>
            <Label x={cx} y={top + cellH - 58} text={e.bn} size={28} weight={700} />
            <Label x={cx} y={top + cellH - 34} text={e.k} size={16} color="#7a6a5e" />
          </g>
        );
      })}
    </Sheet>
  );
};

/* ---------- Mouth chart ---------- */
const VIS: {v: Viseme; bn: string; ex: string}[] = [
  {v: 'REST', bn: 'বিশ্রাম', ex: 'নীরবতা'},
  {v: 'CLOSED_MBP', bn: 'ঠোঁট বন্ধ', ex: 'ম ব প ভ'},
  {v: 'OPEN_A_AA', bn: 'খোলা', ex: 'আ অ'},
  {v: 'WIDE_I_EE', bn: 'চওড়া', ex: 'ই ঈ'},
  {v: 'MID_E', bn: 'মাঝারি', ex: 'এ অ্যা'},
  {v: 'ROUND_O_U', bn: 'গোল', ex: 'ও উ ঔ'},
  {v: 'FV', bn: 'দাঁত-ঠোঁট', ex: 'ফ (f/v)'},
  {v: 'TONGUE_ALVEOLAR', bn: 'জিভ', ex: 'ত দ ন ল র স'},
];
export const MouthChart: React.FC = () => {
  const rows: CharacterDef[] = [MITHU, REHANA, CLASS_SIR];
  return (
    <Sheet title="ঠোঁট মেলানো — মুখের আকার" subtitle="Viseme / mouth chart (driven by measured audio, on-screen speakers only)" code="CD-M">
      {rows.map((d, r) => {
        const H = charHeight(d);
        const sc = 205 / (H / d.heads);
        return (
          <g key={d.id}>
            <Label x={70} y={210 + r * 300} text={d.nameBn} size={28} weight={700} anchor="start" />
            {VIS.map((v, i) => {
              const cx = 330 + i * 200;
              const top = 120 + r * 300;
              return (
                <g key={v.v}>
                  <clipPath id={`mc${r}_${i}`}>
                    <rect x={cx - 92} y={top} width={184} height={230} rx={14} />
                  </clipPath>
                  <rect x={cx - 92} y={top} width={184} height={230} rx={14} fill="#fbf6ea" stroke="#d6c7ab" strokeWidth={2} />
                  <g clipPath={`url(#mc${r}_${i})`}>
                    <Character def={d} x={cx} y={headY(d, top + 120, sc)} scale={sc} turn={0} pose={POSES.stand} expr="neutral" mouth={v.v} shadow={false} />
                  </g>
                  {r === 0 ? <Label x={cx} y={top - 6 + 0} text="" /> : null}
                  {r === 2 ? (
                    <g>
                      <Label x={cx} y={top + 268} text={v.bn} size={22} weight={700} />
                      <Label x={cx} y={top + 292} text={v.ex} size={17} color="#7a6a5e" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
    </Sheet>
  );
};

/* ---------- Pose sheet ---------- */
export const PoseSheet: React.FC = () => {
  const g = 590;
  return (
    <Sheet title="ভঙ্গি ও শরীরী ভাষা" subtitle="Pose sheet · personality & body language" code="CD-P">
      <line x1={40} y1={g} x2={1880} y2={g} stroke="#c9b9a0" strokeWidth={2} />
      <Character def={MITHU} x={200} y={g} scale={0.88} turn={70} pose={{...POSES.runA}} expr="worried" />
      <Label x={200} y={g + 34} text="দেরিতে দৌড়" size={20} weight={700} />
      <Character def={MITHU} outfit="shop" x={380} y={g} scale={0.88} turn={40} pose={POSES.carryKettle} expr="determined" holdR={<Kettle s={0.55} y={-6} />} />
      <Label x={380} y={g + 34} text="কেটলি হাতে" size={20} weight={700} />
      <Character def={MITHU} x={600} y={g} scale={0.88} turn={-15} pose={POSES.headDown} expr="ashamed" />
      <Label x={600} y={g + 34} text="মাথা নিচু" size={20} weight={700} />
      <Character def={MITHU} outfit="clean" x={810} y={g} scale={0.88} turn={10} pose={POSES.strap} expr="happy" lacesTied />
      <Label x={810} y={g + 34} text="ফিরে আসা" size={20} weight={700} />
      <Character def={MITHU} outfit="shop" x={1030} y={g} scale={0.88} turn={25} pose={POSES.wipeEyes} expr="tired" blisters />
      <Label x={1030} y={g + 34} text="ক্লান্ত চোখ মোছা" size={20} weight={700} />

      <Character def={REHANA} x={1260} y={g} scale={0.8} turn={-30} pose={POSES.explain} expr="worried" />
      <Label x={1260} y={g + 34} text="রেহানা — অনুরোধ" size={20} weight={700} />
      <Character def={REHANA} outfit="meeting" x={1480} y={g} scale={0.8} turn={20} pose={POSES.wipeEyes} expr="proud" />
      <Label x={1480} y={g + 34} text="রেহানা — গর্বের কান্না" size={20} weight={700} />
      <Character def={CLASS_SIR} x={1730} y={g} scale={0.8} turn={-25} pose={POSES.handsHip} expr="stern" />
      <Label x={1720} y={g + 34} text="স্যার — কড়া" size={20} weight={700} />

      <line x1={40} y1={1010} x2={1880} y2={1010} stroke="#c9b9a0" strokeWidth={2} />
      <Character def={CLASS_SIR} x={170} y={1010} scale={0.5} turn={20} pose={POSES.armsCrossed} expr="worried" />
      <Label x={170} y={1036} text="স্যার — চিন্তা" size={16} weight={700} />
      <Character def={HEAD_SIR} x={380} y={1010} scale={0.5} turn={-15} pose={POSES.explain} expr="gentle" />
      <Label x={380} y={1036} text="হেডস্যার" size={16} weight={700} />
      <Character def={HASHEM} x={600} y={1010} scale={0.5} turn={30} pose={POSES.palmsOpen} expr="gentle" />
      <Label x={600} y={1036} text="হাসেম চাচা — বোঝানো" size={16} weight={700} />
      <Character def={NAIM} x={830} y={1010} scale={0.5} turn={45} pose={POSES.carryKettle} expr="neutral" holdR={<Kettle s={0.42} y={-4} />} />
      <Label x={830} y={1036} text="নাঈম — কাজে" size={16} weight={700} />
      <Character def={SUMON} x={1040} y={1010} scale={0.56} turn={-10} pose={POSES.strap} expr="embarrassed" />
      <Label x={1040} y={1036} text="সুমন — সংকোচ" size={16} weight={700} />
      <Character def={MOU} x={1230} y={1010} scale={0.56} turn={15} pose={POSES.stand} expr="tired" />
      <Label x={1230} y={1036} text="মৌ — অসুস্থ" size={16} weight={700} />
      <Character def={TEACHER2} x={1430} y={1010} scale={0.5} turn={-20} pose={POSES.holdFront} expr="neutral" holdR={<Book kind="register" s={0.4} y={10} />} />
      <Label x={1430} y={1036} text="দ্বিতীয় শিক্ষক" size={16} weight={700} />
      <Character def={CUSTOMER_A} x={1630} y={1010} scale={0.5} turn={35} pose={POSES.standRelaxed} expr="neutral" />
      <Label x={1630} y={1036} text="ড্রাইভার" size={16} weight={700} />
      <Character def={CUSTOMER_B} x={1800} y={1010} scale={0.5} turn={-35} pose={POSES.handsHip} expr="happy" />
      <Label x={1800} y={1036} text="হেলপার" size={16} weight={700} />
    </Sheet>
  );
};

/* ---------- Props & continuity details ---------- */
export const PropSheet: React.FC = () => (
  <Sheet title="গুরুত্বপূর্ণ প্রপস ও ধারাবাহিকতা" subtitle="Key props & continuity details" code="CD-X">
    <Label x={80} y={150} text="ঠিক তিনটি অ্যালুমিনিয়াম কেটলি · exactly 3 kettles" size={22} weight={700} anchor="start" />
    <Kettle x={150} y={220} s={1.1} steam={0.8} soot={0.8} />
    <Kettle x={330} y={232} s={0.98} dent={1} soot={0.5} />
    <Kettle x={500} y={240} s={0.9} soot={0.3} />
    <Stove x={330} y={520} />
    <Label x={330} y={560} text="মাটির/ইটের চুলা" size={18} anchor="middle" />

    <Label x={720} y={150} text="কাচের বিস্কুটের বয়াম · cup · নীল কলম" size={22} weight={700} anchor="start" />
    <BiscuitJar x={790} y={420} s={1.4} />
    <TeaCup x={990} y={420} s={1.4} steam={0.8} />
    <TeaCup x={1130} y={420} s={1.4} tea="milk" />
    <Pen x={1250} y={330} s={1.4} rot={20} />

    <Label x={1380} y={150} text="চারটি আলাদা খাতা · 4 distinct books" size={22} weight={700} anchor="start" />
    <Book kind="credit" x={1450} y={300} s={1.0} />
    <Book kind="maths" x={1600} y={300} s={1.0} />
    <Book kind="personal" x={1740} y={300} s={1.0} />
    <Book kind="register" x={1600} y={500} s={0.9} rot={-4} />

    <Label x={80} y={640} text="হাজিরা খাতা: শুরুতে লাল 'দেরি' → শেষে কালো 'উপস্থিত'" size={22} weight={700} anchor="start" />
    <RegisterRow x={80} y={670} name="মিঠু" marks={['late', 'late', 'late', 'blank', 'late', 'late']} w={760} />
    <RegisterRow x={80} y={730} name="মিঠু" marks={['present', 'present', 'present', 'present', 'present', 'present']} w={760} />

    <Label x={960} y={640} text="রেহানার স্যান্ডেল: পুরোনো → নতুন" size={22} weight={700} anchor="start" />
    <SandalPair x={1040} y={800} s={1.0} />
    <SandalPair x={1260} y={800} s={1.0} isNew />
    <Label x={1040} y={900} text="পুরোনো" size={18} />
    <Label x={1260} y={900} text="নতুন" size={18} />

    <Label x={1440} y={640} text="জুতার ফিতা · ডান হাতে ফোসকা" size={22} weight={700} anchor="start" />
    <g>
      <Character def={MITHU} x={1520} y={1000} scale={0.55} turn={0} pose={POSES.stand} expr="neutral" />
      <Character def={MITHU} outfit="clean" x={1640} y={1000} scale={0.55} turn={0} pose={POSES.stand} expr="happy" lacesTied />
      <Label x={1520} y={1036} text="ফিতা খোলা" size={15} />
      <Label x={1640} y={1036} text="ফিতা বাঁধা (শেষে)" size={15} />
      <Character def={MITHU} outfit="shop" x={1790} y={1000} scale={0.55} turn={0} pose={POSES.palmsOpen} expr="tired" blisters />
      <Label x={1790} y={1036} text="ফোসকা (ডান হাত)" size={15} />
    </g>
  </Sheet>
);

export const MinorCast: React.FC = () => {
  const list: CharacterDef[] = [NARRATOR_MOTHER, CUSTOMER_A, CUSTOMER_B, TEACHER2, SUMON];
  return (
    <Sheet title="অন্যান্য চরিত্র — সামনে / তিন-চতুর্থাংশ / পাশ" subtitle="Secondary cast turnarounds" code="CD-S">
      <line x1={40} y1={900} x2={1880} y2={900} stroke={INK} strokeWidth={2.5} />
      {list.map((d, i) => {
        const x0 = 110 + i * 370;
        return (
          <g key={d.id}>
            <Character def={d} x={x0} y={900} scale={0.95} turn={0} pose={POSES.stand} expr="neutral" />
            <Character def={d} x={x0 + 110} y={900} scale={0.95} turn={35} pose={POSES.stand} expr="neutral" />
            <Character def={d} x={x0 + 215} y={900} scale={0.95} turn={90} pose={POSES.stand} expr="neutral" />
            <Label x={x0 + 105} y={950} text={d.nameBn} size={24} weight={700} />
            <Label x={x0 + 105} y={978} text={d.outfits[d.defaultOutfit].label} size={16} color="#7a6a5e" />
          </g>
        );
      })}
    </Sheet>
  );
};
