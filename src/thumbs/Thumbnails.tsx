// YouTube thumbnails (1280×720) built only from the film's own vector characters and sets — no photos, no generative imagery.
// Style: dark vignette, big yellow headline on top, two white lines on the left, red "পুরো গল্প" tag, characters large on the right.
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {Actor, GlobalFrame, Ctx} from '../film/core';
import {ClassWide, Stall, STALL, inClass, Chalk} from '../film/stage';
import {HomeSet, HOME} from '../env/sets/Home';
import {TextureDefs} from '../env/textures';
import {Grade} from '../env/Grade';
import {ensureFonts} from '../design/fonts';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, CLASS_SIR} from '../characters/cast';
import {Kettle, TeaCup} from '../props/Props';
import {mcu} from '../film/anim';
import {classMCU} from '../film/stage';
import {INK, FONT_BN} from '../design/tokens';

const DISPLAY = "'Baloo Da 2', 'Hind Siliguri'";
let displayLoaded = false;
const ensureDisplay = () => {
  if (displayLoaded || typeof document === 'undefined') return;
  displayLoaded = true;
  const h = delayRender('Loading Baloo Da 2');
  new FontFace('Baloo Da 2', `url(${staticFile('fonts/BalooDa2.ttf')}) format('truetype')`, {weight: '800'})
    .load()
    .then((ff) => {
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff);
      continueRender(h);
    })
    .catch((e) => {
      console.error('Baloo Da 2 failed', e);
      continueRender(h);
    });
};

const C: Ctx = {g: 0, f: 0, dur: 1, t: 0};

const pour: Pose = {armR: {out: 18, fwd: 55, elbow: 35, hand: 'hold', front: true, handRot: -25}, armL: {out: 10, fwd: 42, elbow: 72, hand: 'hold', front: true}, lean: 8};
const scold: Pose = {armR: {out: 55, fwd: 35, elbow: 15, hand: 'point', front: true}, armL: {out: 8, fwd: 30, elbow: 80, hand: 'hold', front: true}, lean: 6};

const ResultSlip: React.FC = () => (
  <g transform="translate(-40 -10) rotate(-8)">
    <rect x={-46} y={-92} width={92} height={120} fill="#fbf6ea" stroke={INK} strokeWidth={2.5} />
    <text x={-36} y={-58} fontFamily={FONT_BN} fontWeight={700} fontSize={22} fill="#2a3a8a">গণিত</text>
    <text x={-30} y={-6} fontFamily={FONT_BN} fontWeight={700} fontSize={46} fill="#c0392b">৯৬</text>
    <ellipse cx={-6} cy={-20} rx={34} ry={26} fill="none" stroke="#c0392b" strokeWidth={2.5} />
  </g>
);

/** Text + vignette overlay in the channel's thumbnail style (drawn in 1920×1080 space). */
const Overlay: React.FC<{title: string; titleSize?: number; l1: string; l2: string; tag?: string}> = ({title, titleSize = 132, l1, l2, tag = 'পুরা গল্প'}) => (
  <g>
    <defs>
      <linearGradient id="thL" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity={0.72} />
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
        <stop offset="1" stopColor="#000" stopOpacity={0.35} />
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
      <text x={78} y={360} fontSize={86}>{l1}</text>
      <text x={78} y={458} fontSize={74}>{l2}</text>
    </g>
    <g transform="translate(82 500)" filter="url(#thS)">
      <rect width={176} height={56} rx={6} fill="#d8262b" stroke="#f3d6d6" strokeWidth={2} />
      <text x={88} y={41} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={36} fill="#fff">{tag}</text>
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


// 1 — dawn, tea stall: a sleepy boy pouring tea before school (reference look: warm, bright, full figure, big face)
const pourHigh: Pose = {armR: {out: 30, fwd: 78, elbow: 62, hand: 'hold', front: true, handRot: -30}, armL: {out: 12, fwd: 52, elbow: 58, hand: 'hold', front: true}, lean: 4, headNod: 0.08, headTilt: -5};
const CupStack: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    {[7, 6, 5, 4].map((n, r) =>
      Array.from({length: n}).map((_, i) => (
        <TeaCup key={`${r}_${i}`} x={x + (i - (n - 1) / 2) * 36} y={y - r * 30} s={0.5} tea={(i + r) % 3 ? 'milk' : 'red'} steam={r === 3 ? 0.5 : 0} />
      )),
    )}
  </g>
);
export const TH1: React.FC = () => (
  <Frame
    tod="afternoon"
    glows={[{x: 1650, y: 330, r: 520, strength: 0.6}, {x: 1260, y: 420, r: 620, strength: 0.45}]}
    overlay={<Overlay title="ভোর চারটায় চায়ের দোকান" titleSize={150} l1="৬০ কাপ চা বানাইয়া" l2="তারপর স্কুলে দৌড়" />}
  >
    <Stall
      c={C}
      uid="th1"
      tod="afternoon"
      cam={{x: 1222, y: 1258, zoom: 2.8}}
      back={undefined}
      front={<>
        <CupStack x={1010} y={STALL.benchSeat - 2} />
        <Actor def={MITHU} outfit="shop" x={1335} y={STALL.ground} turn={-35} pose={pourHigh} holdR={<Kettle s={0.62} y={-6} steam={0.9} />} holdL={<TeaCup s={1.0} y={4} tea="milk" steam={0.8} />} expr="tired" blisters talk={false} still />
      </>}
      hideFg
    />
  </Frame>
);

// 2 — classroom: late again, the teacher points at the clock
export const TH2: React.FC = () => {
  const sir = inClass(CLASS_SIR, 2.35, 8.25, {turn: 55, pose: scold, expr: 'angry', talk: false});
  const boy = inClass(MITHU, 3.35, 7.95, {outfit: 'school', turn: -45, pose: {...POSES.strap, headNod: 0.14}, expr: 'ashamed', talk: false});
  return (
    <Frame tod="morning" overlay={<Overlay title="প্রতিদিন দেরি, লাল দাগ" titleSize={134} l1="সবাই ৯টায় ক্লাসে" l2="মিঠু আসে সাড়ে ৯টায়" />}>
      <ClassWide c={C} uid="s4" cam={classMCU(2.9, 8.1, 168, {span: 0.92, lead: 0.17, seated: -0.3})} drop={(k) => k.X > 0.5} extra={[sir, boy]} />
    </Frame>
  );
};

// 3 — home: the result, mother's tears, hand on his head
export const TH3: React.FC = () => (
  <Frame tod="day" overlay={<Overlay title="আম্মা, আর ভোর চারটায় উঠবো না" titleSize={112} l1="অংকে ৯৬ পাইয়া" l2="মায়ের চোখে পানি" />}>
    <HomeSet
      uid="th3"
      cam={mcu(1510, HOME.floor, 152, {span: 0.98, lead: 0.2, up: 0.18})}
      tod="day"
      window="day"
      lamp={false}
      actors={
        <>
          <Actor def={REHANA} x={1440} y={HOME.floor} turn={35} expr="crying" pose={{...POSES.holdFront, headTilt: -6}} holdR={<ResultSlip />} talk={false} still />
          <Actor def={MITHU} outfit="school" x={1600} y={HOME.floor} turn={-35} expr="proud" pose={{...POSES.strap, headTilt: 5}} talk={false} still />
        </>
      }
    />
  </Frame>
);

// 4 — the empty classroom at 8:55: the late boy is first today
export const TH4: React.FC = () => {
  const boy = inClass(MITHU, 1.7, 7.2, {outfit: 'clean', turn: -25, pose: POSES.strap, expr: 'happy', talk: false});
  return (
    <Frame tod="morning" overlay={<Overlay title="আজ সবার আগে ক্লাসে!" titleSize={138} l1="যে ছেলেটা রোজ দেরি করত" l2="আজ ৮:৫৫-তেই হাজির" />}>
      <ClassWide c={C} uid="s98" board={<Chalk k="erased" seed={3} />} cam={classMCU(1.7, 7.2, 142, {span: 1.0, lead: 0.2, seated: -0.3})} seated={[boy]} />
    </Frame>
  );
};

export const THUMBS: {id: string; component: React.FC}[] = [
  {id: 'TH1-bhor-charta', component: TH1},
  {id: 'TH2-protidin-deri', component: TH2},
  {id: 'TH3-ammar-chokhe-pani', component: TH3},
  {id: 'TH4-sobar-age', component: TH4},
];
