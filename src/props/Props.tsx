import React from 'react';
import {INK, PALETTE, FONT_BN} from '../design/tokens';
import {shade, smoothClosed} from '../utils/geom';

// All props are drawn around a local origin; `s` scales them. Units roughly = character local units (4 per cm).
type P = {x?: number; y?: number; s?: number; rot?: number};
const T = ({x = 0, y = 0, s = 1, rot = 0}: P) => `translate(${x} ${y}) rotate(${rot}) scale(${s})`;

/** Aluminium tea kettle (~24 cm tall). Origin = handle grip (top centre) so it can hang from a hand. */
export const Kettle: React.FC<P & {steam?: number; dent?: number; soot?: number}> = ({steam = 0, dent = 0, soot = 0.5, ...p}) => {
  const ow = 3;
  const body = smoothClosed([[-46, 30], [46, 30], [52, 70], [48, 104], [0, 112], [-48, 104], [-52, 70]], 0.9);
  return (
    <g transform={T(p)}>
      <path d="M-36,32 Q0,-14 36,32" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M-36,32 Q0,-14 36,32" fill="none" stroke={PALETTE.aluminiumShade} strokeWidth={4} strokeLinecap="round" />
      <path d="M-14,0 Q0,-6 14,0" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M-14,0 Q0,-6 14,0" fill="none" stroke="#2a2422" strokeWidth={8} strokeLinecap="round" />
      <path d="M44,74 C70,66 76,46 92,34 L98,40 C86,54 80,84 50,96Z" fill={PALETTE.aluminium} stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
      <path d={body} fill={PALETTE.aluminium} stroke={INK} strokeWidth={ow} />
      <path d="M-40,40 Q-46,72 -36,100" fill="none" stroke="#f3f4f6" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      <path d="M30,38 Q42,70 34,104" fill="none" stroke={PALETTE.aluminiumShade} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      {dent > 0 ? <path d={`M10,${76 - dent * 4} q8,6 2,14`} fill="none" stroke={PALETTE.aluminiumShade} strokeWidth={3} /> : null}
      <path d={`M-46,96 Q0,${118 - soot * 4} 46,96 L48,104 Q0,114 -48,104Z`} fill="#3a3533" opacity={0.25 + soot * 0.5} />
      <ellipse cx={0} cy={30} rx={40} ry={9} fill={shade(PALETTE.aluminium, 0.1)} stroke={INK} strokeWidth={ow} />
      <path d="M-26,30 Q0,10 26,30" fill={PALETTE.aluminium} stroke={INK} strokeWidth={ow} />
      <circle cx={0} cy={14} r={6} fill="#2a2422" stroke={INK} strokeWidth={2} />
      {steam > 0 ? (
        <g opacity={steam} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round">
          <path d="M98,30 q-10,-18 4,-34 q12,-16 0,-34" opacity={0.7} />
          <path d="M106,24 q10,-16 -2,-30" opacity={0.5} />
        </g>
      ) : null}
    </g>
  );
};

/** Glass biscuit jar with red lid. Origin = bottom centre. */
export const BiscuitJar: React.FC<P & {fill?: number}> = ({fill = 0.7, ...p}) => {
  const h = 120;
  const fh = h * fill;
  return (
    <g transform={T(p)}>
      <rect x={-40} y={-h} width={80} height={h} rx={12} fill="rgba(220,240,245,0.35)" stroke={INK} strokeWidth={3} />
      <clipPath id="jarclip">
        <rect x={-37} y={-h + 3} width={74} height={h - 6} rx={10} />
      </clipPath>
      <g clipPath="url(#jarclip)">
        {Array.from({length: 7}).map((_, i) => (
          <g key={i}>
            <rect x={-34 + (i % 2) * 4} y={-10 - i * (fh / 7)} width={64} height={fh / 7 - 2} rx={4} fill={i % 3 === 0 ? '#d9a35a' : '#c98d45'} stroke={shade('#c98d45', -0.3)} strokeWidth={1.5} />
            <circle cx={-14 + (i % 2) * 8} cy={-10 - i * (fh / 7) + fh / 14} r={1.8} fill={shade('#c98d45', -0.35)} />
            <circle cx={10 + (i % 2) * 6} cy={-10 - i * (fh / 7) + fh / 14} r={1.8} fill={shade('#c98d45', -0.35)} />
          </g>
        ))}
      </g>
      <rect x={-30} y={-h - 18} width={60} height={20} rx={5} fill="#c0392b" stroke={INK} strokeWidth={3} />
      <rect x={-33} y={-h - 4} width={66} height={8} rx={3} fill="#a83224" stroke={INK} strokeWidth={2} />
      <path d={`M-30,${-h + 12} L-30,-14`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

/** Small white ceramic tea cup with saucer. Origin = saucer bottom centre. */
export const TeaCup: React.FC<P & {tea?: 'red' | 'milk' | 'empty'; steam?: number}> = ({tea = 'red', steam = 0, ...p}) => (
  <g transform={T(p)}>
    <ellipse cx={0} cy={-4} rx={38} ry={8} fill="#f4f1ea" stroke={INK} strokeWidth={2.5} />
    <path d="M-24,-46 L24,-46 L18,-10 Q0,-4 -18,-10Z" fill="#fbfaf6" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M23,-38 q16,2 10,16 q-4,6 -14,4" fill="none" stroke={INK} strokeWidth={6} />
    <path d="M23,-38 q16,2 10,16 q-4,6 -14,4" fill="none" stroke="#fbfaf6" strokeWidth={3} />
    <ellipse cx={0} cy={-46} rx={24} ry={5} fill={tea === 'red' ? '#9b3b1e' : tea === 'milk' ? '#c8935e' : '#e6e1d6'} stroke={INK} strokeWidth={2} />
    {steam > 0 ? <path d="M-6,-56 q-8,-12 2,-24 q8,-10 0,-22" fill="none" stroke="#fff" strokeWidth={3.5} opacity={steam * 0.8} strokeLinecap="round" /> : null}
  </g>
);

/** Ball-point pen (blue). Origin = centre. */
export const Pen: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x={-5} y={-60} width={10} height={110} rx={4} fill={PALETTE.penBlue} stroke={INK} strokeWidth={2.5} />
    <path d="M-5,50 L0,64 L5,50Z" fill="#d8d8dc" stroke={INK} strokeWidth={2} />
    <rect x={-6} y={-64} width={12} height={20} rx={4} fill="#e6e6ea" stroke={INK} strokeWidth={2} />
    <rect x={4} y={-60} width={4} height={30} rx={2} fill="#c9c9cf" stroke={INK} strokeWidth={1.5} />
  </g>
);

/** A closed book / khata. Distinct covers per book type. Origin = centre. */
export type BookKind = 'credit' | 'maths' | 'personal' | 'register';
const BOOK: Record<BookKind, {color: string; w: number; h: number; label: string; spine: string}> = {
  credit: {color: '#7a2f2b', w: 120, h: 170, label: 'বাকির খাতা', spine: '#4e1c19'},
  maths: {color: '#2f6d9a', w: 112, h: 156, label: 'গণিত', spine: '#1f4a69'},
  personal: {color: '#c9b37a', w: 96, h: 140, label: 'হিসাব', spine: '#8f7c4b'},
  register: {color: '#2f4f3a', w: 150, h: 200, label: 'হাজিরা খাতা', spine: '#1d3326'},
};
export const Book: React.FC<P & {kind: BookKind; worn?: number}> = ({kind, worn = 0.4, ...p}) => {
  const b = BOOK[kind];
  return (
    <g transform={T(p)}>
      <rect x={-b.w / 2 + 6} y={-b.h / 2 + 6} width={b.w} height={b.h} rx={6} fill="#e9e1cf" stroke={INK} strokeWidth={2.5} />
      <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={6} fill={b.color} stroke={INK} strokeWidth={3} />
      <rect x={-b.w / 2} y={-b.h / 2} width={16} height={b.h} rx={4} fill={b.spine} stroke={INK} strokeWidth={2} />
      <rect x={-b.w / 2 + 26} y={-b.h / 2 + 26} width={b.w - 40} height={34} rx={4} fill="#f3ead6" stroke={INK} strokeWidth={2} />
      <text x={8} y={-b.h / 2 + 50} fontFamily={FONT_BN} fontSize={kind === 'credit' ? 15 : kind === 'register' ? 19 : 18} fontWeight={600} textAnchor="middle" fill="#2a1d18">
        {b.label}
      </text>
      <path d={`M${b.w / 2 - 4},${-b.h / 2 + 10} L${b.w / 2 - 4},${b.h / 2 - 10}`} stroke={shade(b.color, 0.25)} strokeWidth={3} opacity={worn} />
      <path d={`M${-b.w / 2 + 20},${b.h / 2 - 8} q20,-4 40,0`} stroke={shade(b.color, 0.3)} strokeWidth={3} fill="none" opacity={worn} />
    </g>
  );
};

/** Attendance register page detail row. Origin = top-left. */
export const RegisterRow: React.FC<P & {name: string; marks: ('late' | 'present' | 'blank')[]; w?: number}> = ({name, marks, w = 620, ...p}) => {
  const cell = (w - 200) / marks.length;
  return (
    <g transform={T(p)}>
      <rect x={0} y={0} width={w} height={46} fill="#fbf6e8" stroke="#9fb3c8" strokeWidth={1.5} />
      <text x={14} y={31} fontFamily={FONT_BN} fontSize={24} fill="#1d1b1f">
        {name}
      </text>
      {marks.map((m, i) => (
        <g key={i}>
          <line x1={200 + i * cell} y1={0} x2={200 + i * cell} y2={46} stroke="#9fb3c8" strokeWidth={1.5} />
          {m !== 'blank' ? (
            <text x={200 + i * cell + cell / 2} y={31} fontFamily={FONT_BN} fontSize={m === 'late' ? 20 : 17} fontWeight={600} textAnchor="middle" fill={m === 'late' ? PALETTE.redInk : PALETTE.blackInk}>
              {m === 'late' ? 'দেরি' : 'উপস্থিত'}
            </text>
          ) : null}
        </g>
      ))}
    </g>
  );
};

/** Women's leather sandal (pair), old or new. Origin = centre. */
export const SandalPair: React.FC<P & {isNew?: boolean}> = ({isNew = false, ...p}) => {
  const col = isNew ? '#9a5b34' : '#5a3b2a';
  const one = (dx: number, flip: number) => (
    <g transform={`translate(${dx} 0) scale(${flip} 1)`}>
      <path d={smoothClosed([[0, -70], [24, -58], [28, 0], [22, 60], [0, 72], [-22, 60], [-26, 0], [-22, -58]], 0.9)} fill={isNew ? '#c48a5c' : '#7a5a44'} stroke={INK} strokeWidth={3} />
      <path d="M-24,-20 Q0,-36 26,-20" fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" />
      <path d="M-24,-20 Q0,-36 26,-20" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" transform="translate(0 7)" opacity={0.5} />
      <path d="M-14,-48 L4,-34" stroke={col} strokeWidth={8} strokeLinecap="round" />
      {!isNew ? (
        <g stroke="#3d2a1f" strokeWidth={2} opacity={0.7}>
          <path d="M-10,30 l8,6 M6,44 l6,-8 M-16,52 l10,2" />
          <path d="M18,-4 q6,10 0,20" fill="none" />
        </g>
      ) : (
        <path d="M-14,10 Q0,4 14,10" stroke="#e3b98f" strokeWidth={3} fill="none" opacity={0.8} />
      )}
    </g>
  );
  return (
    <g transform={T(p)}>
      {one(-34, 1)}
      {one(34, -1)}
    </g>
  );
};

/** Stack of rupee notes / coins on a counter. */
export const Coins: React.FC<P> = (p) => (
  <g transform={T(p)}>
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={i * 18 - 18} cy={-i * 2} rx={12} ry={5} fill="#c9b26a" stroke={INK} strokeWidth={2} />
    ))}
  </g>
);

/** Clay/brick tea stove with coal glow. Origin = bottom centre. */
export const Stove: React.FC<P & {glow?: number}> = ({glow = 0.8, ...p}) => (
  <g transform={T(p)}>
    <path d="M-80,0 L-70,-90 L70,-90 L80,0Z" fill="#8b5a3c" stroke={INK} strokeWidth={3} />
    {[-60, -20, 20, 60].map((x) => (
      <path key={x} d={`M${x - 18},-30 L${x + 18},-30 M${x - 8},-60 L${x + 26},-60`} stroke="#6d4430" strokeWidth={2} />
    ))}
    <path d="M-30,0 L-30,-38 Q0,-56 30,-38 L30,0Z" fill="#2a1a14" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={0} cy={-14} rx={22} ry={10} fill="#ff8a2a" opacity={glow} />
    <ellipse cx={0} cy={-12} rx={12} ry={5} fill="#ffd35a" opacity={glow} />
    <rect x={-74} y={-98} width={148} height={12} rx={4} fill="#3b3330" stroke={INK} strokeWidth={2.5} />
  </g>
);

/** Geometry box (tin): closed lid with a ruler/protractor emboss. Origin = centre. */
export const GeometryBox: React.FC<P & {open?: number}> = ({open = 0, ...p}) => (
  <g transform={T(p)}>
    <rect x={-70} y={-28} width={140} height={56} rx={6} fill="#2f5f8a" stroke={INK} strokeWidth={2.5} />
    <rect x={-62} y={-20} width={124} height={40} rx={4} fill="none" stroke="#c8d6e0" strokeWidth={1.5} opacity={0.7} />
    <path d="M-40,8 a22,22 0 0 1 44,0 Z" fill="none" stroke="#e8eef2" strokeWidth={2} />
    <line x1={12} y1={10} x2={56} y2={-12} stroke="#e8eef2" strokeWidth={2} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={14 + i * 9} y1={9 - i * 4.5} x2={17 + i * 9} y2={14 - i * 4.5} stroke="#e8eef2" strokeWidth={1.2} />
    ))}
    {open > 0 ? <rect x={-70} y={-28 - 56 * open} width={140} height={56 * open} rx={6} fill="#3a6f9c" stroke={INK} strokeWidth={2} /> : null}
  </g>
);
