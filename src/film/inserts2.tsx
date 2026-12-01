import React from 'react';
import {INK, FONT_BN, PALETTE} from '../design/tokens';
import {DeskTop, PaperPage, Hand} from '../design/Inserts';
import {Kettle, TeaCup, BiscuitJar, Book, Pen, Stove} from '../props/Props';
import {PlasterWall, WoodPlanks, BrickWall} from '../env/textures';
import {shade} from '../utils/geom';

// Additional full-frame inserts for evidence/props beats. Text/numbers come only from the script
// and storyboard. Each takes a 0..1 progress `p` so the shot can animate it deterministically.

const T: React.FC<{x: number; y: number; s: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode}> = ({x, y, s, c = '#1f2a5a', w = 500, a = 'start', o = 1, children}) => (
  <text x={x} y={y} fontFamily={FONT_BN} fontSize={s} fontWeight={w} fill={c} textAnchor={a} opacity={o}>
    {children}
  </text>
);
/** Left-to-right wipe reveal for handwritten text. */
const Reveal: React.FC<{id: string; x: number; y: number; w: number; h: number; p: number; children: React.ReactNode}> = ({id, x, y, w, h, p, children}) => (
  <g>
    <clipPath id={id}>
      <rect x={x} y={y} width={w * Math.max(0, Math.min(1, p))} height={h} />
    </clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

export const ClockInsert: React.FC<{h: number; m: number; rain?: boolean}> = ({h, m, rain}) => {
  const ma = (m / 60) * 360;
  const ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  return (
    <g>
      <PlasterWall x={0} y={0} w={1920} h={1080} color={rain ? '#d6d4c8' : '#ece2c8'} seed={9} damp={0.12} chips={0} />
      <circle cx={960} cy={540} r={330} fill="#000" opacity={0.12} transform="translate(14 18)" />
      <circle cx={960} cy={540} r={330} fill="#b8332c" stroke={INK} strokeWidth={6} />
      <circle cx={960} cy={540} r={290} fill="#fbf7ec" stroke={INK} strokeWidth={4} />
      {Array.from({length: 60}).map((_, i) => {
        const a = (i / 60) * Math.PI * 2;
        const r0 = i % 5 === 0 ? 245 : 268;
        return <line key={i} x1={960 + Math.sin(a) * r0} y1={540 - Math.cos(a) * r0} x2={960 + Math.sin(a) * 282} y2={540 - Math.cos(a) * 282} stroke={INK} strokeWidth={i % 5 === 0 ? 8 : 3} />;
      })}
      {['১২', '৩', '৬', '৯'].map((n, i) => (
        <T key={n} x={960 + Math.sin((i * Math.PI) / 2) * 200} y={540 - Math.cos((i * Math.PI) / 2) * 200 + 24} s={68} w={700} c={INK} a="middle">
          {n}
        </T>
      ))}
      <line x1={960} y1={540} x2={960 + Math.sin((ha * Math.PI) / 180) * 160} y2={540 - Math.cos((ha * Math.PI) / 180) * 160} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <line x1={960} y1={540} x2={960 + Math.sin((ma * Math.PI) / 180) * 240} y2={540 - Math.cos((ma * Math.PI) / 180) * 240} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={960} cy={540} r={18} fill={PALETTE.redInk} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** Copybook page with a title and handwritten lines; `p` reveals lines in order. */
export const NotebookInsert: React.FC<{title?: string; lines: string[]; p?: number; ticks?: boolean; finger?: number; color?: string; rot?: number; uid: string; sums?: boolean; noDesk?: boolean}> = ({title, lines, p = 1, ticks, finger, color = '#1f2a5a', rot = -1.5, uid, sums, noDesk}) => {
  const n = lines.length;
  return (
    <g>
      {noDesk ? null : <DeskTop />}
      <PaperPage x={300} y={70} w={1320} h={940} ruled={100} rot={rot}>
        {title ? (
          <T x={960} y={170} s={56} w={700} c={color} a="middle">
            {title}
          </T>
        ) : null}
        {lines.map((l, i) => {
          const pi = Math.max(0, Math.min(1, p * n - i));
          return (
            <Reveal key={i} id={`nb${uid}${i}`} x={420} y={210 + i * 100} w={1150} h={100} p={pi}>
              {l === '~' ? (
                // abstract handwritten working (no legible/invented numbers)
                <path
                  d={`M440,${270 + i * 100} ${Array.from({length: 9}, (_, k) => `q22,${-18 - ((i * 7 + k * 5) % 9)} 44,0 t${30 + ((i * 3 + k * 11) % 26)},0 m${18 + ((k * 7 + i) % 14)},0`).join(' ')}`}
                  stroke={color}
                  strokeWidth={5}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.8}
                />
              ) : (
                <T x={430} y={280 + i * 100} s={sums ? 54 : 50} c={color}>
                  {l}
                </T>
              )}
              {ticks ? <path d={`M1480,${262 + i * 100} l14,16 l30,-34`} stroke={PALETTE.redInk} strokeWidth={6} fill="none" /> : null}
            </Reveal>
          );
        })}
      </PaperPage>
      {finger !== undefined ? <Hand x={1300} y={300 + finger * 100} s={1.1} rot={-60} sleeve="#f4f2ec" skin="#a8714a" /> : null}
    </g>
  );
};

/** Result sheet – only the facts in the script: maths 92 with missed exams, later maths 96 and 3rd place. */
export const ResultInsert: React.FC<{later?: boolean; p?: number}> = ({later, p = 1}) => {
  const rows: [string, string, string][] = later
    ? [
        ['বাংলা', '✓', '#1d1b1f'],
        ['ইংরেজি', '✓', '#1d1b1f'],
        ['গণিত', '৯৬', '#1d1b1f'],
        ['বিজ্ঞান', '✓', '#1d1b1f'],
      ]
    : [
        ['বাংলা', 'অনুপস্থিত', PALETTE.redInk],
        ['গণিত', '৯২', '#1d1b1f'],
        ['বিজ্ঞান', 'অনুপস্থিত', PALETTE.redInk],
      ];
  return (
    <g>
      <DeskTop color="#7a5a3c" />
      <rect x={430} y={60} width={1060} height={960} fill="#000" opacity={0.15} transform="translate(14 16)" />
      <rect x={430} y={60} width={1060} height={960} fill="#fbf8ee" stroke={INK} strokeWidth={4} />
      <T x={960} y={170} s={60} w={700} c="#1d1b1f" a="middle">
        ফলাফল
      </T>
      <T x={960} y={240} s={40} c="#5a4a40" a="middle">
        নাম: মিঠু
      </T>
      <line x1={500} y1={280} x2={1420} y2={280} stroke={INK} strokeWidth={3} />
      {rows.map(([a, b, c], i) => {
        const hi = a === 'গণিত';
        return (
          <g key={a} opacity={Math.max(0, Math.min(1, p * rows.length - i + 0.6))}>
            {hi ? <rect x={500} y={300 + i * 120} width={920} height={100} fill="#f4e9b8" opacity={0.7} /> : null}
            <T x={540} y={370 + i * 120} s={54} c="#1d1b1f">
              {a}
            </T>
            <T x={1380} y={370 + i * 120} s={hi ? 70 : 50} w={hi ? 700 : 500} c={c} a="end">
              {b}
            </T>
            <line x1={500} y1={400 + i * 120} x2={1420} y2={400 + i * 120} stroke="#cfc6b4" strokeWidth={2} />
          </g>
        );
      })}
      {later ? (
        <g opacity={Math.max(0, Math.min(1, p * 5 - 4))}>
          <T x={540} y={930} s={50} c="#1d1b1f">
            মেধাস্থান
          </T>
          <T x={1380} y={930} s={66} w={700} c="#1f5e3a" a="end">
            তৃতীয়
          </T>
        </g>
      ) : null}
    </g>
  );
};

/** First page of the new ledger with the W05 pledge (script verbatim). */
export const PledgeInsert: React.FC<{p: number; uid: string}> = ({p, uid}) => (
  <g>
    <DeskTop color="#6e5338" />
    <rect x={330} y={90} width={1260} height={900} fill="#2f6d5a" stroke={INK} strokeWidth={4} rx={8} />
    <PaperPage x={370} y={120} w={1180} h={840} ruled={110} margin={false} color="#fdfaf0">
      <Reveal id={`pl${uid}`} x={420} y={420} w={1100} h={160} p={p}>
        <T x={960} y={530} s={74} w={600} c="#1f2a5a" a="middle">
          আম্মা আর ভোর চারটায় উঠবো না।
        </T>
      </Reveal>
    </PaperPage>
    <Hand x={1500} y={800} s={1.2} rot={-70} sleeve="#fbfaf6" skin="#b07a52" />
  </g>
);

/** Head teacher's glasses being set down on the meeting table. `p` 0..1 = lowering → resting. */
export const GlassesInsert: React.FC<{p: number}> = ({p}) => {
  const y = 470 + 140 * Math.min(1, p * 1.3);
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#2f6d6a" />
      {Array.from({length: 30}).map((_, i) => (
        <line key={i} x1={0} y1={i * 38} x2={1920} y2={i * 38 + 20} stroke="#25534f" strokeWidth={3} />
      ))}
      <ellipse cx={960} cy={y + 150} rx={380} ry={40} fill="#000" opacity={0.18 * Math.min(1, p * 1.3)} />
      <g transform={`translate(960 ${y})`}>
        <circle cx={-170} cy={0} r={130} fill="#dfe8ea" opacity={0.35} stroke="#2a2420" strokeWidth={16} />
        <circle cx={170} cy={0} r={130} fill="#dfe8ea" opacity={0.35} stroke="#2a2420" strokeWidth={16} />
        <path d="M-45,-10 q45,-36 90,0" stroke="#2a2420" strokeWidth={14} fill="none" />
        <path d="M-300,-20 l-120,-50 M300,-20 l120,-50" stroke="#2a2420" strokeWidth={12} />
        <path d="M-210,-60 q30,-20 60,-10" stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" />
      </g>
      {/* M5: the hand lifts away and leaves the frame smoothly (no one-frame vanish) */}
      {p < 0.95 ? <Hand x={1260 + (p > 0.6 ? ((p - 0.6) / 0.35) ** 2 * 500 : 0)} y={y - 40 - (p > 0.6 ? ((p - 0.6) / 0.35) ** 2 * 1100 : 0)} s={1.3} rot={-100} sleeve="#ece3cf" skin="#a77653" /> : null}
    </g>
  );
};

/** Spoon with one spoon of sugar over the teacher's cup. */
export const SpoonInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <WoodPlanks x={0} y={0} w={1920} h={1080} color="#6e4a2c" plank={140} seed={21} wear={0.7} />
    <BrickWall x={0} y={0} w={1920} h={430} color="#9a5a42" bh={40} soot={0.2} />
    <TeaCup x={1000} y={780} s={5.2} tea="milk" steam={0.6} />
    <g transform={`translate(${900 - 120 * (1 - p)} ${430 + 80 * p}) rotate(${-14 + 30 * p})`}>
      <rect x={-300} y={-10} width={300} height={20} rx={10} fill="#c9ccd0" stroke={INK} strokeWidth={4} />
      <ellipse cx={30} cy={0} rx={60} ry={34} fill="#d6d9dd" stroke={INK} strokeWidth={4} />
      {p < 0.8 ? <ellipse cx={30} cy={-12} rx={46} ry={20} fill="#fbfbf6" stroke="#bdbab0" strokeWidth={2} /> : null}
    </g>
    {p >= 0.8 ? Array.from({length: 14}).map((_, i) => <circle key={i} cx={940 + ((i * 37) % 120)} cy={560 + ((i * 53) % 60) + (p - 0.8) * 300} r={6} fill="#fbfbf6" />) : null}
  </g>
);

/** 4:00–8:30 duty split graphic (Naim) and first bell 8:55 – storyboard facts only. */
export const ScheduleInsert: React.FC<{p: number}> = ({p}) => {
  const clock = (cx: number, h: number, m: number, label: string, sub: string, o: number) => {
    const ma = (m / 60) * Math.PI * 2;
    const ha = ((h % 12) / 12 + m / 720) * Math.PI * 2;
    return (
      <g opacity={o}>
        <circle cx={cx} cy={470} r={170} fill="#fbf7ec" stroke={INK} strokeWidth={6} />
        <line x1={cx} y1={470} x2={cx + Math.sin(ha) * 90} y2={470 - Math.cos(ha) * 90} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <line x1={cx} y1={470} x2={cx + Math.sin(ma) * 135} y2={470 - Math.cos(ma) * 135} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={cx} cy={470} r={12} fill={INK} />
        <T x={cx} y={720} s={64} w={700} c="#2a1d18" a="middle">
          {label}
        </T>
        <T x={cx} y={790} s={40} c="#5a4a40" a="middle">
          {sub}
        </T>
      </g>
    );
  };
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#efe6cf" />
      <rect x={380} y={455} width={1160 * Math.min(1, p * 1.6)} height={30} fill="#d8a24a" opacity={0.8} />
      {clock(380, 4, 0, '৪:০০', 'নাঈম দোকান খোলে', 1)}
      {clock(960, 8, 30, '৮:৩০', 'নাঈমের কাজ শেষ', Math.min(1, p * 2.2))}
      {clock(1540, 8, 55, '৮:৫৫', 'প্রথম ঘণ্টা — মিঠু স্কুলে', Math.max(0, Math.min(1, p * 2.2 - 1)))}
    </g>
  );
};

/** Wage handed to Naim; ledger gets a new wage column. Notes have no readable value. */
export const MoneyInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <DeskTop color="#6e5338" />
    <PaperPage x={980} y={140} w={760} h={820} ruled={80} margin={false}>
      <T x={1040} y={210} s={44} w={700} c="#1f2a5a">
        হিসাব
      </T>
      <line x1={1540} y1={150} x2={1540} y2={950} stroke="#1f2a5a" strokeWidth={3} opacity={Math.min(1, p * 2)} />
      <T x={1640} y={210} s={40} w={700} c="#1f2a5a" a="middle" o={Math.min(1, p * 2)}>
        মজুরি
      </T>
    </PaperPage>
    <g transform={`translate(${520 + 160 * p} 560) rotate(${-8 + 6 * p})`}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 14} ${-i * 10})`}>
          <rect x={-200} y={-90} width={400} height={180} rx={8} fill="#8fb38a" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={0} rx={60} ry={60} fill="#a7c4a0" stroke="#5f7f5a" strokeWidth={3} />
          <rect x={-180} y={-70} width={60} height={140} fill="#7da078" opacity={0.6} />
        </g>
      ))}
    </g>
    <Hand x={420 + 160 * p} y={660} s={1.25} rot={-90} sleeve="#9fb6cf" skin="#9c6844" />
    <Hand x={900} y={700} s={1.25} rot={90 - 20 * p} sleeve="#6f8a6a" skin="#a06a45" />
  </g>
);

/** Books, copybooks and a folded uniform placed on the table by the head teacher. */
export const KitInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#2f6d6a" />
    {Array.from({length: 30}).map((_, i) => (
      <line key={i} x1={0} y1={i * 38} x2={1920} y2={i * 38 + 20} stroke="#25534f" strokeWidth={3} />
    ))}
    <g opacity={Math.min(1, p * 3)}>
      <Book kind="maths" x={620} y={560} s={2.6} rot={-6} worn={0} />
    </g>
    <g opacity={Math.max(0, Math.min(1, p * 3 - 0.8))}>
      <rect x={860} y={380} width={300} height={400} fill="#c94f3d" stroke={INK} strokeWidth={4} rx={8} transform="rotate(4 1010 580)" />
      <rect x={890} y={420} width={240} height={60} fill="#f3ead6" stroke={INK} strokeWidth={2} transform="rotate(4 1010 580)" />
    </g>
    <g opacity={Math.max(0, Math.min(1, p * 3 - 1.6))}>
      <rect x={1240} y={430} width={420} height={300} rx={14} fill="#fbfaf6" stroke={INK} strokeWidth={4} />
      <path d="M1240,520 L1660,520 M1450,430 L1450,520" stroke="#cfcac0" strokeWidth={4} />
      <rect x={1240} y={700} width={420} height={60} rx={10} fill="#1f3b63" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

/** Stove ignition close-up. f = local frame for flicker; p = flame growth. */
export const StoveInsert: React.FC<{p: number; f: number}> = ({p, f}) => (
  <g>
    <BrickWall x={0} y={0} w={1920} h={1080} color="#5a3428" bh={46} soot={0.8} />
    <rect x={0} y={0} width={1920} height={1080} fill="#1a2550" opacity={0.55} />
    <g transform="translate(960 900) scale(4.2)">
      <Stove x={0} y={0} glow={0.2 + 0.8 * p} />
    </g>
    {Array.from({length: 7}).map((_, i) => {
      const h = (60 + ((i * 31) % 40)) * p * (1 + 0.15 * Math.sin((f + i * 5) / 2.3));
      return <path key={i} d={`M${880 + i * 26},700 q${-8},${-h / 2} 0,${-h} q8,${h / 2} 0,${h}Z`} fill={i % 2 ? '#ffb347' : '#ffd36b'} opacity={0.9} />;
    })}
    <circle cx={960} cy={640} r={420 * (0.4 + p)} fill="url(#amberGlow)" opacity={0.8 * p} style={{mixBlendMode: 'screen'}} />
    <Hand x={1260} y={760 - 40 * p} s={1.3} rot={-80} sleeve="#b9a36a" skin="#b07a52" />
  </g>
);

/** Milk on the boil and tea leaves measured. */
export const MilkInsert: React.FC<{p: number; f: number}> = ({p, f}) => {
  // m7: true side view (same perspective as the wall) — milk pan on the clay stove; then the spoon measures tea leaves into it
  const tilt = Math.min(1, Math.max(0, (p - 0.25) / 0.35)); // spoon tips over the pan
  const fall = Math.max(0, p - 0.45);
  const foam = 0.5 + 0.5 * Math.sin(f / 9);
  return (
    <g>
      <BrickWall x={0} y={0} w={1920} h={1080} color="#7a4636" bh={46} soot={0.5} />
      <rect x={0} y={0} width={1920} height={1080} fill="#ffb27a" opacity={0.1} />
      {/* counter */}
      <rect x={0} y={900} width={1920} height={180} fill="#6e4a2c" stroke={INK} strokeWidth={5} />
      {/* clay stove (chula) with fire */}
      <path d="M560,900 L620,640 L1240,640 L1300,900 Z" fill="#b5703f" stroke={INK} strokeWidth={6} />
      <path d="M800,900 q130,-170 260,0 Z" fill="#2a1a12" stroke={INK} strokeWidth={5} />
      <ellipse cx={930} cy={860} rx={95} ry={40} fill="#ffb347" opacity={0.85 + 0.15 * Math.sin(f / 4)} />
      <path d={`M880,880 q20,${-60 - 10 * Math.sin(f / 3)} 40,-90 q10,40 30,70 q20,-50 30,-80 q14,60 20,100 Z`} fill="#ffd36b" opacity={0.9} />
      {/* aluminium pan (side view) */}
      <path d="M640,420 L670,640 Q930,690 1190,640 L1220,420 Z" fill="#c9ccd0" stroke={INK} strokeWidth={6} />
      <path d="M690,470 L700,620" stroke="#e8eaec" strokeWidth={10} opacity={0.6} />
      <rect x={1215} y={448} width={330} height={26} rx={13} fill="#8a8f95" stroke={INK} strokeWidth={5} />
      <ellipse cx={930} cy={420} rx={292} ry={44} fill="#aab0b6" stroke={INK} strokeWidth={6} />
      {/* milk at the boil: foam rising just above the rim */}
      <ellipse cx={930} cy={418 - 6 * foam} rx={270} ry={34} fill="#f6f1e4" />
      {Array.from({length: 10}).map((_, i) => (
        <circle key={i} cx={690 + i * 53} cy={408 - 8 * foam + Math.sin(i * 1.9) * 8} r={(12 + (i % 3) * 6) * (0.6 + 0.4 * Math.abs(Math.sin((f + i * 9) / 7)))} fill="#fffdf6" stroke="#e5ddc8" strokeWidth={2} />
      ))}
      <g opacity={0.45}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${780 + i * 150},360 q-30,-80 0,-150 q30,-70 0,-140`} stroke="#fff" strokeWidth={14} fill="none" opacity={0.4 + 0.2 * Math.sin((f + i * 20) / 15)} />
        ))}
      </g>
      {/* tea-leaf spoon from the upper right, tipping over the pan */}
      {p > 0 ? (
        <g transform={`translate(${1500 - 420 * Math.min(1, p * 2.2)} ${170 + 90 * Math.min(1, p * 2.2)}) rotate(${-8 - 38 * tilt})`}>
          <rect x={0} y={-12} width={330} height={24} rx={12} fill="#c9ccd0" stroke={INK} strokeWidth={4} />
          <ellipse cx={-14} cy={0} rx={60} ry={34} fill="#d6d9dd" stroke={INK} strokeWidth={4} />
          <ellipse cx={-14} cy={-8} rx={46} ry={18 * (1 - 0.7 * tilt)} fill="#4a2d1c" />
        </g>
      ) : null}
      {/* leaves falling into the milk */}
      {fall > 0
        ? Array.from({length: 14}).map((_, i) => {
            const t = (fall * 3.2 - i * 0.06) % 1;
            if (t < 0 || fall * 3.2 - i * 0.06 < 0) return null;
            const x0 = 1040 + ((i * 37) % 60) - 30;
            return <circle key={i} cx={x0 - 30 * t} cy={300 + 110 * t} r={4 + (i % 3)} fill="#3d2414" opacity={t < 0.95 ? 0.95 : 0} />;
          })
        : null}
      {/* leaves already floating on the milk */}
      {Array.from({length: Math.floor(Math.min(1, fall * 3) * 12)}).map((_, i) => (
        <circle key={`fl${i}`} cx={980 + ((i * 53) % 140) - 70} cy={412 + ((i * 29) % 16)} r={4} fill="#5a3520" opacity={0.85} />
      ))}
    </g>
  );
};

/** Biscuit jar: a hand straightens a biscuit and settles the lid. */
export const JarInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <BrickWall x={0} y={0} w={1920} h={1080} color="#9a5a42" bh={46} soot={0.3} />
    <rect x={0} y={760} width={1920} height={320} fill="#6e4a2c" stroke={INK} strokeWidth={4} />
    <g transform="translate(960 770) scale(5.5)">
      <BiscuitJar x={0} y={0} fill={0.8} />
    </g>
    <g transform={`translate(${1200 - 120 * Math.min(1, p * 2)} ${200 + 40 * p})`}>
      <Hand x={0} y={0} s={1.3} rot={-150} sleeve="#b9a36a" skin="#b07a52" />
    </g>
  </g>
);

/** Credit ledger: columns with ticks; names left as soft bars (none invented). */
export const CreditInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <DeskTop color="#6e5338" />
    <PaperPage x={340} y={90} w={1240} h={900} ruled={80} margin={false} color="#f6efd9">
      <T x={400} y={170} s={46} w={700} c="#5a2a20">
        বাকির খাতা
      </T>
      <line x1={1200} y1={100} x2={1200} y2={980} stroke="#b04a3a" strokeWidth={3} />
      <line x1={1380} y1={100} x2={1380} y2={980} stroke="#b04a3a" strokeWidth={3} />
      {Array.from({length: 9}).map((_, i) => (
        <g key={i}>
          <rect x={400} y={232 + i * 80} width={260 + ((i * 53) % 260)} height={16} rx={8} fill="#5a4a40" opacity={0.35} />
          {i < Math.round(p * 9) ? <path d={`M1270,${240 + i * 80} l12,14 l26,-30`} stroke="#1f2a5a" strokeWidth={5} fill="none" /> : null}
        </g>
      ))}
    </PaperPage>
    <g transform={`translate(1300 ${240 + p * 640}) rotate(-35)`}>
      <Pen x={0} y={-70} s={2.4} />
    </g>
  </g>
);

/** Hands washing a cup in a basin (water source unbranded). */
export const WashInsert: React.FC<{f: number}> = ({f}) => {
  const a = Math.sin(f / 5) * 18;
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#56606a" />
      <ellipse cx={960} cy={760} rx={620} ry={220} fill="#9aa3a8" stroke={INK} strokeWidth={6} />
      <ellipse cx={960} cy={740} rx={560} ry={180} fill="#6d8590" />
      {Array.from({length: 10}).map((_, i) => (
        <ellipse key={i} cx={620 + i * 70} cy={720 + Math.sin(f / 6 + i) * 20} rx={40} ry={6} fill="#dfe8ec" opacity={0.5} />
      ))}
      <g transform={`translate(960 640) rotate(${a})`}>
        <TeaCup x={0} y={0} s={4.6} />
      </g>
      <Hand x={1180} y={600} s={1.3} rot={-120 + a} sleeve="#b9a36a" skin="#b07a52" />
      <Hand x={740} y={620} s={1.3} rot={120 + a} sleeve="#b9a36a" skin="#b07a52" />
    </g>
  );
};

/** Two hands, one with a kettle, one reaching for a cup; a third task (dirty cups) waits. */
export const TwoHandsInsert: React.FC<{f: number}> = ({f}) => (
  <g>
    <BrickWall x={0} y={0} w={1920} h={560} color="#9a5a42" bh={46} soot={0.3} />
    <rect x={0} y={560} width={1920} height={520} fill="#6e4a2c" stroke={INK} strokeWidth={4} />
    <g transform={`translate(560 ${300 + Math.sin(f / 18) * 10}) scale(3.4)`}>
      <Kettle x={0} y={0} steam={0.6} />
    </g>
    <Hand x={600} y={280} s={1.3} rot={180} sleeve="#7f97a8" skin="#a8714a" />
    {[0, 1, 2].map((i) => (
      <TeaCup key={i} x={1180 + i * 150} y={720} s={2.6} tea={i ? 'milk' : 'red'} />
    ))}
    <Hand x={1260 + Math.sin(f / 14) * 30} y={560} s={1.3} rot={-160} sleeve="#7f97a8" skin="#a8714a" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${1500 + i * 70} ${900 - i * 8}) rotate(${i * 7})`} opacity={0.85}>
        <TeaCup x={0} y={0} s={2.2} tea="milk" />
      </g>
    ))}
  </g>
);

/** Book in front, ledger pushed to the side (hands only, top-down). */
export const BookLedgerInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <DeskTop color="#6e5338" />
    <g transform={`translate(${1250 + 260 * p} ${520 + 40 * p}) rotate(${8 + 8 * p})`}>
      <Book kind="personal" x={0} y={0} s={3.2} />
    </g>
    <PaperPage x={420} y={180} w={760} h={720} ruled={70} margin={false}>
      <T x={470} y={260} s={44} w={700} c="#1f2a5a">
        গণিত
      </T>
      {['২৫০ × ৫ = ১২৫০', '২০০০ − ১২৫০ = ৭৫০'].map((l, i) => (
        <T key={i} x={480} y={360 + i * 90} s={46} c="#1f2a5a">
          {l}
        </T>
      ))}
    </PaperPage>
    <Hand x={860} y={880} s={1.2} rot={-10} sleeve="#fbfaf6" skin="#b07a52" />
    <Hand x={1400 + 260 * p} y={760} s={1.2} rot={-40} sleeve="#fbfaf6" skin="#b07a52" />
  </g>
);

export {shade};
