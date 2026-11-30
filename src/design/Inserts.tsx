import React from 'react';
import {INK, PALETTE, FONT_BN} from './tokens';
import {Floor, WoodPlanks} from '../env/textures';
import {Pen, TeaCup} from '../props/Props';
import {shade} from '../utils/geom';

// Full-frame (1920×1080) insert shots for evidence beats. Text content is taken verbatim from the
// script / storyboard (§4.3). No invented numbers.

const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; skin?: string; sleeve?: string}> = ({x, y, s = 1, rot = 0, skin = '#b07a52', sleeve = '#a9c7e3'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-40,40 C-60,0 -40,-40 0,-44 C40,-48 70,-20 64,20 C60,50 30,70 0,70 C-20,70 -34,60 -40,40Z" fill={skin} stroke={INK} strokeWidth={3} />
    <path d="M-30,-30 C-60,-50 -70,-80 -50,-90 C-30,-96 -14,-70 -4,-44" fill={skin} stroke={INK} strokeWidth={3} />
    <path d="M-10,62 L-30,260 L90,260 L70,52Z" fill={sleeve} stroke={INK} strokeWidth={3} />
    <path d="M10,-10 q10,8 24,4 M14,14 q12,6 24,0" stroke={shade(skin, -0.25)} strokeWidth={2} fill="none" />
  </g>
);

const InkPen: React.FC<{x: number; y: number; s: number; color: string}> = ({x, y, s, color}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-5} y={-60} width={10} height={110} rx={4} fill={color} stroke={INK} strokeWidth={2.5} />
    <path d="M-5,50 L0,64 L5,50Z" fill="#d8d8dc" stroke={INK} strokeWidth={2} />
    <rect x={-6} y={-64} width={12} height={20} rx={4} fill={shade(color, 0.3)} stroke={INK} strokeWidth={2} />
  </g>
);

const PaperPage: React.FC<{x: number; y: number; w: number; h: number; rot?: number; ruled?: number; margin?: boolean; children?: React.ReactNode; color?: string}> = ({x, y, w, h, rot = 0, ruled = 52, margin = true, children, color = '#fbf6e8'}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x + 14} y={y + 16} width={w} height={h} fill="#000" opacity={0.18} />
    <rect x={x} y={y} width={w} height={h} fill={color} stroke={INK} strokeWidth={3} />
    {Array.from({length: Math.floor((h - 90) / ruled)}).map((_, i) => (
      <line key={i} x1={x} y1={y + 90 + i * ruled} x2={x + w} y2={y + 90 + i * ruled} stroke="#a9c1d6" strokeWidth={2} />
    ))}
    {margin ? <line x1={x + 90} y1={y} x2={x + 90} y2={y + h} stroke="#d98a8a" strokeWidth={2.5} /> : null}
    {children}
  </g>
);

const DeskTop: React.FC<{color?: string}> = ({color = '#7f5532'}) => <WoodPlanks x={0} y={0} w={1920} h={1080} color={color} plank={120} seed={11} wear={0.7} />;

/** Attendance register close-up. `ink`: 'late' = red দেরি being written; 'present' = black উপস্থিত. */
export const RegisterInsert: React.FC<{ink: 'late' | 'present'; progress?: number}> = ({ink, progress = 1}) => {
  const rows = 9;
  const mithuRow = 4;
  const cols = 8;
  const cw = 120;
  const x0 = 520;
  const y0 = 230;
  return (
    <g>
      <DeskTop />
      <rect x={250} y={110} width={1420} height={900} fill="#2f4f3a" stroke={INK} strokeWidth={4} rx={10} />
      <PaperPage x={290} y={140} w={1340} h={840} ruled={72} margin={false}>
        <text x={330} y={200} fontFamily={FONT_BN} fontSize={40} fontWeight={700} fill="#2a1d18">
          হাজিরা খাতা
        </text>
        {Array.from({length: cols + 1}).map((_, c) => (
          <line key={c} x1={x0 + c * cw} y1={y0} x2={x0 + c * cw} y2={y0 + rows * 72} stroke="#9fb3c8" strokeWidth={2} />
        ))}
        {Array.from({length: rows}).map((_, r) => (
          <g key={r}>
            {r === mithuRow ? (
              <text x={330} y={y0 + r * 72 + 50} fontFamily={FONT_BN} fontSize={40} fontWeight={600} fill="#1d1b1f">
                মিঠু
              </text>
            ) : (
              <rect x={330} y={y0 + r * 72 + 28} width={130 + ((r * 37) % 50)} height={14} rx={7} fill="#7d7468" opacity={0.35} />
            )}
            {Array.from({length: cols}).map((__, c) => {
              const cx = x0 + c * cw + cw / 2;
              const cy = y0 + r * 72 + 48;
              if (r === mithuRow) {
                const filled = ink === 'late' ? c < 5 : c < 6;
                const isNew = ink === 'late' ? c === 5 : c === 6;
                if (filled) {
                  const late = ink === 'late' || c < 4;
                  return (
                    <text key={c} x={cx} y={cy} fontFamily={FONT_BN} fontSize={late ? 32 : 26} fontWeight={600} textAnchor="middle" fill={late ? PALETTE.redInk : PALETTE.blackInk} opacity={0.9}>
                      {late ? 'দেরি' : 'উপস্থিত'}
                    </text>
                  );
                }
                if (isNew) {
                  return (
                    <g key={c}>
                      <clipPath id={`regNew${ink}`}>
                        <rect x={cx - cw / 2} y={cy - 50} width={cw * progress} height={70} />
                      </clipPath>
                      <text x={cx} y={cy} fontFamily={FONT_BN} fontSize={ink === 'late' ? 34 : 28} fontWeight={700} textAnchor="middle" fill={ink === 'late' ? PALETTE.redInk : PALETTE.blackInk} clipPath={`url(#regNew${ink})`}>
                        {ink === 'late' ? 'দেরি' : 'উপস্থিত'}
                      </text>
                    </g>
                  );
                }
                return null;
              }
              return c < (ink === 'late' ? 6 : 7) ? <path key={c} d={`M${cx - 18},${cy - 10} l10,12 l24,-26`} stroke="#3a3a3a" strokeWidth={4} fill="none" opacity={0.55} /> : null;
            })}
          </g>
        ))}
        <rect x={300} y={y0 + mithuRow * 72} width={1320} height={72} fill={ink === 'late' ? '#f6d9d4' : '#e4ecd9'} opacity={0.35} />
      </PaperPage>
      {/* teacher's hand with pen at the new entry */}
      <g transform={`translate(${x0 + (ink === 'late' ? 5 : 6) * cw + cw * (0.3 + 0.6 * progress)} ${y0 + mithuRow * 72 + 40})`}>
        <g transform="rotate(-35)">
          <InkPen x={0} y={-60} s={2.2} color={ink === 'late' ? PALETTE.redInk : '#222'} />
        </g>
        <Hand x={60} y={20} s={1.1} rot={-30} sleeve="#a9c7e3" skin="#9c6b47" />
      </g>
    </g>
  );
};

/** Mithu's personal ledger, last page (storyboard §4.3 exact data). `highlight` = 0..4 line to push in on. */
export const LedgerInsert: React.FC<{reveal?: number; highlight?: number}> = ({reveal = 4, highlight = 3}) => {
  const lines: [string, string][] = [
    ['হাসপাতালের বাকি', '৬,৫০০ টাকা'],
    ['দোকানের মাল', '১,৮০০ টাকা'],
    ['মৌয়ের ওষুধ', '২২০ টাকা'],
    ['আম্মার জন্য নতুন স্যান্ডেল', '১৫০ টাকা'],
  ];
  return (
    <g>
      <DeskTop color="#6e5338" />
      <rect x={300} y={90} width={1320} height={920} fill="#c9b37a" stroke={INK} strokeWidth={4} rx={8} />
      <PaperPage x={340} y={120} w={1240} h={860} ruled={96}>
        {lines.slice(0, reveal).map(([a, b], i) => (
          <g key={i}>
            {i === highlight ? <rect x={440} y={258 + i * 120} width={1100} height={78} fill="#f5e7a8" opacity={0.6} /> : null}
            <text x={470} y={316 + i * 120} fontFamily={FONT_BN} fontSize={52} fontWeight={500} fill="#1f2a5a">
              {a}
            </text>
            <text x={1530} y={316 + i * 120} fontFamily={FONT_BN} fontSize={52} fontWeight={600} textAnchor="end" fill="#1f2a5a">
              {b}
            </text>
          </g>
        ))}
        <path d="M470,800 q20,-10 40,0" stroke="#d8c38a" strokeWidth={10} opacity={0.5} fill="none" />
        <circle cx={1450} cy={860} r={44} fill="#d6a85a" opacity={0.25} />
      </PaperPage>
      <g transform="translate(1680 760) rotate(-20)">
        <Pen x={0} y={0} s={2.4} />
      </g>
    </g>
  );
};

/** Essay copybook: "আমার জীবনের লক্ষ্য" with Mithu's lines (script W02, verbatim). */
export const EssayInsert: React.FC<{reveal?: number; stopped?: boolean}> = ({reveal = 1, stopped = false}) => {
  const text = ['আমি বড় হইয়া একটা দোকান করমু।', 'দোকানটা এমন হইবো, আমার আম্মারে', 'আর ভোর চারটায় উঠতে হইবো না।'];
  const n = Math.round(text.length * reveal);
  return (
    <g>
      <DeskTop />
      <PaperPage x={330} y={90} w={1260} h={900} ruled={110} rot={-2}>
        <text x={960} y={190} fontFamily={FONT_BN} fontSize={56} fontWeight={700} textAnchor="middle" fill="#1f2a5a">
          আমার জীবনের লক্ষ্য
        </text>
        <line x1={720} y1={210} x2={1200} y2={210} stroke="#1f2a5a" strokeWidth={3} />
        {text.slice(0, n).map((t, i) => (
          <text key={i} x={460} y={300 + i * 110 + 60} fontFamily={FONT_BN} fontSize={52} fill="#1f2a5a">
            {t}
          </text>
        ))}
      </PaperPage>
      <g transform={`translate(${stopped ? 1280 : 1350} ${stopped ? 600 : 560})`}>
        <g transform="rotate(-38)">
          <Pen x={0} y={-80} s={2.6} />
        </g>
        <Hand x={70} y={30} s={1.25} rot={-25} sleeve="#f4f2ec" />
      </g>
    </g>
  );
};

/** Tea tray with cups (carried in the bazaar). Origin = centre of the tray handle side. */
export const TeaTray: React.FC<{x?: number; y?: number; s?: number; cups?: number}> = ({x = 0, y = 0, s = 1, cups = 4}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: cups}).map((_, i) => (
      <TeaCup key={i} x={-60 + i * 40} y={-4} s={0.6} tea={i % 2 ? 'milk' : 'red'} />
    ))}
    <path d="M-100,-4 L100,-4 L90,8 L-90,8Z" fill="#c9ccd0" stroke={INK} strokeWidth={3} />
  </g>
);

export const FloorInsert: React.FC<{children: React.ReactNode; wet?: number}> = ({children, wet = 0.3}) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#a39a8c" />
    <Floor x={0} y={0} w={1920} h={1080} color="#a39a8c" seed={51} cracks={8} wet={wet} />
    {children}
  </g>
);
