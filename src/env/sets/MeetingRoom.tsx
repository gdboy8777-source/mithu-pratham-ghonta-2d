import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {PlasterWall, Floor, GrilleWindow, Tree, WoodPlanks, SignBoard} from '../textures';
import {INK} from '../../design/tokens';
import {shade} from '../../utils/geom';

// School meeting room / teachers' common room, frontal elevation. Floor line y=1480.
export const MEETING = {
  floor: 1480,
  tableTop: 1260,
  parentSeat: 1499, // bench seat (hip line) for the seated parents: floor+120 − MORA_H
  table: {x0: 620, x1: 1980},
  base: {x: 1500, y: 1060, zoom: 0.74} as Cam,
  rehanaClose: {x: 2250, y: 1330, zoom: 3.4} as Cam,
  tableClose: {x: 1300, y: 1120, zoom: 1.25} as Cam,
};

export const Chair: React.FC<{x: number; y: number; s?: number; back?: boolean; color?: string}> = ({x, y, s = 1, back = false, color = '#6a4226'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-220} width={14} height={220} fill={shade(color, -0.2)} stroke={INK} strokeWidth={2} />
    <rect x={46} y={-220} width={14} height={220} fill={shade(color, -0.2)} stroke={INK} strokeWidth={2} />
    {back ? <rect x={-60} y={-420} width={120} height={150} rx={8} fill={color} stroke={INK} strokeWidth={2.5} /> : null}
    {back ? <rect x={-60} y={-420} width={14} height={200} fill={shade(color, -0.1)} stroke={INK} strokeWidth={2} /> : null}
    {back ? <rect x={46} y={-420} width={14} height={200} fill={shade(color, -0.1)} stroke={INK} strokeWidth={2} /> : null}
    <rect x={-72} y={-236} width={144} height={22} rx={5} fill={shade(color, 0.08)} stroke={INK} strokeWidth={2.5} />
  </g>
);

export const MeetingRoomSet: React.FC<SetProps & {layout?: 'meeting' | 'common'}> = ({layout = 'meeting', uid = '', cam = MEETING.base, tod = 'neutral', frame = 0, actors, actorsBack, fg}) => {
  const base = MEETING.base;
  const fanAng = (frame * 8) % 360;
  return (
    <Layer cam={cam} base={base} depth={1}>
      <desc>env:meeting</desc>
      <PlasterWall x={-300} y={160} w={3200} h={1320} color="#ece3cb" band="#9bb4b8" bandH={360} seed={8} damp={0.35} chips={3} />
      <rect x={-300} y={160} width={3200} height={40} fill="#ddd2b8" />
      {/* windows */}
      {[1880, 2460].map((x, i) => (
        <GrilleWindow key={x} id={`mw${i}${uid}`} x={x} y={560} w={360} h={420} frame="#3f6f6a" outside={<g><rect x={x} y={560} width={360} height={420} fill="#cfe6ea" /><Tree x={x + 180} y={1120} s={0.7} seed={i + 3} /></g>} />
      ))}
      {/* steel almirah */}
      <g>
        <rect x={40} y={620} width={360} height={860} rx={8} fill="#7a8c8f" stroke={INK} strokeWidth={3} />
        <line x1={220} y1={630} x2={220} y2={1470} stroke={INK} strokeWidth={2.5} />
        <rect x={196} y={980} width={14} height={70} rx={4} fill="#c9ccd0" stroke={INK} strokeWidth={1.5} />
        <rect x={230} y={980} width={14} height={70} rx={4} fill="#c9ccd0" stroke={INK} strokeWidth={1.5} />
        <path d="M60,640 L60,1460" stroke="#a3b3b6" strokeWidth={8} opacity={0.6} />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={80 + k * 90} y={560 - k * 6} width={80} height={60 + k * 6} rx={3} fill={['#c9b37a', '#7a2f2b', '#2f6d9a'][k]} stroke={INK} strokeWidth={2} />
        ))}
      </g>
      {/* notice board */}
      <g>
        <rect x={720} y={420} width={760} height={420} rx={6} fill="#8a6a46" stroke={INK} strokeWidth={3} />
        <rect x={740} y={440} width={720} height={380} fill="#c9a777" />
        <SignBoard x={860} y={455} w={480} h={70} text="নোটিশ বোর্ড" bg="#2f4a3c" size={36} />
        {[[770, 550, 200, 240, '#fbf6ea', 'অভিভাবক সভা'], [1000, 560, 190, 200, '#fff7d6', 'পরীক্ষার রুটিন'], [1220, 545, 210, 250, '#eef4f7', 'ছুটির তালিকা']].map(([x, y, w, h, c, t], i) => (
          <g key={i} transform={`rotate(${[-2, 1.5, -1][i]} ${Number(x) + Number(w) / 2} ${y})`}>
            <rect x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={String(c)} stroke={INK} strokeWidth={2} />
            <circle cx={Number(x) + Number(w) / 2} cy={Number(y) + 12} r={7} fill="#c0392b" />
            <text x={Number(x) + Number(w) / 2} y={Number(y) + 50} fontFamily="Hind Siliguri" fontWeight={700} fontSize={22} textAnchor="middle" fill="#2a1d18">
              {String(t)}
            </text>
            {Array.from({length: 5}).map((_, k) => (
              <rect key={k} x={Number(x) + 18} y={Number(y) + 75 + k * 28} width={Number(w) - 36 - (k % 2) * 30} height={7} fill="#b9b0a0" />
            ))}
          </g>
        ))}
      </g>
      {/* wall clock */}
      <g transform="translate(1640 380)">
        <circle r={60} fill="#fbf8f0" stroke={INK} strokeWidth={3} />
        <circle r={60} fill="none" stroke="#2f4a3c" strokeWidth={6} />
        <line x1={0} y1={0} x2={22} y2={-26} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={-44} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </g>
      {/* ceiling fan */}
      <g transform="translate(1300 450)">
        <line x1={0} y1={-290} x2={0} y2={0} stroke="#3a3a3a" strokeWidth={6} />
        <ellipse rx={50} ry={20} fill="#6a6e70" stroke={INK} strokeWidth={2.5} />
        {[0, 120, 240].map((a) => {
          const ang = ((a + fanAng) * Math.PI) / 180;
          return <path key={a} d={`M0,0 L${Math.cos(ang) * 420},${Math.sin(ang) * 40}`} stroke="#8b9093" strokeWidth={34} strokeLinecap="round" />;
        })}
      </g>
      <Floor x={-300} y={1480} w={3200} h={600} color="#a8a094" seed={41} cracks={6} wet={0.05} />
      <rect x={-300} y={1470} width={3200} height={14} fill="#8a8274" />
      {layout === 'meeting' ? (
        <>
      {/* teachers' chairs behind table */}
      {[820, 1180, 1500, 1800].map((x) => (
        <Chair key={x} x={x} y={MEETING.floor} s={1} back />
      ))}
      {actorsBack}
      {/* long table with cloth */}
      <g>
        <rect x={MEETING.table.x0} y={MEETING.tableTop} width={MEETING.table.x1 - MEETING.table.x0} height={36} fill="#5a3820" stroke={INK} strokeWidth={3} />
        <path d={`M${MEETING.table.x0 - 10},${MEETING.tableTop} L${MEETING.table.x1 + 10},${MEETING.tableTop} L${MEETING.table.x1 + 10},${MEETING.tableTop + 170} Q${(MEETING.table.x0 + MEETING.table.x1) / 2},${MEETING.tableTop + 190} ${MEETING.table.x0 - 10},${MEETING.tableTop + 170}Z`} fill="#2f6d6a" stroke={INK} strokeWidth={3} />
        {Array.from({length: 9}).map((_, i) => (
          <path key={i} d={`M${MEETING.table.x0 + 70 + i * 145},${MEETING.tableTop + 10} q-8,80 6,170`} stroke="#25534f" strokeWidth={3} fill="none" />
        ))}
        {[MEETING.table.x0 + 30, MEETING.table.x1 - 60].map((x) => (
          <rect key={x} x={x} y={MEETING.tableTop + 170} width={30} height={MEETING.floor - MEETING.tableTop - 170} fill="#4e3220" stroke={INK} strokeWidth={2.5} />
        ))}
        {/* papers, glass of water, register */}
        <rect x={900} y={MEETING.tableTop - 8} width={140} height={10} fill="#fbf6ea" stroke={INK} strokeWidth={1.5} />
        <rect x={1240} y={MEETING.tableTop - 14} width={180} height={16} fill="#2f4f3a" stroke={INK} strokeWidth={2} />
        <path d={`M1600,${MEETING.tableTop} L1606,${MEETING.tableTop - 70} L1650,${MEETING.tableTop - 70} L1656,${MEETING.tableTop}Z`} fill="rgba(200,230,240,0.6)" stroke={INK} strokeWidth={2} />
        <rect x={1606} y={MEETING.tableTop - 40} width={44} height={36} fill="rgba(140,190,215,0.45)" />
      </g>
      {/* m9: parents' bench (foreground, side-on) — a real bench with legs; the parents sit on it */}
      {[2140, 2420, 2700].map((x) => (
        <rect key={x} x={x} y={MEETING.parentSeat + 14} width={18} height={MEETING.floor + 120 - MEETING.parentSeat - 14} fill="#4e3f30" stroke={INK} strokeWidth={2.5} />
      ))}
      <WoodPlanks x={2110} y={MEETING.parentSeat - 6} w={640} h={26} color="#6a5a48" plank={15} seed={2} />
        </>
      ) : (
        <>
      {/* common room / verandah meeting (SH66): uneven benches and odd chairs in a loose circle */}
      <Chair x={760} y={MEETING.floor} s={1} back color="#7a5a3a" />
      <Chair x={1840} y={MEETING.floor} s={0.98} back color="#5a6a6e" />
      {actorsBack}
      <g>
        <rect x={1080} y={MEETING.floor - 250} width={460} height={110} rx={6} fill="#6a4226" stroke={INK} strokeWidth={2.5} />
        <rect x={1100} y={MEETING.floor - 140} width={18} height={140} fill="#4e3220" />
        <rect x={1500} y={MEETING.floor - 140} width={18} height={140} fill="#4e3220" />
        <rect x={1180} y={MEETING.floor - 280} width={90} height={30} fill="#fbf6ea" stroke={INK} strokeWidth={1.5} />
      </g>
      <WoodPlanks x={300} y={MEETING.floor - 180} w={520} h={28} color="#7f5532" plank={14} seed={5} wear={0.8} />
      <rect x={330} y={MEETING.floor - 152} width={20} height={152} fill="#4e3220" />
      <rect x={770} y={MEETING.floor - 152} width={20} height={136} fill="#4e3220" />
      <WoodPlanks x={1960} y={MEETING.floor - 170} w={560} h={28} color="#6f4a2c" plank={14} seed={6} wear={0.9} />
      <rect x={1990} y={MEETING.floor - 142} width={20} height={142} fill="#4e3220" />
      <rect x={2470} y={MEETING.floor - 142} width={20} height={142} fill="#4e3220" />
      <Chair x={2700} y={MEETING.floor} s={1.04} color="#8a2f2b" />
        </>
      )}
      {actors}
      {fg}
    </Layer>
  );
};
