import React from 'react';
import {INK} from '../design/tokens';
import {shade} from '../utils/geom';

/** Bangladeshi local bus, side view, facing right. Origin = ground under front wheel area (left-bottom of body = 0,0 is rear bottom). Length ~10.5 m at M=248. */
export const LocalBus: React.FC<{x: number; y: number; s?: number; frame?: number; speed?: number; scheme?: number; flip?: boolean; route?: string}> = ({x, y, s = 1, frame = 0, speed = 0, scheme = 0, flip = false, route = 'লোকাল'}) => {
  const L = 2600;
  const H = 780;
  const schemes = [
    {body: '#d9452e', stripe: '#f2c23c', stripe2: '#2a6db5', roof: '#efe4cf'},
    {body: '#2f8a57', stripe: '#f2d04a', stripe2: '#d24a2e', roof: '#e9e2cf'},
    {body: '#2b6aa8', stripe: '#f0f0ea', stripe2: '#e0a52b', roof: '#ece6d6'},
  ];
  const c = schemes[scheme % schemes.length];
  const wheelR = 120;
  const rot = ((frame * speed) / (2 * Math.PI * wheelR)) * 360;
  const wheel = (wx: number, key: string) => (
    <g key={key} transform={`translate(${wx} ${-wheelR})`}>
      <circle r={wheelR} fill="#1d1b1b" stroke={INK} strokeWidth={4} />
      <circle r={wheelR * 0.55} fill="#8d8f92" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${rot})`}>
        {[0, 60, 120].map((a) => (
          <rect key={a} x={-6} y={-wheelR * 0.5} width={12} height={wheelR} fill="#5c5e61" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={16} fill="#2b2b2b" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={L / 2} cy={-6} rx={L * 0.52} ry={30} fill="rgba(20,10,5,0.25)" />
      {/* body */}
      <path d={`M40,${-wheelR * 0.9} L40,${-H + 70} Q40,${-H} 120,${-H} L${L - 260},${-H} Q${L - 120},${-H} ${L - 70},${-H + 120} L${L - 20},${-H + 380} L${L - 20},${-wheelR * 0.9}Z`} fill={c.body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* roof rack */}
      <rect x={160} y={-H - 50} width={L - 520} height={14} fill="#3a3a3a" />
      {[200, 600, 1000, 1400, 1800].map((rx) => (
        <rect key={rx} x={rx} y={-H - 50} width={12} height={50} fill="#3a3a3a" />
      ))}
      <rect x={300} y={-H - 110} width={420} height={60} rx={8} fill="#8a6a4a" stroke={INK} strokeWidth={3} />
      <rect x={760} y={-H - 90} width={260} height={40} rx={8} fill="#5b7a8a" stroke={INK} strokeWidth={3} />
      {/* stripes */}
      <rect x={40} y={-H + 380} width={L - 60} height={46} fill={c.stripe} />
      <rect x={40} y={-H + 440} width={L - 60} height={22} fill={c.stripe2} />
      <rect x={40} y={-260} width={L - 60} height={30} fill={c.stripe} />
      {/* windows */}
      {Array.from({length: 8}).map((_, i) => (
        <g key={i}>
          <rect x={120 + i * 245} y={-H + 110} width={200} height={240} rx={14} fill="#a9c6d3" stroke={INK} strokeWidth={4} />
          <rect x={120 + i * 245} y={-H + 110} width={200} height={110} rx={10} fill="#c9dde5" opacity={0.6} />
          <line x1={120 + i * 245} y1={-H + 230} x2={320 + i * 245} y2={-H + 230} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* door */}
      <rect x={L - 520} y={-H + 110} width={170} height={H - 110 - 40} rx={10} fill="#3b4a52" stroke={INK} strokeWidth={4} />
      <rect x={L - 500} y={-H + 130} width={130} height={220} rx={8} fill="#a9c6d3" stroke={INK} strokeWidth={3} />
      {/* windshield */}
      <path d={`M${L - 250},${-H + 40} Q${L - 120},${-H + 40} ${L - 80},${-H + 140} L${L - 40},${-H + 360} L${L - 250},${-H + 360}Z`} fill="#9dbccb" stroke={INK} strokeWidth={4} />
      {/* route board */}
      <rect x={L - 300} y={-H + 6} width={220} height={52} rx={6} fill="#fbf3df" stroke={INK} strokeWidth={3} />
      <text x={L - 190} y={-H + 46} fontFamily="Hind Siliguri" fontWeight={700} fontSize={36} textAnchor="middle" fill="#2a1d18">
        {route}
      </text>
      {/* painted flower motif */}
      {[300, 900, 1500].map((fx) => (
        <g key={fx} transform={`translate(${fx} ${-H + 520})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-26} rx={14} ry={26} fill={shade(c.stripe, 0.2)} stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />
          ))}
          <circle r={12} fill={c.stripe2} stroke={INK} strokeWidth={2} />
        </g>
      ))}
      {/* dents & dirt */}
      <path d={`M60,${-200} Q${L / 2},${-170} ${L - 40},${-210}`} stroke="#4a3a2a" strokeWidth={30} opacity={0.18} fill="none" />
      <rect x={L - 60} y={-200} width={50} height={40} rx={6} fill="#f6e9a8" stroke={INK} strokeWidth={3} />
      <rect x={20} y={-200} width={40} height={36} rx={6} fill="#c43a2a" stroke={INK} strokeWidth={3} />
      {/* bumper */}
      <rect x={L - 60} y={-wheelR * 0.95} width={70} height={36} rx={8} fill="#3a3a3a" stroke={INK} strokeWidth={3} />
      {wheel(420, 'w1')}
      {wheel(L - 620, 'w2')}
    </g>
  );
};

/** Pedal rickshaw, side view facing right. Origin = ground under rear wheel centre. */
export const Rickshaw: React.FC<{x: number; y: number; s?: number; frame?: number; speed?: number; flip?: boolean; hood?: string; seed?: number}> = ({x, y, s = 1, frame = 0, speed = 0, flip = false, hood = '#2f5e8a', seed = 0}) => {
  const R = 95;
  const rot = ((frame * speed) / (2 * Math.PI * R)) * 360;
  const wheel = (wx: number, r: number, key: string) => (
    <g key={key} transform={`translate(${wx} ${-r})`}>
      <circle r={r} fill="none" stroke="#1d1b1b" strokeWidth={10} />
      <g transform={`rotate(${rot * (R / r)})`}>
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos((i / 12) * Math.PI * 2) * r} y2={Math.sin((i / 12) * Math.PI * 2) * r} stroke="#9a9a9a" strokeWidth={2} />
        ))}
      </g>
      <circle r={10} fill="#3a3a3a" />
    </g>
  );
  const panel = ['#d63d3d', '#2f8a57', '#e0a52b'][seed % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={200} cy={-4} rx={360} ry={18} fill="rgba(20,10,5,0.22)" />
      {wheel(0, R, 'r1')}
      {/* frame */}
      <path d={`M0,${-R} L180,${-R - 30} L560,${-R - 40} L620,${-R}`} stroke="#2b2b2b" strokeWidth={14} fill="none" strokeLinejoin="round" />
      <path d={`M520,${-R - 40} L540,${-330}`} stroke="#2b2b2b" strokeWidth={12} />
      <path d={`M500,${-340} L600,${-345}`} stroke="#2b2b2b" strokeWidth={10} strokeLinecap="round" />
      <path d={`M380,${-R - 40} L400,${-260} L460,${-262}`} stroke="#2b2b2b" strokeWidth={10} fill="none" />
      <ellipse cx={440} cy={-266} rx={40} ry={12} fill="#3a2a22" stroke={INK} strokeWidth={3} />
      {wheel(620, 78, 'r2')}
      {/* passenger seat box + back panel */}
      <rect x={-90} y={-330} width={240} height={150} rx={18} fill={panel} stroke={INK} strokeWidth={4} />
      <rect x={-70} y={-310} width={200} height={110} rx={12} fill="#fbf0d5" stroke={INK} strokeWidth={3} />
      <circle cx={30} cy={-255} r={34} fill="#e85d4a" stroke={INK} strokeWidth={3} />
      <path d="M-40,-230 Q30,-290 100,-230" fill="none" stroke="#2f8a57" strokeWidth={8} />
      <rect x={-100} y={-200} width={270} height={30} rx={8} fill="#c9b37a" stroke={INK} strokeWidth={3} />
      {/* hood */}
      <path d="M-110,-330 Q-120,-560 60,-580 Q200,-580 210,-340 L170,-330 Q170,-520 60,-530 Q-60,-520 -70,-330Z" fill={hood} stroke={INK} strokeWidth={4} />
      {[-0.6, -0.2, 0.2].map((k, i) => (
        <path key={i} d={`M${60 + k * 150},-575 Q${60 + k * 170},-450 ${60 + k * 190},-335`} stroke={shade(hood, -0.25)} strokeWidth={4} fill="none" />
      ))}
      {/* tassels */}
      {[-60, 0, 60, 120].map((tx) => (
        <path key={tx} d={`M${tx},-330 l0,22`} stroke="#e0a52b" strokeWidth={5} />
      ))}
    </g>
  );
};

/** Electric pole with crossarm and sagging wires (wires drawn from pole to `toX`). */
export const ElectricPole: React.FC<{x: number; y: number; h?: number; toX?: number; toH?: number}> = ({x, y, h = 1700, toX, toH}) => (
  <g>
    <rect x={x - 16} y={y - h} width={32} height={h} fill="#9a9690" stroke={INK} strokeWidth={3} />
    <rect x={x - 140} y={y - h + 70} width={280} height={20} fill="#6c6862" stroke={INK} strokeWidth={2.5} />
    {[-120, -40, 40, 120].map((dx) => (
      <rect key={dx} x={x + dx - 6} y={y - h + 50} width={12} height={22} fill="#e8e2d0" stroke={INK} strokeWidth={1.5} />
    ))}
    <rect x={x - 40} y={y - h + 200} width={80} height={110} rx={6} fill="#6d7476" stroke={INK} strokeWidth={2.5} />
    {toX !== undefined
      ? [-120, -40, 40, 120].map((dx, i) => {
          const th = toH ?? h;
          const x2 = toX + dx;
          const y1 = y - h + 52;
          const y2 = y - th + 52;
          return <path key={dx} d={`M${x + dx},${y1} Q${(x + dx + x2) / 2},${Math.max(y1, y2) + 90 + i * 14} ${x2},${y2}`} stroke="#2a2626" strokeWidth={3} fill="none" />;
        })
      : null}
    {/* tangle of cables */}
    <path d={`M${x - 16},${y - h + 330} q-40,40 -10,90 q30,40 -20,90`} stroke="#2a2626" strokeWidth={4} fill="none" />
    <path d={`M${x + 16},${y - h + 320} q50,30 10,80`} stroke="#2a2626" strokeWidth={4} fill="none" />
  </g>
);
