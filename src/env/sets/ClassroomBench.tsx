import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {Rain, Tree, WoodPlanks} from '../textures';
import {INK} from '../../design/tokens';
import {shade} from '../../utils/geom';

/**
 * Reverse angle of the approved classroom (camera at the board looking at the students).
 * Frontal elevation for medium / close shots of Mithu's bench. Same materials as Classroom.tsx:
 * cream wall + green band, green grilled windows on the window wall (screen right, because Mithu
 * sits in the window column), dark wooden desks. Floor line y = 1500. 248 world units per metre.
 */
export const BENCH = {
  floor: 1500,
  deskTop: 1311,
  seat: 1388,
  desk: {x0: 860, x1: 1240},
  mithuX: 1150,
  narratorX: 950,
  aisleX: 700,
  base: {x: 1050, y: 1230, zoom: 1.2} as Cam,
  medium: {x: 1080, y: 1270, zoom: 2.3} as Cam,
  close: {x: 1150, y: 1250, zoom: 3.4} as Cam,
};

export const FrontDesk: React.FC<{x0: number; x1: number; floor: number; top: number; seat: number; s?: number; seed?: number; bench?: boolean}> = ({x0, x1, floor, top, seat, s = 1, seed = 1, bench = true}) => {
  const wood = shade('#6e4a2c', ((seed * 37) % 10) / 100 - 0.05);
  return (
    <g>
      {bench ? (
        <g>
          <rect x={x0 + 10} y={seat} width={x1 - x0 - 20} height={14 * s} fill={shade(wood, 0.06)} stroke={INK} strokeWidth={2} />
        </g>
      ) : null}
      {/* desk: sloped top + modesty panel facing the board (camera) */}
      <path d={`M${x0 - 6 * s},${top - 6 * s} L${x1 + 6 * s},${top - 6 * s} L${x1 + 2 * s},${top + 10 * s} L${x0 - 2 * s},${top + 10 * s}Z`} fill={shade(wood, 0.12)} stroke={INK} strokeWidth={2.5} />
      <WoodPlanks x={x0} y={top + 10 * s} w={x1 - x0} h={(floor - top) * 0.62} color={wood} plank={22 * s} seed={seed} wear={0.7} />
      <rect x={x0} y={top + 10 * s} width={16 * s} height={floor - top - 10 * s} fill={shade(wood, -0.25)} stroke={INK} strokeWidth={2} />
      <rect x={x1 - 16 * s} y={top + 10 * s} width={16 * s} height={floor - top - 10 * s} fill={shade(wood, -0.25)} stroke={INK} strokeWidth={2} />
      <path d={`M${x0 + 40 * s},${top + 40 * s} l${60 * s},${-4 * s} M${x1 - 120 * s},${top + 70 * s} l${40 * s},${6 * s}`} stroke={shade(wood, 0.25)} strokeWidth={2} />
    </g>
  );
};

export const ClassroomBenchSet: React.FC<
  SetProps & {
    rowBack?: React.ReactNode; // students in the row behind (drawn at depth 0.7)
    deskItems?: React.ReactNode; // books / pens on Mithu's desk (drawn above the desk)
  }
> = ({uid = '', cam = BENCH.base, tod = 'morning', frame = 0, actors, actorsBack, fg, rowBack, deskItems, hideFg}) => {
  const rainy = tod === 'rain';
  const wall = '#ece2c8';
  const band = '#8fae94';
  const base = BENCH.base;
  return (
    <g>
      <Layer cam={cam} base={base} depth={0.55}>
        {/* back wall of the classroom (behind the last row) */}
        <rect x={-800} y={300} width={3600} height={1200} fill={wall} />
        <rect x={-800} y={1170} width={3600} height={330} fill={band} />
        <rect x={-800} y={1160} width={3600} height={12} fill={shade(band, -0.2)} />
        {[[-200, 600], [400, 880], [1600, 700]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={70 + i * 20} ry={22} fill={shade(wall, -0.18)} opacity={0.3} />
        ))}
        {/* routine chart + map-like poster (no text beyond generic heading) */}
        <rect x={-120} y={640} width={300} height={380} fill="#fbf6ea" stroke={INK} strokeWidth={2.5} />
        {Array.from({length: 8}).map((_, i) => (
          <line key={i} x1={-100} y1={700 + i * 40} x2={160} y2={700 + i * 40} stroke="#9fb3c8" strokeWidth={2} />
        ))}
        <rect x={420} y={600} width={420} height={300} fill="#dfe9d6" stroke={INK} strokeWidth={2.5} />
        <path d="M470,800 q60,-120 140,-60 q60,40 120,-40 q40,-40 60,40 q-40,80 -140,70 q-120,-10 -180,-10Z" fill="#b9cf9a" stroke="#6f8a5a" strokeWidth={2} />
        {/* side wall with the window (screen right) */}
        <path d="M1700,250 L2300,40 L2300,1700 L1700,1500Z" fill={shade(wall, -0.08)} stroke={INK} strokeWidth={2.5} />
        <path d="M1700,1170 L2300,1150 L2300,1700 L1700,1500Z" fill={shade(band, -0.08)} />
        <clipPath id={`benchWin${uid}`}>
          <path d="M1780,560 L2200,440 L2200,1070 L1780,1080Z" />
        </clipPath>
        <path d="M1780,560 L2200,440 L2200,1070 L1780,1080Z" fill={rainy ? '#9aa6ae' : '#cfe6ea'} />
        <g clipPath={`url(#benchWin${uid})`}>
          <rect x={1780} y={860} width={420} height={300} fill={rainy ? '#5f7a5c' : '#7fae6a'} />
          <Tree x={2000} y={1250} s={0.9} seed={12} tint={rainy ? -0.3 : 0} />
          {rainy ? <Rain x={1780} y={440} w={420} h={640} frame={frame} density={40} opacity={0.75} /> : null}
        </g>
        {Array.from({length: 6}).map((_, k) => {
          const t = (k + 1) / 7;
          return <line key={k} x1={1780 + 420 * t} y1={560 - 120 * t} x2={1780 + 420 * t} y2={1080 - 10 * t} stroke="#2d2b2a" strokeWidth={5} />;
        })}
        <path d="M1780,820 L2200,755" stroke="#2d2b2a" strokeWidth={5} />
        <path d="M1780,560 L2200,440 L2200,1070 L1780,1080Z" fill="none" stroke="#3f6f6a" strokeWidth={16} />
        <path d="M1780,560 L2200,440 L2200,1070 L1780,1080Z" fill="none" stroke={INK} strokeWidth={2.5} />
        {/* floor */}
        <rect x={-800} y={1500} width={3600} height={600} fill="#a59c8c" />
        {Array.from({length: 18}).map((_, i) => (
          <line key={i} x1={-800 + i * 220} y1={1500} x2={-800 + i * 260 - 300} y2={2100} stroke="#948a7a" strokeWidth={2} opacity={0.6} />
        ))}
      </Layer>
      <Layer cam={cam} base={base} depth={0.7}>
        {/* the row behind Mithu (smaller, softer) */}
        {rowBack}
        <FrontDesk x0={240} x1={620} floor={1440} top={1268} seat={1335} s={0.85} seed={3} />
        <FrontDesk x0={880} x1={1260} floor={1440} top={1268} seat={1335} s={0.85} seed={4} />
        <FrontDesk x0={1460} x1={1840} floor={1440} top={1268} seat={1335} s={0.85} seed={5} />
        <rect x={-800} y={1440} width={3600} height={80} fill="#a59c8c" opacity={0.35} />
      </Layer>
      <Layer cam={cam} base={base} depth={1}>
        {actorsBack}
        <FrontDesk x0={BENCH.desk.x0} x1={BENCH.desk.x1} floor={BENCH.floor} top={BENCH.deskTop} seat={BENCH.seat} seed={7} bench={false} />
        <FrontDesk x0={180} x1={560} floor={BENCH.floor} top={BENCH.deskTop} seat={BENCH.seat} seed={8} bench={false} />
        {deskItems}
        {actors}
      </Layer>
      {!hideFg ? (
        <Layer cam={cam} base={base} depth={1.35}>
          {fg}
        </Layer>
      ) : null}
    </g>
  );
};
