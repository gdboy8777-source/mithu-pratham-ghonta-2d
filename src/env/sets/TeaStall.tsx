import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {BrickWall, CorrugatedTin, Floor, PlasterWall, SignBoard, Sky, Tree, WoodPlanks, Puddle, Rain} from '../textures';
import {ElectricPole, LocalBus, Rickshaw} from '../vehicles';
import {BiscuitJar, Book, Kettle, Stove, TeaCup, Coins} from '../../props/Props';
import {INK} from '../../design/tokens';
import {rand, shade} from '../../utils/geom';

export const STALL = {
  ground: 1520, // pavement top (customers, bench)
  platform: 1460, // stall floor (Rehana / Mithu behind counter)
  counterTop: 1236,
  benchSeat: 1408,
  benchX: [640, 1180] as [number, number],
  behindCounterX: 1000,
  stoveX: 1390,
  kettleX: [1255, 1390, 1515],
  jarX: 720,
  base: {x: 2150, y: 1230, zoom: 0.46} as Cam,
  medium: {x: 1060, y: 1210, zoom: 1.0} as Cam,
  counterClose: {x: 1180, y: 1180, zoom: 1.9} as Cam,
};

const FarTown: React.FC<{tod: string}> = ({tod}) => {
  const lit = tod === 'dawn4' || tod === 'night';
  const blds = [
    {x: -1400, w: 700, h: 1050, c: '#d9cdb4'},
    {x: -650, w: 560, h: 1250, c: '#c9b9a0'},
    {x: -40, w: 620, h: 900, c: '#e2d6bd'},
    {x: 2050, w: 640, h: 1150, c: '#d4c2a5'},
    {x: 2740, w: 520, h: 980, c: '#bfae95'},
    {x: 3310, w: 760, h: 1280, c: '#dccfb6'},
    {x: 4120, w: 600, h: 1040, c: '#cdbda3'},
    {x: 4770, w: 700, h: 1180, c: '#d8c8ad'},
    {x: 5520, w: 640, h: 960, c: '#c6b59b'},
  ];
  return (
    <g>
      {blds.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={1500 - b.h} width={b.w} height={b.h} fill={b.c} stroke={INK} strokeWidth={3} />
          <rect x={b.x - 10} y={1500 - b.h - 18} width={b.w + 20} height={22} fill={shade(b.c, -0.15)} stroke={INK} strokeWidth={2} />
          {Array.from({length: Math.floor((b.h - 300) / 260)}).map((_, r) =>
            Array.from({length: Math.floor(b.w / 170)}).map((__, k) => {
              const on = lit && rand(i * 31 + r * 7 + k) > 0.75;
              return (
                <g key={`${r}_${k}`}>
                  <rect x={b.x + 50 + k * 170} y={1500 - b.h + 70 + r * 260} width={100} height={130} fill={on ? '#ffd98a' : '#6f8a94'} stroke={INK} strokeWidth={2} />
                  <line x1={b.x + 100 + k * 170} y1={1500 - b.h + 70 + r * 260} x2={b.x + 100 + k * 170} y2={1500 - b.h + 200 + r * 260} stroke="#2d2b2a" strokeWidth={3} />
                  <rect x={b.x + 40 + k * 170} y={1500 - b.h + 200 + r * 260} width={120} height={10} fill={shade(b.c, -0.2)} />
                </g>
              );
            }),
          )}
          {/* black water tank on roof */}
          {i % 2 === 0 ? <rect x={b.x + b.w * 0.6} y={1500 - b.h - 110} width={110} height={95} rx={14} fill="#2b2b2b" stroke={INK} strokeWidth={2} /> : null}
          {/* ground-floor shutters */}
          <rect x={b.x + 30} y={1260} width={b.w - 60} height={240} fill="#8f9598" stroke={INK} strokeWidth={2} />
          {Array.from({length: 10}).map((_, k) => (
            <line key={k} x1={b.x + 30} y1={1270 + k * 23} x2={b.x + b.w - 30} y2={1270 + k * 23} stroke="#6f7578" strokeWidth={2} />
          ))}
        </g>
      ))}
      <SignBoard x={2110} y={1150} w={520} h={95} text="ফার্মেসী" bg="#2f6d9a" size={48} />
      <SignBoard x={3360} y={1140} w={600} h={100} text="মেসার্স হোটেল ও রেস্টুরেন্ট" bg="#8a2f2b" size={40} />
      <SignBoard x={4800} y={1150} w={560} h={95} text="কাপড়ের দোকান" bg="#3b6a3f" size={44} />
      <Tree x={1700} y={1500} s={1.4} seed={3} />
      <Tree x={-260} y={1500} s={1.1} seed={8} kind="mango" />
      <Tree x={4500} y={1500} s={1.25} seed={11} />
      <Tree x={6150} y={1500} s={1.3} seed={14} kind="palm" />
    </g>
  );
};

const StallStructure: React.FC<{tod: string; frame: number; shutter: number; inside?: React.ReactNode}> = ({tod, frame, shutter, inside}) => {
  const night = tod === 'dawn4' || tod === 'night';
  return (
    <g>
      {/* platform */}
      <rect x={470} y={1460} width={1160} height={62} fill="#a39a8c" stroke={INK} strokeWidth={3} />
      <Floor x={472} y={1462} w={1156} h={58} color="#a39a8c" seed={7} cracks={3} wet={0.2} />
      {/* back wall */}
      <BrickWall x={520} y={890} w={1060} h={572} color="#9c5539" seed={5} soot={0.55} />
      {/* shelves */}
      {[1060, 1180].map((sy, i) => (
        <g key={sy}>
          <rect x={560} y={sy} width={980} height={16} fill="#6e4628" stroke={INK} strokeWidth={2.5} />
          <rect x={600} y={sy + 16} width={10} height={30} fill="#4e3220" />
          <rect x={1480} y={sy + 16} width={10} height={30} fill="#4e3220" />
          {i === 0 ? (
            <g>
              {[620, 680, 740, 800, 860].map((cx) => (
                <TeaCup key={cx} x={cx} y={sy} s={0.62} />
              ))}
              <rect x={930} y={sy - 90} width={70} height={90} rx={6} fill="#c93a2e" stroke={INK} strokeWidth={2.5} />
              <text x={965} y={sy - 40} fontFamily="Hind Siliguri" fontWeight={700} fontSize={20} textAnchor="middle" fill="#fbf3df">
                চা পাতা
              </text>
              <rect x={1020} y={sy - 80} width={64} height={80} rx={6} fill="#e3d9c0" stroke={INK} strokeWidth={2.5} />
              <text x={1052} y={sy - 34} fontFamily="Hind Siliguri" fontWeight={700} fontSize={20} textAnchor="middle" fill="#3b2b26">
                চিনি
              </text>
              <path d={`M1110,${sy} L1120,${sy - 70} L1190,${sy - 70} L1200,${sy}Z`} fill="#c9ccd0" stroke={INK} strokeWidth={2.5} />
              <rect x={1250} y={sy - 60} width={110} height={60} rx={4} fill="#5a7a6a" stroke={INK} strokeWidth={2} />
              <Book kind="credit" x={1420} y={sy - 42} s={0.42} rot={-90} />
            </g>
          ) : (
            <g>
              {[600, 650, 700].map((cx, k) => (
                <rect key={cx} x={cx} y={sy - 70} width={40} height={70} rx={4} fill={['#e8d27a', '#d98a3a', '#7aa0c8'][k]} stroke={INK} strokeWidth={2} />
              ))}
              <rect x={760} y={sy - 50} width={160} height={50} rx={4} fill="#efe6cf" stroke={INK} strokeWidth={2} />
              {[0, 1, 2, 3].map((k) => (
                <circle key={k} cx={780 + k * 40} cy={sy - 25} r={12} fill="#f6efe2" stroke={INK} strokeWidth={1.5} />
              ))}
            </g>
          )}
        </g>
      ))}
      {/* calendar */}
      <rect x={1330} y={930} width={150} height={110} fill="#fbf6ea" stroke={INK} strokeWidth={2.5} />
      <rect x={1330} y={930} width={150} height={50} fill="#5f9a6a" />
      <circle cx={1405} cy={955} r={18} fill="#e8b84a" />
      {Array.from({length: 15}).map((_, k) => (
        <rect key={k} x={1342 + (k % 5) * 27} y={990 + Math.floor(k / 5) * 15} width={18} height={9} fill="#d7cdb8" />
      ))}
      {/* posts */}
      {[515, 1585].map((px) => (
        <g key={px}>
          <rect x={px - 18} y={860} width={36} height={602} fill="#8a6a46" stroke={INK} strokeWidth={3} />
          {[0.2, 0.45, 0.7].map((k) => (
            <line key={k} x1={px - 18} y1={860 + 602 * k} x2={px + 18} y2={860 + 602 * k} stroke="#5f4630" strokeWidth={3} />
          ))}
        </g>
      ))}
      {/* hanging bulb */}
      <line x1={1050} y1={900} x2={1050} y2={960} stroke="#2a2626" strokeWidth={3} />
      <path d="M1036,960 L1064,960 L1058,975 L1042,975Z" fill="#3a3a3a" />
      <ellipse cx={1050} cy={992} rx={17} ry={21} fill={night ? '#fff2c4' : '#efe9da'} stroke={INK} strokeWidth={2} />
      {/* hanging snack strips */}
      {[620, 700, 780].map((sx, i) => (
        <g key={sx}>
          <line x1={sx} y1={900} x2={sx} y2={1040} stroke="#3a3a3a" strokeWidth={2} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={sx - 22} y={915 + k * 34} width={44} height={30} rx={3} fill={['#e0442e', '#f2c23c', '#2f8a57', '#2b6aa8'][(i + k) % 4]} stroke={INK} strokeWidth={1.8} />
          ))}
        </g>
      ))}
      {inside}
      {/* stove on counter-side shelf */}
      <Stove x={STALL.stoveX} y={STALL.counterTop + 2} s={0.8} glow={night ? 1 : 0.75} />
      {/* counter */}
      <WoodPlanks x={560} y={STALL.counterTop + 20} w={980} h={1460 - STALL.counterTop - 20} color="#7a4f2e" plank={44} seed={9} wear={0.6} />
      <rect x={540} y={STALL.counterTop} width={1020} height={22} fill="#6a4226" stroke={INK} strokeWidth={3} />
      <path d={`M560,${STALL.counterTop + 120} q40,-10 80,6 q30,14 70,-4`} stroke="#5a3820" strokeWidth={8} fill="none" opacity={0.35} />
      <BiscuitJar x={STALL.jarX} y={STALL.counterTop} s={0.75} />
      <Coins x={880} y={STALL.counterTop} s={0.8} />
      <TeaCup x={960} y={STALL.counterTop} s={0.7} tea="milk" />
      <Kettle x={STALL.kettleX[0]} y={STALL.counterTop - 112 * 0.72} s={0.72} soot={0.4} dent={1} />
      <Kettle x={STALL.kettleX[1]} y={STALL.counterTop - 78 - 112 * 0.72} s={0.72} soot={0.85} steam={0.7 + 0.3 * Math.sin(frame / 9)} />
      <Kettle x={STALL.kettleX[2]} y={STALL.counterTop - 112 * 0.72} s={0.72} soot={0.3} />
      {/* roof fascia & tin roof */}
      <CorrugatedTin x={420} y={800} w={1260} h={100} color="#8e979a" ridge={16} seed={3} rust={0.6} horizontal />
      <path d="M420,800 L1680,800 L1680,900 L420,900Z" fill="none" stroke={INK} strokeWidth={3} />
      <path d="M420,900 Q1050,915 1680,900" stroke="#5a5f62" strokeWidth={6} fill="none" />
      <SignBoard x={960} y={720} w={180} h={84} text="চা" bg="#f2c23c" fg="#5a1f18" size={58} />
      {/* shutter */}
      {shutter > 0 ? (
        <g>
          <CorrugatedTin x={530} y={900} w={1040} h={560 * shutter} color="#7f878a" ridge={20} seed={6} rust={0.5} horizontal />
          <rect x={530} y={900} width={1040} height={560 * shutter} fill="none" stroke={INK} strokeWidth={3} />
          <rect x={1020} y={900 + 560 * shutter - 30} width={60} height={18} rx={4} fill="#4a4a4a" stroke={INK} strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};

export const Bench: React.FC<{x0: number; x1: number; ground: number; seat: number; seed?: number}> = ({x0, x1, ground, seat, seed = 2}) => (
  <g>
    <rect x={x0 + 30} y={seat + 20} width={22} height={ground - seat - 20} fill="#5a3820" stroke={INK} strokeWidth={2.5} />
    <rect x={x1 - 52} y={seat + 20} width={22} height={ground - seat - 20} fill="#5a3820" stroke={INK} strokeWidth={2.5} />
    <rect x={x0 + 40} y={ground - 50} width={x1 - x0 - 80} height={12} fill="#4e3220" stroke={INK} strokeWidth={2} />
    <WoodPlanks x={x0} y={seat} w={x1 - x0} h={24} color="#7f5532" plank={12} seed={seed} wear={0.8} />
  </g>
);

export const TeaStallSet: React.FC<SetProps & {shutter?: number; bus?: {x: number; scheme?: number; speed?: number}; rain?: boolean}> = ({uid = '', cam = STALL.base, tod = 'day', frame = 0, actors, actorsBack, fg, hideFg, only, shutter = 0, bus, rain}) => {
  const base = STALL.base;
  const show = (l: 'bg' | 'mg' | 'fg') => !only || only === l;
  return (
    <g>
      <desc>env:stall</desc>
      {rain || tod === 'rain' ? <desc>wx:rain</desc> : null}
      {bus ? <desc>{`bus:${Math.round(bus.x)}:${bus.speed ?? 30}`}</desc> : null}
      {show('bg') ? (
        <>
          <Layer cam={cam} base={base} depth={0.25}>
            <Sky x={-3000} y={-1400} w={10000} h={3000} tod={tod} id={`stallSky${uid}`} />
          </Layer>
          <Layer cam={cam} base={base} depth={0.5}>
            <FarTown tod={tod} />
          </Layer>
          <Layer cam={cam} base={base} depth={0.75}>
            <ElectricPole x={1880} y={1510} h={1550} toX={3900} toH={1500} />
            <ElectricPole x={3900} y={1510} h={1500} toX={5900} toH={1500} />
            <ElectricPole x={-100} y={1510} h={1500} toX={1880} toH={1550} />
            {/* neighbouring single-storey tin shops */}
            <g>
              <CorrugatedTin x={1900} y={1050} w={700} h={460} color="#9aa2a4" ridge={18} seed={12} rust={0.5} />
              <rect x={1900} y={1050} width={700} height={460} fill="none" stroke={INK} strokeWidth={3} />
              <rect x={1960} y={1180} width={580} height={330} fill="#4a5256" stroke={INK} strokeWidth={2.5} />
              <rect x={1880} y={1010} width={740} height={50} fill="#7d8588" stroke={INK} strokeWidth={2.5} />
              <SignBoard x={2010} y={1070} w={480} h={90} text="মুদি দোকান" bg="#7a2f2b" size={44} />
            </g>
          </Layer>
        </>
      ) : null}
      {show('mg') ? (
        <Layer cam={cam} base={base} depth={1}>
          {/* pavement & road */}
          <rect x={-3000} y={1500} width={10000} height={90} fill="#b4ab9c" />
          <Floor x={-3000} y={1500} w={10000} h={90} color="#b4ab9c" seed={21} cracks={18} wet={tod === 'rain' ? 1 : 0.2} />
          <rect x={-3000} y={1588} width={10000} height={26} fill="#8c857a" stroke={INK} strokeWidth={2.5} />
          <rect x={-3000} y={1614} width={10000} height={1200} fill={tod === 'rain' ? '#4f5458' : '#6a6b6b'} />
          {Array.from({length: 60}).map((_, i) => (
            <rect key={i} x={-3000 + i * 180} y={2050} width={90} height={14} fill="#d8d2c2" opacity={0.45} />
          ))}
          {Array.from({length: 26}).map((_, i) => (
            <ellipse key={`ph${i}`} cx={-2800 + i * 400 + rand(i) * 200} cy={1700 + rand(i * 3) * 600} rx={40 + rand(i * 5) * 60} ry={10 + rand(i * 7) * 12} fill="#565757" opacity={0.6} />
          ))}
          <Puddle cx={1700} cy={1720} rx={180} ry={30} frame={tod === 'rain' ? frame : 0} seed={2} />
          {/* bus stand bay with parked buses */}
          <LocalBus x={2700} y={1600} s={0.82} scheme={1} route="ঢাকা" />
          <LocalBus x={4950} y={1620} s={0.8} scheme={2} flip route="লোকাল" />
          <Rickshaw x={-200} y={1600} s={0.75} seed={1} hood="#7a2f2b" />
          <StallStructure tod={tod} frame={frame} shutter={shutter} inside={actorsBack} />
          <Bench x0={STALL.benchX[0]} x1={STALL.benchX[1]} ground={STALL.ground} seat={STALL.benchSeat} />
          {actors}
          {bus ? <LocalBus x={bus.x} y={2240} s={0.95} scheme={bus.scheme ?? 0} frame={frame} speed={bus.speed ?? 30} /> : null}
        </Layer>
      ) : null}
      {show('fg') && !hideFg ? (
        <Layer cam={cam} base={base} depth={1.3}>
          {/* bus stand shelter at right foreground */}
          <g>
            <rect x={3560} y={1000} width={40} height={1500} fill="#5d6a70" stroke={INK} strokeWidth={3} />
            <rect x={4380} y={1000} width={40} height={1500} fill="#5d6a70" stroke={INK} strokeWidth={3} />
            <CorrugatedTin x={3440} y={920} w={1100} h={100} color="#2f6d6a" ridge={18} seed={9} rust={0.5} horizontal />
            <rect x={3440} y={920} width={1100} height={100} fill="none" stroke={INK} strokeWidth={3} />
            <SignBoard x={3700} y={1030} w={560} h={100} text="বাসস্ট্যান্ড" bg="#1f5e3a" size={54} />
            <WoodPlanks x={3600} y={2050} w={780} h={36} color="#6a5a48" plank={18} seed={4} />
            <rect x={3640} y={2086} width={18} height={150} fill="#4a4038" />
            <rect x={4320} y={2086} width={18} height={150} fill="#4a4038" />
          </g>
          {fg}
        </Layer>
      ) : null}
      {rain
        ? (() => {
            // Rain only outdoors: the stall interior (under the tin roof) is masked out; drips fall from the roof edge.
            const sc = (wx: number, wy: number) => ({x: 960 + (wx - cam.x) * cam.zoom, y: 540 + (wy - cam.y) * cam.zoom});
            const a = sc(420, 905);
            const b = sc(1680, 1600);
            const id = `stallRainClip${uid}`;
            return (
              <g>
                <clipPath id={id}>
                  <path clipRule="evenodd" d={`M-10,-10 H1930 V1090 H-10 Z M${a.x},${a.y} H${b.x} V${b.y} H${a.x} Z`} />
                </clipPath>
                <g clipPath={`url(#${id})`}>
                  <Rain w={1920} h={1080} frame={frame} />
                </g>
                <g stroke="#dfe8ee" strokeWidth={Math.max(1.5, 1.2 * cam.zoom)} strokeLinecap="round" opacity={0.6}>
                  {Array.from({length: 26}).map((_, i) => {
                    const wx = 430 + i * 48 + rand(i * 7.1) * 20;
                    const ph = (frame * (6 + rand(i) * 3) + rand(i * 3.3) * 70) % 70;
                    const p0 = sc(wx, 905 + ph);
                    return <line key={i} x1={p0.x} y1={p0.y} x2={p0.x} y2={p0.y + 18 * cam.zoom} />;
                  })}
                </g>
              </g>
            );
          })()
        : null}
    </g>
  );
};
