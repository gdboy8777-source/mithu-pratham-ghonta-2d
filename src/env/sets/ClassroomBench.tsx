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
      <desc>env:classroom</desc>
      {tod === 'rain' ? <desc>wx:rain</desc> : null}
      <Layer cam={cam} base={base} depth={0.55}>
        {/* back wall of the classroom (behind the last row). Visible window ≈ x 430–1640, y 900–1560 */}
        <rect x={-800} y={300} width={3600} height={1200} fill={wall} />
        <rect x={-800} y={1260} width={3600} height={240} fill={band} />
        <rect x={-800} y={1250} width={3600} height={12} fill={shade(band, -0.2)} />
        {[[560, 1000], [1250, 960]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={60 + i * 20} ry={18} fill={shade(wall, -0.18)} opacity={0.3} />
        ))}
        {/* routine chart (ruled lines only, no invented text) */}
        <rect x={640} y={930} width={230} height={250} fill="#fbf6ea" stroke={INK} strokeWidth={2.5} />
        {Array.from({length: 6}).map((_, i) => (
          <line key={i} x1={655} y1={970 + i * 34} x2={855} y2={970 + i * 34} stroke="#9fb3c8" strokeWidth={2} />
        ))}
        {/* side wall with the window (screen right; Mithu sits in the window column) */}
        <path d="M1420,700 L2300,380 L2300,1800 L1420,1500Z" fill={shade(wall, -0.08)} stroke={INK} strokeWidth={2.5} />
        <path d="M1420,1260 L2300,1220 L2300,1800 L1420,1500Z" fill={shade(band, -0.08)} />
        <clipPath id={`benchWin${uid}`}>
          <path d="M1480,840 L1960,700 L1960,1230 L1480,1240Z" />
        </clipPath>
        <path d="M1480,840 L1960,700 L1960,1230 L1480,1240Z" fill={rainy ? '#7c878f' : '#cfe6ea'} />
        <g clipPath={`url(#benchWin${uid})`}>
          <rect x={1480} y={1060} width={480} height={200} fill={rainy ? '#4c5f4c' : '#7fae6a'} />
          <Tree x={1760} y={1300} s={0.7} seed={12} tint={rainy ? -0.5 : 0} />
          {rainy ? <rect x={1480} y={700} width={480} height={560} fill="#56636c" opacity={0.35} /> : null}
          {rainy ? <Rain x={1480} y={700} w={480} h={560} frame={frame} density={110} opacity={0.95} /> : null}
        </g>
        {Array.from({length: 6}).map((_, k) => {
          const t = (k + 1) / 7;
          return <line key={k} x1={1480 + 480 * t} y1={840 - 140 * t} x2={1480 + 480 * t} y2={1240 - 10 * t} stroke="#2d2b2a" strokeWidth={5} />;
        })}
        <path d="M1480,1040 L1960,965" stroke="#2d2b2a" strokeWidth={5} />
        <path d="M1480,840 L1960,700 L1960,1230 L1480,1240Z" fill="none" stroke="#3f6f6a" strokeWidth={16} />
        <path d="M1480,840 L1960,700 L1960,1230 L1480,1240Z" fill="none" stroke={INK} strokeWidth={2.5} />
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
