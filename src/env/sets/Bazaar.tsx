import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {CorrugatedTin, Floor, SignBoard, Sky, Tree, WoodPlanks, PlasterWall} from '../textures';
import {ElectricPole, Rickshaw} from '../vehicles';
import {INK} from '../../design/tokens';
import {rand, shade} from '../../utils/geom';

// Bazaar lane with Hashem Chacha's grocery (মুদি দোকান). Shop floor raised; road y=1560.
export const BAZAAR = {
  road: 1560,
  shopFloor: 1440,
  counterTop: 1240,
  base: {x: 1600, y: 1130, zoom: 0.56} as Cam,
  shopMedium: {x: 1500, y: 1180, zoom: 1.0} as Cam,
};

const Sack: React.FC<{x: number; y: number; color?: string; grain?: string}> = ({x, y, color = '#d8c79a', grain = '#f3efe2'}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-70,0 Q-80,-120 -60,-150 L60,-150 Q80,-120 70,0Z" fill={color} stroke={INK} strokeWidth={2.5} />
    <path d="M-62,-150 Q0,-175 62,-150 L56,-128 Q0,-148 -56,-128Z" fill={shade(color, -0.12)} stroke={INK} strokeWidth={2} />
    <ellipse cx={0} cy={-150} rx={56} ry={14} fill={grain} stroke={INK} strokeWidth={1.5} />
    {Array.from({length: 14}).map((_, i) => (
      <circle key={i} cx={-44 + rand(i + x) * 88} cy={-152 + (rand(i * 3 + x) - 0.5) * 14} r={2.5} fill={shade(grain, -0.25)} />
    ))}
    {Array.from({length: 6}).map((_, i) => (
      <line key={`w${i}`} x1={-60 + i * 22} y1={-120} x2={-64 + i * 24} y2={-6} stroke={shade(color, -0.15)} strokeWidth={1.5} />
    ))}
  </g>
);

export const BazaarSet: React.FC<SetProps> = ({uid = '', cam = BAZAAR.base, tod = 'day', frame = 0, actors, actorsBack, fg, hideFg}) => {
  const base = BAZAAR.base;
  return (
    <g>
      <desc>env:bazaar</desc>
      <Layer cam={cam} base={base} depth={0.25}>
        <Sky x={-3000} y={-1400} w={10000} h={3000} tod={tod} id={`bazSky${uid}`} />
      </Layer>
      <Layer cam={cam} base={base} depth={0.55}>
        <Tree x={300} y={1450} s={1.3} seed={51} kind="mango" />
        <Tree x={3300} y={1450} s={1.4} seed={52} />
        <Tree x={2600} y={1450} s={1.2} seed={53} kind="palm" />
      </Layer>
      <Layer cam={cam} base={base} depth={1}>
        {/* M15: two more distinct neighbours so the POV walk (SH43) never runs off the street or repeats a facade */}
        <PlasterWall x={-1560} y={800} w={1160} h={640} color="#e3c9a8" seed={19} damp={0.5} chips={5} />
        <CorrugatedTin x={-1500} y={1010} w={1040} h={200} color="#7d8a8f" ridge={18} seed={23} rust={0.5} horizontal />
        <rect x={-1500} y={1210} width={1040} height={230} fill="#3b3330" stroke={INK} strokeWidth={2.5} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={`hw${i}`}>
            <rect x={-1460 + i * 200} y={1250 + (i % 2) * 30} width={120} height={150 - (i % 2) * 30} fill={['#9aa3a6', '#c07a3a', '#5c6f7a', '#b9a36a', '#7a8f6a'][i]} stroke={INK} strokeWidth={2} />
            <line x1={-1460 + i * 200} y1={1300} x2={-1340 + i * 200} y2={1300} stroke={INK} strokeWidth={1.5} />
          </g>
        ))}
        <SignBoard x={-1440} y={870} w={920} h={110} text="হার্ডওয়্যার" bg="#5a4a7a" size={54} />
        <PlasterWall x={3360} y={700} w={1240} h={740} color="#d4dcc4" band="#c79a6a" bandH={90} seed={29} damp={0.6} chips={4} />
        <rect x={3420} y={980} width={520} height={460} fill="#6b4b33" stroke={INK} strokeWidth={2.5} />
        <rect x={4000} y={1000} width={540} height={300} fill="#bcd4dc" stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((r) => (
          <g key={`st${r}`}>
            <rect x={3440} y={1040 + r * 120} width={480} height={10} fill="#4a3322" />
            {Array.from({length: 9}).map((_, i) => (
              <rect key={i} x={3450 + i * 52} y={1040 + r * 120 - 70 + (i % 2) * 10} width={38} height={70 - (i % 2) * 10} fill={['#efe6cf', '#2b6aa8', '#e0442e', '#f2c23c', '#2f8a57'][(i + r * 2) % 5]} stroke={INK} strokeWidth={1.2} />
            ))}
          </g>
        ))}
        {[4040, 4200, 4360].map((x, i) => (
          <rect key={`wx${i}`} x={x} y={1150 - i * 20} width={130} height={130 + i * 20} rx={6} fill={['#e8d27a', '#c0392b', '#7aa0c8'][i]} stroke={INK} strokeWidth={2} opacity={0.85} />
        ))}
        <SignBoard x={3480} y={780} w={1000} h={120} text="লাইব্রেরি ও স্টেশনারি" bg="#2f6a5a" size={50} />
        {/* left neighbour: cloth shop */}
        <PlasterWall x={-400} y={720} w={1100} h={720} color="#d9c9a6" seed={11} damp={0.6} chips={4} />
        <rect x={-340} y={980} width={980} height={460} fill="#4c3a3a" stroke={INK} strokeWidth={2.5} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-320 + i * 120} y={1000} width={100} height={300} fill={['#c0392b', '#2f6d9a', '#e3b23c', '#2f8a57', '#8e44ad', '#d35400', '#16a085', '#7f97a8'][i]} stroke={INK} strokeWidth={2} />
        ))}
        <SignBoard x={-260} y={790} w={820} h={110} text="বস্ত্রালয়" bg="#7a2f2b" size={56} />
        {/* Hashem's grocery */}
        <PlasterWall x={760} y={640} w={1500} h={800} color="#e6dcc0" band="#a7b9a2" bandH={120} seed={13} damp={0.7} chips={6} />
        <rect x={820} y={900} width={1380} height={540} fill="#5a4636" stroke={INK} strokeWidth={3} />
        {/* shelves */}
        {[960, 1060, 1160].map((sy, r) => (
          <g key={sy}>
            <rect x={840} y={sy} width={1340} height={12} fill="#6e4628" stroke={INK} strokeWidth={2} />
            {Array.from({length: 22}).map((_, i) => (
              <rect key={i} x={850 + i * 60} y={sy - 60 + (i % 3) * 8} width={46} height={60 - (i % 3) * 8} rx={4} fill={['#d98a3a', '#e8d27a', '#7aa0c8', '#c0392b', '#2f8a57', '#efe6cf'][(i + r) % 6]} stroke={INK} strokeWidth={1.5} />
            ))}
          </g>
        ))}
        {/* hanging sachet strips */}
        {[880, 960, 2060, 2140].map((sx, i) => (
          <g key={sx}>
            <line x1={sx} y1={900} x2={sx} y2={1120} stroke="#3a3a3a" strokeWidth={2} />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <rect key={k} x={sx - 24} y={912 + k * 34} width={48} height={30} rx={3} fill={['#e0442e', '#f2c23c', '#2f8a57', '#2b6aa8'][(i + k) % 4]} stroke={INK} strokeWidth={1.5} />
            ))}
          </g>
        ))}
        {actorsBack}
        {/* raised floor / counter */}
        <rect x={760} y={BAZAAR.shopFloor} width={1500} height={120} fill="#a39a8c" stroke={INK} strokeWidth={3} />
        <WoodPlanks x={1150} y={BAZAAR.counterTop + 20} w={700} h={BAZAAR.shopFloor - BAZAAR.counterTop - 20} color="#7a4f2e" plank={40} seed={4} />
        <rect x={1130} y={BAZAAR.counterTop} width={740} height={22} fill="#6a4226" stroke={INK} strokeWidth={3} />
        {/* hand scale on counter */}
        <g transform={`translate(1700 ${BAZAAR.counterTop})`}>
          <rect x={-6} y={-150} width={12} height={150} fill="#5a5f62" stroke={INK} strokeWidth={2} />
          <line x1={-110} y1={-140} x2={110} y2={-140} stroke="#5a5f62" strokeWidth={8} />
          {[-110, 110].map((dx) => (
            <g key={dx}>
              <line x1={dx} y1={-140} x2={dx - 30} y2={-70} stroke="#3a3a3a" strokeWidth={2} />
              <line x1={dx} y1={-140} x2={dx + 30} y2={-70} stroke="#3a3a3a" strokeWidth={2} />
              <path d={`M${dx - 44},-70 Q${dx},-40 ${dx + 44},-70Z`} fill="#b7a46a" stroke={INK} strokeWidth={2} />
            </g>
          ))}
        </g>
        <rect x={1260} y={BAZAAR.counterTop - 50} width={130} height={50} rx={6} fill="#efe6cf" stroke={INK} strokeWidth={2} />
        {/* sacks in front */}
        <Sack x={880} y={BAZAAR.shopFloor + 10} color="#d8c79a" grain="#f3efe2" />
        <Sack x={1030} y={BAZAAR.shopFloor + 10} color="#c9b27a" grain="#e2a23c" />
        <Sack x={1980} y={BAZAAR.shopFloor + 10} color="#d8c79a" grain="#c96a3a" />
        <Sack x={2130} y={BAZAAR.shopFloor + 10} color="#cdb98a" grain="#f0e6c0" />
        <CorrugatedTin x={700} y={560} w={1620} h={90} color="#8e979a" ridge={16} seed={8} rust={0.6} horizontal />
        <rect x={700} y={560} width={1620} height={90} fill="none" stroke={INK} strokeWidth={3} />
        <SignBoard x={1150} y={680} w={720} h={130} text="মুদি দোকান" bg="#1f5e3a" size={58} />
        {/* right neighbour: pharmacy shutter */}
        <PlasterWall x={2260} y={760} w={1100} h={680} color="#cfd8d2" seed={15} damp={0.5} chips={3} />
        <CorrugatedTin x={2320} y={960} w={980} h={480} color="#8f9598" ridge={22} seed={17} rust={0.3} horizontal />
        <SignBoard x={2420} y={820} w={780} h={110} text="ফার্মেসী" bg="#2f6d9a" size={56} />
        <ElectricPole x={2280} y={1560} h={1500} toX={-200} toH={1450} />
        {/* road */}
        <rect x={-3000} y={1560} width={10000} height={900} fill="#b0a593" />
        <Floor x={-3000} y={1560} w={10000} h={900} color="#b0a593" seed={61} cracks={20} wet={0.3} />
        <Rickshaw x={2800} y={1880} s={0.8} seed={2} frame={frame} />
        {actors}
      </Layer>
      {!hideFg ? (
        <Layer cam={cam} base={base} depth={1.3}>
          {fg}
        </Layer>
      ) : null}
    </g>
  );
};
