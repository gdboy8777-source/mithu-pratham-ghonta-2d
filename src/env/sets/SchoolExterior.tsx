import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {PlasterWall, Sky, Tree, SignBoard, Floor, Rain, Puddle, BrickWall} from '../textures';
import {INK} from '../../design/tokens';
import {rand, shade} from '../../utils/geom';

// Local secondary school: field (foreground), two-storey verandah block (midground), iron gate (left).
export const SCHOOL = {
  ground: 1620, // field level where characters walk
  gateX: 700,
  base: {x: 2250, y: 1180, zoom: 0.5} as Cam,
  gateClose: {x: 760, y: 1250, zoom: 1.0} as Cam,
  verandah: {x: 2400, y: 1080, zoom: 0.8} as Cam,
};

const Building: React.FC<{tod: string}> = ({tod}) => {
  const x0 = 1300;
  const x1 = 4300;
  const g = 1500;
  const floorH = 430;
  const wall = '#efe4c8';
  const trim = '#8a2f2b';
  const bays = 9;
  const bw = (x1 - x0) / bays;
  return (
    <g>
      {/* roof parapet */}
      <rect x={x0 - 30} y={g - floorH * 2 - 90} width={x1 - x0 + 60} height={90} fill={trim} stroke={INK} strokeWidth={3} />
      {Array.from({length: 30}).map((_, i) => (
        <rect key={i} x={x0 - 10 + i * 100} y={g - floorH * 2 - 70} width={60} height={50} fill={shade(trim, 0.15)} />
      ))}
      {[0, 1].map((f) => {
        const top = g - floorH * (f + 1);
        return (
          <g key={f}>
            {/* back wall of verandah with doors/windows */}
            <PlasterWall x={x0} y={top} w={x1 - x0} h={floorH} color={shade(wall, -0.12)} band="#8fae94" bandH={110} seed={f + 3} damp={0.7} chips={5} />
            {Array.from({length: bays}).map((_, b) => (
              <g key={b}>
                {b % 3 === 1 ? (
                  <rect x={x0 + b * bw + bw * 0.3} y={top + 120} width={bw * 0.4} height={floorH - 120} fill="#6f4e33" stroke={INK} strokeWidth={2.5} />
                ) : (
                  <g>
                    <rect x={x0 + b * bw + bw * 0.22} y={top + 130} width={bw * 0.56} height={170} fill="#5f7d86" stroke={INK} strokeWidth={2.5} />
                    {[1, 2, 3, 4].map((k) => (
                      <line key={k} x1={x0 + b * bw + bw * 0.22 + (k * bw * 0.56) / 5} y1={top + 130} x2={x0 + b * bw + bw * 0.22 + (k * bw * 0.56) / 5} y2={top + 300} stroke="#2d2b2a" strokeWidth={3} />
                    ))}
                  </g>
                )}
              </g>
            ))}
            {/* verandah shadow */}
            <rect x={x0} y={top} width={x1 - x0} height={70} fill="#000" opacity={0.18} />
            {/* columns + arches + railing */}
            {Array.from({length: bays + 1}).map((_, b) => (
              <rect key={b} x={x0 + b * bw - 26} y={top} width={52} height={floorH} fill={wall} stroke={INK} strokeWidth={2.5} />
            ))}
            {Array.from({length: bays}).map((_, b) => (
              <path key={`a${b}`} d={`M${x0 + b * bw + 26},${top + 10} L${x0 + (b + 1) * bw - 26},${top + 10} L${x0 + (b + 1) * bw - 26},${top + 70} Q${x0 + b * bw + bw / 2},${top - 10} ${x0 + b * bw + 26},${top + 70}Z`} fill={wall} stroke={INK} strokeWidth={2} />
            ))}
            {f === 1 ? (
              <g>
                <rect x={x0} y={top + floorH - 110} width={x1 - x0} height={16} fill={trim} stroke={INK} strokeWidth={2} />
                {Array.from({length: 60}).map((_, i) => (
                  <rect key={i} x={x0 + 20 + i * 50} y={top + floorH - 94} width={10} height={94} fill="#3a3a3a" />
                ))}
              </g>
            ) : null}
            <rect x={x0 - 30} y={top + floorH - 24} width={x1 - x0 + 60} height={24} fill={trim} stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}
      {/* plinth + steps */}
      <rect x={x0 - 30} y={g} width={x1 - x0 + 60} height={60} fill="#b8ad99" stroke={INK} strokeWidth={2.5} />
      <rect x={x0 + bw * 4} y={g + 60} width={bw} height={30} fill="#a89e8b" stroke={INK} strokeWidth={2} />
      <SignBoard x={x0 + bw * 3.2} y={g - floorH * 2 - 220} w={bw * 2.6} h={120} text="উচ্চ বিদ্যালয়" bg="#1f5e3a" size={70} />
      {tod === 'rain' ? <rect x={x0} y={g - floorH * 2 - 90} width={x1 - x0} height={floorH * 2 + 90} fill="#3a4a5a" opacity={0.12} /> : null}
    </g>
  );
};

const Gate: React.FC = () => (
  <g>
    {/* boundary wall */}
    <BrickWall x={-800} y={1380} w={1350} h={240} color="#a65a3e" seed={7} />
    <rect x={-800} y={1360} width={1350} height={24} fill="#d8cfbc" stroke={INK} strokeWidth={2.5} />
    <BrickWall x={1000} y={1380} w={300} h={240} color="#a65a3e" seed={8} />
    <rect x={1000} y={1360} width={300} height={24} fill="#d8cfbc" stroke={INK} strokeWidth={2.5} />
    {/* pillars */}
    {[540, 1000].map((x) => (
      <g key={x}>
        <rect x={x - 10} y={1060} width={130} height={560} fill="#efe4c8" stroke={INK} strokeWidth={3} />
        <rect x={x - 26} y={1030} width={162} height={40} fill="#8a2f2b" stroke={INK} strokeWidth={2.5} />
        <path d={`M${x + 4},${1100} l20,30 M${x + 90},${1300} l-14,24`} stroke="#c9b9a0" strokeWidth={3} />
      </g>
    ))}
    {/* iron gate leaves (one half open) */}
    <g>
      <rect x={660} y={1130} width={170} height={480} fill="none" stroke="#2c5a3e" strokeWidth={12} />
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={680 + i * 22} y1={1130} x2={680 + i * 22} y2={1610} stroke="#2c5a3e" strokeWidth={7} />
      ))}
      <line x1={660} y1={1370} x2={830} y2={1370} stroke="#2c5a3e" strokeWidth={10} />
      {[700, 760, 800].map((x, i) => (
        <rect key={x} x={x} y={1200 + i * 120} width={20} height={14} fill="#a8653d" opacity={0.8} />
      ))}
      <path d="M840,1140 L960,1110 L960,1640 L840,1610Z" fill="none" stroke="#2c5a3e" strokeWidth={10} />
      {Array.from({length: 5}).map((_, i) => (
        <line key={i} x1={860 + i * 22} y1={1136 - i * 5} x2={860 + i * 22} y2={1614 + i * 6} stroke="#2c5a3e" strokeWidth={6} />
      ))}
    </g>
    <path d="M540,1030 Q770,920 1136,1030" stroke="#2c5a3e" strokeWidth={10} fill="none" />
  </g>
);

export const SchoolExteriorSet: React.FC<SetProps> = ({uid = '', cam = SCHOOL.base, tod = 'morning', frame = 0, actors, actorsBack, fg, hideFg, only}) => {
  const base = SCHOOL.base;
  const rain = tod === 'rain';
  const show = (l: 'bg' | 'mg' | 'fg') => !only || only === l;
  return (
    <g>
      <desc>env:schoolext</desc>
      {tod === 'rain' ? <desc>wx:rain</desc> : null}
      {show('bg') ? (
        <>
          <Layer cam={cam} base={base} depth={0.25}>
            <Sky x={-4000} y={-1600} w={12000} h={3200} tod={rain ? 'rain' : tod === 'afternoon' ? 'afternoon' : 'morning'} id={`schoolSky${uid}`} />
          </Layer>
          <Layer cam={cam} base={base} depth={0.55}>
            {[-600, 300, 4700, 5400, 6000].map((x, i) => (
              <Tree key={x} x={x} y={1520} s={1.5 + (i % 2) * 0.3} seed={i + 20} kind={i === 3 ? 'palm' : i === 1 ? 'mango' : 'round'} tint={rain ? -0.2 : 0} />
            ))}
          </Layer>
        </>
      ) : null}
      {show('mg') ? (
        <Layer cam={cam} base={base} depth={1}>
          <Building tod={tod} />
          <Tree x={1150} y={1500} s={1.3} seed={31} kind="mango" tint={rain ? -0.2 : 0} />
          <Tree x={4500} y={1500} s={1.25} seed={33} tint={rain ? -0.2 : 0} />
          {/* field */}
          <rect x={-3000} y={1500} width={10000} height={1300} fill={rain ? '#76875f' : '#97a865'} />
          {Array.from({length: 90}).map((_, i) => {
            const x = -2500 + rand(i * 2.3) * 8000;
            const y = 1560 + rand(i * 3.7) * 900;
            return <path key={i} d={`M${x},${y} q-3,-12 -8,-20 M${x + 5},${y} q1,-16 4,-26 M${x + 9},${y} q5,-10 12,-15`} stroke={rain ? '#4f6640' : '#6f8a45'} strokeWidth={3} strokeLinecap="round" fill="none" />;
          })}
          {Array.from({length: 14}).map((_, i) => (
            <ellipse key={`b${i}`} cx={-2000 + rand(i * 5.1) * 7000} cy={1640 + rand(i * 6.3) * 700} rx={120 + rand(i) * 160} ry={26 + rand(i * 2) * 20} fill="#b9a57e" opacity={0.55} />
          ))}
          {/* path from gate to building */}
          <path d="M760,1620 C1400,1600 2200,1580 2650,1560 L2850,1560 C2400,1600 1500,1700 900,1760Z" fill="#c8b48e" opacity={0.85} />
          {rain ? (
            <g>
              <Puddle cx={1600} cy={1700} rx={260} ry={40} frame={frame} seed={1} />
              <Puddle cx={2600} cy={1820} rx={340} ry={48} frame={frame} seed={2} />
              <Puddle cx={3500} cy={1680} rx={200} ry={30} frame={frame} seed={3} />
            </g>
          ) : null}
          {/* flag pole */}
          <g>
            <rect x={3000} y={900} width={16} height={700} fill="#d8d8dc" stroke={INK} strokeWidth={2} />
            <rect x={2960} y={1580} width={96} height={40} fill="#b8ad99" stroke={INK} strokeWidth={2} />
            <g transform={`translate(3016 920) skewY(${Math.sin(frame / 12) * 3})`}>
              <rect x={0} y={0} width={220} height={132} fill="#006a4e" stroke={INK} strokeWidth={2.5} />
              <circle cx={99} cy={66} r={44} fill="#f42a41" />
            </g>
          </g>
          <Gate />
          {actorsBack}
          {actors}
        </Layer>
      ) : null}
      {show('fg') && !hideFg ? (
        <Layer cam={cam} base={base} depth={1.35}>
          <Tree x={420} y={2330} s={2.0} seed={41} tint={rain ? -0.25 : -0.05} />
          <rect x={-3000} y={2190} width={10000} height={500} fill={rain ? '#55663f' : '#6f8a45'} />
          {Array.from({length: 70}).map((_, i) => {
            const x = -1000 + i * 90 + rand(i * 1.9) * 60;
            return <path key={i} d={`M${x},2200 q-6,-24 -16,-40 M${x + 10},2200 q2,-30 8,-52 M${x + 18},2200 q10,-20 24,-30`} stroke={rain ? '#3f5230' : '#56702f'} strokeWidth={5} strokeLinecap="round" fill="none" />;
          })}
          <g>
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} cx={3950 + k * 90} cy={2150 - (k % 2) * 40} r={110} fill={rain ? '#3f5a38' : '#4f7a3f'} stroke={INK} strokeWidth={3} />
            ))}
          </g>
          {fg}
        </Layer>
      ) : null}
      {rain ? <Rain w={1920} h={1080} frame={frame} density={260} /> : null}
    </g>
  );
};
