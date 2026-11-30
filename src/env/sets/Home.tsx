import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {CorrugatedTin, Floor, WoodPlanks, Sky, Tree, Rain} from '../textures';
import {INK, PALETTE} from '../../design/tokens';
import {shade, rand} from '../../utils/geom';
import {Book} from '../../props/Props';

// Mithu's one-room tin-shed home, frontal elevation. Floor line y=1480.
export const HOME = {
  floor: 1480,
  bed: {x0: 1180, x1: 1980, top: 1250},
  mat: {x0: 260, x1: 900},
  base: {x: 1120, y: 1000, zoom: 0.78} as Cam,
  medium: {x: 1500, y: 1180, zoom: 1.3} as Cam,
  matClose: {x: 600, y: 1260, zoom: 1.6} as Cam,
};

const Kantha: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill="#c4573f" stroke={INK} strokeWidth={3} />
    <rect x={x + 16} y={y + 14} width={w - 32} height={h - 28} rx={12} fill="none" stroke="#f2d08a" strokeWidth={4} strokeDasharray="10 8" />
    {Array.from({length: Math.floor(h / 26)}).map((_, i) => (
      <line key={i} x1={x + 30} y1={y + 30 + i * 26} x2={x + w - 30} y2={y + 30 + i * 26} stroke="#e9a46a" strokeWidth={2} strokeDasharray="6 7" opacity={0.8} />
    ))}
    <circle cx={x + w / 2} cy={y + h / 2} r={Math.min(w, h) * 0.18} fill="none" stroke="#f2d08a" strokeWidth={4} strokeDasharray="8 6" />
  </g>
);

/** Cane stool (মোড়া), seat height ~40 cm. Origin = floor centre. */
export const Mora: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-46,0 Q0,-14 46,0 L30,-50 L46,-99 Q0,-110 -46,-99 L-30,-50Z" fill="#c9a463" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M-30,-50 L30,-50 M-40,-25 L40,-25 M-40,-75 L40,-75" stroke="#9a7a40" strokeWidth={2} />
    {[-30, -10, 10, 30].map((k) => (
      <path key={k} d={`M${k * 1.4},-2 L${k * 0.6},-50 L${k * 1.4},-98`} stroke="#9a7a40" strokeWidth={1.6} fill="none" />
    ))}
    <ellipse cx={0} cy={-101} rx={48} ry={11} fill="#b38c4c" stroke={INK} strokeWidth={2.5} />
  </g>
);

export const MORA_H = 101;

export const HomeSet: React.FC<SetProps & {lamp?: boolean; window?: 'dark' | 'dawn' | 'day' | 'rain'}> = ({uid = '', cam = HOME.base, tod = 'night', frame = 0, actors, actorsBack, fg, lamp = true, window = 'dark'}) => {
  const base = HOME.base;
  const skyTod = window === 'dark' ? 'dawn4' : window === 'dawn' ? 'dawn' : window === 'rain' ? 'rain' : 'day';
  return (
    <Layer cam={cam} base={base} depth={1}>
      <desc>env:home</desc>
      {window === 'rain' || tod === 'rain' ? <desc>wx:rain</desc> : null}
      {/* back tin wall */}
      <CorrugatedTin x={-200} y={300} w={2700} h={1180} color="#8f979a" ridge={22} seed={14} rust={0.9} />
      {/* timber frame */}
      {[-60, 700, 1500, 2260].map((x) => (
        <rect key={x} x={x} y={300} width={34} height={1180} fill="#6b5442" stroke={INK} strokeWidth={2.5} />
      ))}
      <rect x={-200} y={640} width={2700} height={26} fill="#6b5442" stroke={INK} strokeWidth={2.5} />
      <rect x={-200} y={300} width={2700} height={30} fill="#5a4636" stroke={INK} strokeWidth={2.5} />
      {/* window */}
      <g>
        <clipPath id={`homeWin${uid}`}>
          <rect x={860} y={720} width={380} height={300} />
        </clipPath>
        <g clipPath={`url(#homeWin${uid})`}>
          <Sky x={860} y={720} w={380} h={300} tod={skyTod} id={`homeSky${uid}`} />
          <Tree x={1000} y={1120} s={0.55} seed={9} tint={window === 'dark' ? -0.6 : 0} />
          {window === 'rain' ? <Rain x={860} y={720} w={380} h={300} frame={frame} density={30} /> : null}
        </g>
        {Array.from({length: 4}).map((_, i) => (
          <rect key={i} x={860 + (i + 1) * 76 - 3} y={720} width={6} height={300} fill="#2d2b2a" />
        ))}
        <rect x={845} y={705} width={410} height={330} fill="none" stroke="#6b5442" strokeWidth={28} />
        <rect x={830} y={690} width={440} height={360} fill="none" stroke={INK} strokeWidth={2.5} />
        <WoodPlanks x={590} y={692} w={240} h={356} color="#6e5338" plank={40} vertical seed={3} />
        <rect x={830} y={1046} width={440} height={18} fill="#5a4636" stroke={INK} strokeWidth={2} />
      </g>
      {/* clothes line with school uniform */}
      <path d="M-100,560 Q900,620 2400,560" stroke="#3a3a3a" strokeWidth={3} fill="none" />
      <g>
        <path d="M300,580 L470,580 L500,640 L460,650 L460,800 L310,800 L310,650 L270,640Z" fill={PALETTE.schoolWhite} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M360,580 L385,610 L410,580" fill="none" stroke={INK} strokeWidth={2} />
        <rect x={410} y={640} width={34} height={36} fill="none" stroke="#c9c4ba" strokeWidth={2} />
        <path d="M560,590 L680,592 L690,880 L640,880 L622,660 L605,880 L555,880Z" fill={PALETTE.navy} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M1600,600 L1900,606 L1880,760 L1620,754Z" fill="#7f97a8" stroke={INK} strokeWidth={2.5} />
        <path d="M1600,700 L1885,706" stroke="#7b2430" strokeWidth={10} />
        <path d="M2000,604 L2200,600 L2190,700 L2010,700Z" fill="#b8433a" stroke={INK} strokeWidth={2} />
        {[2030, 2070, 2110, 2150].map((x) => (
          <line key={x} x1={x} y1={603} x2={x} y2={700} stroke="#7f2a24" strokeWidth={3} />
        ))}
      </g>
      {/* floor */}
      <Floor x={-200} y={1480} w={2700} h={500} color="#9b8a72" seed={31} cracks={5} wet={0.1} />
      <rect x={-200} y={1470} width={2700} height={14} fill="#7c6d58" />
      {/* tin trunk with lamp */}
      <g>
        <rect x={980} y={1290} width={250} height={190} rx={10} fill="#2f5e8a" stroke={INK} strokeWidth={3} />
        <rect x={970} y={1280} width={270} height={40} rx={8} fill="#3b6a96" stroke={INK} strokeWidth={3} />
        <rect x={1085} y={1330} width={40} height={40} rx={4} fill="#c9b37a" stroke={INK} strokeWidth={2} />
        {[1010, 1200].map((x) => (
          <circle key={x} cx={x} cy={1450} r={6} fill="#c9b37a" />
        ))}
        {/* hurricane lamp */}
        <g transform="translate(1040 1280)">
          <rect x={-30} y={-14} width={60} height={14} rx={4} fill="#5a5f62" stroke={INK} strokeWidth={2} />
          <ellipse cx={0} cy={-60} rx={26} ry={44} fill={lamp ? '#ffe7a8' : '#d9e4e8'} opacity={0.85} stroke={INK} strokeWidth={2} />
          {lamp ? <ellipse cx={0} cy={-58} rx={7} ry={12} fill="#ff9a2a" /> : null}
          <path d="M-26,-60 L-34,-20 M26,-60 L34,-20" stroke="#5a5f62" strokeWidth={4} />
          <rect x={-22} y={-112} width={44} height={10} rx={3} fill="#5a5f62" stroke={INK} strokeWidth={2} />
          <path d="M-18,-112 Q0,-150 18,-112" fill="none" stroke="#5a5f62" strokeWidth={4} />
        </g>
        <Book kind="maths" x={1170} y={1262} s={0.4} rot={-82} />
      </g>
      {/* mat (চাটাই) where Mithu sleeps, with pillow, bag and folded uniform */}
      <g>
        <path d={`M${HOME.mat.x0},1480 L${HOME.mat.x1},1480 L${HOME.mat.x1 + 40},1540 L${HOME.mat.x0 - 40},1540Z`} fill="#d2b77a" stroke={INK} strokeWidth={2.5} />
        {Array.from({length: 22}).map((_, i) => (
          <line key={i} x1={HOME.mat.x0 + i * 30} y1={1482} x2={HOME.mat.x0 - 30 + i * 32} y2={1538} stroke="#b0965c" strokeWidth={2} />
        ))}
        <rect x={HOME.mat.x0 + 10} y={1452} width={140} height={40} rx={18} fill="#e9e1cf" stroke={INK} strokeWidth={2.5} />
        <rect x={HOME.mat.x1 - 150} y={1380} width={120} height={100} rx={22} fill="#3c5a73" stroke={INK} strokeWidth={2.5} />
        <rect x={HOME.mat.x1 - 135} y={1420} width={90} height={46} rx={10} fill="#34505f" stroke={INK} strokeWidth={2} />
        <rect x={HOME.mat.x1 - 300} y={1450} width={130} height={30} rx={4} fill={PALETTE.schoolWhite} stroke={INK} strokeWidth={2} />
        <rect x={HOME.mat.x1 - 300} y={1430} width={130} height={22} rx={4} fill={PALETTE.navy} stroke={INK} strokeWidth={2} />
      </g>
      {actorsBack}
      {/* chouki bed */}
      <g>
        <rect x={HOME.bed.x0} y={HOME.bed.top + 40} width={HOME.bed.x1 - HOME.bed.x0} height={50} fill="#6a4226" stroke={INK} strokeWidth={3} />
        {[HOME.bed.x0 + 20, HOME.bed.x1 - 60].map((x) => (
          <rect key={x} x={x} y={HOME.bed.top + 80} width={40} height={1480 - HOME.bed.top - 80} fill="#5a3820" stroke={INK} strokeWidth={2.5} />
        ))}
        <rect x={HOME.bed.x0} y={HOME.bed.top} width={HOME.bed.x1 - HOME.bed.x0} height={44} rx={10} fill="#e9e1cf" stroke={INK} strokeWidth={2.5} />
        <rect x={HOME.bed.x1 - 230} y={HOME.bed.top - 40} width={190} height={60} rx={26} fill="#f2ead8" stroke={INK} strokeWidth={2.5} />
      </g>
      {actors}
      {/* m2: the mosquito net is folded up for the day and tied to a nail above the bed head (no lone string) */}
      <g transform={`translate(${HOME.bed.x1 - 150} 760)`}>
        <line x1={0} y1={-34} x2={0} y2={-6} stroke="#6b5a48" strokeWidth={3} />
        <circle cx={0} cy={-36} r={4} fill="#5a4a3a" />
        <path d="M-70,0 Q0,-14 70,0 Q78,30 60,52 Q0,70 -60,52 Q-78,30 -70,0Z" fill="#eef0ea" stroke={INK} strokeWidth={2} opacity={0.92} />
        <path d="M-52,14 Q0,4 52,14 M-56,32 Q0,24 56,32" stroke="#c9cdc4" strokeWidth={2} fill="none" />
      </g>
      {fg}
      {tod === 'night' || tod === 'dawn4' ? Array.from({length: 0}).map((_, i) => <circle key={i} cx={rand(i)} cy={0} r={0} />) : null}
    </Layer>
  );
};

export {Kantha};
