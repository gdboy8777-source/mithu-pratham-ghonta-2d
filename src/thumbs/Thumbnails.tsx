// YouTube thumbnails (1280×720) built only from the film's own vector characters and sets — no photos, no generative imagery.
// Style: dark vignette, big yellow headline on top, two white lines on the left, red "পুরো গল্প" tag, characters large on the right.
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {Actor, GlobalFrame, Ctx} from '../film/core';
import {ClassWide, Stall, STALL, inClass} from '../film/stage';
import {HomeSet, HOME} from '../env/sets/Home';
import {cproj} from '../env/sets/Classroom';
import {TextureDefs} from '../env/textures';
import {Grade} from '../env/Grade';
import {ensureFonts} from '../design/fonts';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, MOU, CLASS_SIR} from '../characters/cast';
import {Kettle, TeaCup} from '../props/Props';
import {Cam} from '../env/Stage';
import {INK, FONT_BN} from '../design/tokens';

const DISPLAY = 'Baloo Da 2';
let displayLoaded = false;
const ensureDisplay = () => {
  if (displayLoaded || typeof document === 'undefined') return;
  displayLoaded = true;
  const h = delayRender('Loading Baloo Da 2');
  new FontFace(DISPLAY, `url(${staticFile('fonts/BalooDa2.ttf')})`, {weight: '400 800'})
    .load()
    .then((ff) => {
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff);
      continueRender(h);
    })
    .catch(() => continueRender(h));
};

const C: Ctx = {g: 0, f: 0, dur: 1, t: 0};

const pour: Pose = {armR: {out: 18, fwd: 55, elbow: 35, hand: 'hold', front: true, handRot: -25}, armL: {out: 10, fwd: 42, elbow: 72, hand: 'hold', front: true}, lean: 8};
const scold: Pose = {armR: {out: 55, fwd: 35, elbow: 15, hand: 'point', front: true}, armL: {out: 8, fwd: 30, elbow: 80, hand: 'hold', front: true}, lean: 6};
const handOnHead: Pose = {armR: {out: 40, fwd: 100, elbow: 12, hand: 'open', front: true, handRot: 40}, armL: {out: 8, fwd: 30, elbow: 70, hand: 'hold', front: true}};
const hugArm: Pose = {...POSES.stand, armR: {out: 16, fwd: 40, elbow: 118, cross: 40, hand: 'hold', front: true}, lean: 10, headNod: 0.1};

const ResultSlip: React.FC = () => (
  <g transform="rotate(-8)">
    <rect x={-46} y={-92} width={92} height={120} fill="#fbf6ea" stroke={INK} strokeWidth={2.5} />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1={-34} y1={-66 + i * 18} x2={i === 1 ? 4 : 34} y2={-66 + i * 18} stroke="#9aa0a6" strokeWidth={2} />
    ))}
    <text x={-34} y={-24} fontFamily={FONT_BN} fontWeight={700} fontSize={20} fill="#2a3a8a">গণিত</text>
    <text x={14} y={-24} fontFamily={FONT_BN} fontWeight={700} fontSize={24} fill="#c0392b">৯৬</text>
  </g>
);

/** Text + vignette overlay in the channel's thumbnail style (drawn in 1920×1080 space). */
const Overlay: React.FC<{title: string; titleSize?: number; l1: string; l2: string; tag?: string}> = ({title, titleSize = 132, l1, l2, tag = 'পুরো গল্প'}) => (
  <g>
    <defs>
      <linearGradient id="thL" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity={0.82} />
        <stop offset="0.42" stopColor="#000" stopOpacity={0.45} />
        <stop offset="0.7" stopColor="#000" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="thT" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity={0.85} />
        <stop offset="0.3" stopColor="#000" stopOpacity={0.25} />
        <stop offset="0.5" stopColor="#000" stopOpacity={0} />
      </linearGradient>
      <radialGradient id="thV" cx="0.62" cy="0.55" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.6} />
      </radialGradient>
      <filter id="thS" x="-10%" y="-30%" width="120%" height="160%">
        <feDropShadow dx={0} dy={8} stdDeviation={6} floodColor="#000" floodOpacity={0.85} />
      </filter>
    </defs>
    <rect width={1920} height={1080} fill="url(#thV)" />
    <rect width={1920} height={1080} fill="url(#thL)" />
    <rect width={1920} height={1080} fill="url(#thT)" />
    <text x={960} y={40 + titleSize} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={titleSize} fill="#ffd21f" stroke="#111" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke" filter="url(#thS)">
      {title}
    </text>
    <g fontFamily={DISPLAY} fontWeight={800} fill="#fff" stroke="#111" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" filter="url(#thS)">
      <text x={80} y={370} fontSize={92}>{l1}</text>
      <text x={80} y={480} fontSize={80}>{l2}</text>
    </g>
    <g transform="translate(84 528)" filter="url(#thS)">
      <rect width={250} height={78} rx={10} fill="#d42a2a" stroke="#fff" strokeWidth={4} />
      <text x={125} y={56} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={50} fill="#fff">{tag}</text>
    </g>
  </g>
);

const Frame: React.FC<{tod: string; children: React.ReactNode; overlay: React.ReactNode; glows?: {x: number; y: number; r: number; strength?: number; color?: string}[]}> = ({tod, children, overlay, glows = []}) => {
  ensureFonts();
  ensureDisplay();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <GlobalFrame.Provider value={0}>
        <svg width="100%" height="100%" viewBox="0 0 1920 1080" overflow="hidden">
          <TextureDefs />
          <rect width={1920} height={1080} fill="#cfd6d8" />
          {children}
          <Grade tod={tod} glows={glows} />
          {overlay}
        </svg>
      </GlobalFrame.Provider>
    </AbsoluteFill>
  );
};

/** Camera that puts world point (wx, wy) at screen (sx, sy) with the given zoom. */
const place = (wx: number, wy: number, sx: number, sy: number, zoom: number): Cam => ({x: wx - (sx - 960) / zoom, y: wy - (sy - 540) / zoom, zoom});

// 1 — dawn, tea stall: a sleepy boy pouring tea before school
export const TH1: React.FC = () => (
  <Frame
    tod="dawn"
    glows={[{x: 1500, y: 640, r: 700, strength: 0.9}]}
    overlay={<Overlay title="ভোর চারটায় চায়ের দোকান" titleSize={128} l1="৬০ কাপ চা বানাইয়া" l2="তারপর স্কুলে দৌড়" />}
  >
    <Stall
      c={C}
      uid="th1"
      tod="dawn"
      cam={place(1150, STALL.platform - 120, 1430, 640, 3.4)}
      back={<Actor def={MITHU} outfit="shop" x={1150} y={STALL.platform} turn={-30} pose={pour} holdR={<Kettle s={0.55} y={-6} steam={0.8} />} expr="tired" talk={false} still />}
      front={<TeaCup x={1290} y={STALL.counterTop - 2} s={0.7} tea="milk" steam={0.8} />}
      hideFg
    />
  </Frame>
);

// 2 — classroom: late again, the teacher points at the clock
export const TH2: React.FC = () => {
  const m = cproj(3.35, 0, 7.95);
  const sir = inClass(CLASS_SIR, 2.35, 8.25, {turn: 55, pose: scold, expr: 'angry', talk: false});
  const boy = inClass(MITHU, 3.35, 7.95, {outfit: 'school', turn: -45, pose: {...POSES.strap, headNod: 0.14}, expr: 'ashamed', talk: false});
  return (
    <Frame tod="morning" overlay={<Overlay title="প্রতিদিন দেরি, লাল দাগ" titleSize={134} l1="সবাই ৯টায় ক্লাসে" l2="মিঠু আসে সাড়ে ৯টায়" />}>
      <ClassWide c={C} uid="s4" cam={place(m.x - 40, m.y - 1.0 * m.s, 1420, 560, 1080 / (1.25 * m.s))} drop={(k) => k.Z > 6.5} extra={[sir, boy]} />
    </Frame>
  );
};

// 3 — home: the result, mother's tears, hand on his head
export const TH3: React.FC = () => (
  <Frame tod="day" overlay={<Overlay title="আম্মা, আর ভোর চারটায় উঠবো না" titleSize={112} l1="অংকে ৯৬ পাইয়া" l2="মায়ের চোখে পানি" />}>
    <HomeSet
      uid="th3"
      cam={place(1500, HOME.floor - 150, 1400, 600, 3.0)}
      tod="day"
      window="day"
      lamp={false}
      actors={
        <>
          <Actor def={MOU} x={1250} y={HOME.floor} turn={30} expr="happy" talk={false} still />
          <Actor def={REHANA} x={1460} y={HOME.floor} turn={40} expr="crying" pose={handOnHead} holdL={<ResultSlip />} talk={false} still />
          <Actor def={MITHU} outfit="school" x={1525} y={HOME.floor} turn={-45} expr="proud" pose={hugArm} talk={false} still />
        </>
      }
    />
  </Frame>
);

// 4 — the empty classroom at 8:55: the late boy is first today
export const TH4: React.FC = () => {
  const p = cproj(1.7, 0, 7.2);
  const boy = inClass(MITHU, 1.7, 7.2, {outfit: 'clean', turn: -25, pose: POSES.strap, expr: 'happy', talk: false});
  return (
    <Frame tod="morning" overlay={<Overlay title="আজ সবার আগে ক্লাসে!" titleSize={138} l1="যে ছেলেটা রোজ দেরি করত" l2="আজ ৮:৫৫-তেই হাজির" />}>
      <ClassWide c={C} uid="s98" cam={place(p.x, p.y - 0.95 * p.s, 1420, 600, 1080 / (1.7 * p.s))} seated={[boy]} />
    </Frame>
  );
};

export const THUMBS: {id: string; component: React.FC}[] = [
  {id: 'TH1-bhor-charta', component: TH1},
  {id: 'TH2-protidin-deri', component: TH2},
  {id: 'TH3-ammar-chokhe-pani', component: TH3},
  {id: 'TH4-sobar-age', component: TH4},
];
