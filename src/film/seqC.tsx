// SEQ 08–11 · shots 57–80 (7:34.2 – 11:17.1). Staging follows KS11–KS13.
import React from 'react';
import {ShotDef, Actor, exprAt, keyAt} from './core';
import {seg, camMove, camPath, push, posePath, walkTo, walk, osc, mixPose, sw, mcu, nod} from './anim';
import {dA, dB, sA, wA, shotSents} from './timing';
import {WageLedgerInsert, BookGeoInsert} from './inserts3';
import {TRADER, DRIVER_2} from '../characters/extras';
import {CharacterDef} from '../characters/types';
import {GeometryBox} from '../props/Props';
import {Passers, Chalk, Zm, pick, inClass, ClassWide, Bench, BENCH, mithuSeat, DeskBook, OpenBook, Stall, STALL, Students, homeGlow, classMCU} from './stage';
import {RegisterInsert} from '../design/Inserts';
import {TwoHandsInsert, GlassesInsert, SpoonInsert, ScheduleInsert, MoneyInsert, KitInsert, BookLedgerInsert, ClockInsert} from './inserts2';
import {Meeting, SEAT_DY} from './seqB';
import {SchoolExteriorSet, SCHOOL} from '../env/sets/SchoolExterior';
import {HomeSet, HOME, Mora, MORA_H} from '../env/sets/Home';
import {BazaarSet, BAZAAR} from '../env/sets/Bazaar';
import {MeetingRoomSet, MEETING} from '../env/sets/MeetingRoom';
import {stallGlows} from '../design/EnvironmentSheets';
import {POSES, Pose} from '../characters/pose';
import {MITHU, REHANA, CLASS_SIR, HEAD_SIR, TEACHER2, NARRATOR_MOTHER, HASHEM, NAIM, CUSTOMER_A} from '../characters/cast';
import {Book, Kettle, TeaCup} from '../props/Props';
import {CHAR_SCALE, Cam} from '../env/Stage';
import {cproj} from '../env/sets/Classroom';

const reg = <Book kind="register" s={0.5} y={-10} />;
const palm: Pose = {armR: {out: 20, fwd: 45, elbow: 50, hand: 'open', front: true}, armL: {out: 8, fwd: 4, elbow: 10}};
const pour: Pose = {armR: {out: 14, fwd: 40, elbow: 50, hand: 'hold', front: true}, armL: {out: 10, fwd: 40, elbow: 70, hand: 'hold', front: true}, lean: 6};
const pourTilt: Pose = {armR: {out: 18, fwd: 55, elbow: 35, hand: 'hold', front: true, handRot: -25}, armL: {out: 10, fwd: 42, elbow: 72, hand: 'hold', front: true}, lean: 8};
const pourAt = (g: number, seed = 0): Pose => mixPose(pour, pourTilt, (1 + osc(g, 36, seed)) / 2);
const sip: Pose = {...POSES.sit, armR: {out: 10, fwd: 70, elbow: 120, hand: 'hold', front: true}};
const cupLap: Pose = {...POSES.sit, armR: {out: 10, fwd: 60, elbow: 90, hand: 'hold', front: true}};
const lean: Pose = {...cupLap, lean: 12};
const headOnBoy: Pose = {armR: {out: 30, fwd: 60, elbow: 60, hand: 'open', front: true}, armL: {out: 8, fwd: 10, elbow: 30, hand: 'hold', front: true}};

// approved K21/K23/K24 geography
const teachers = (o: {head?: object; sir?: object; t2?: object} = {}) => (
  <>
    <Actor def={HEAD_SIR} x={1180} y={MEETING.floor} turn={15} expr="worried" {...o.head} />
    <Actor def={CLASS_SIR} x={1500} y={MEETING.floor} turn={20} expr="stern" {...o.sir} />
    <Actor def={TEACHER2} x={1800} y={MEETING.floor} turn={10} {...o.t2} />
  </>
);
// m9: the meeting (seated parents) is shared with seqB
const Common: React.FC<{c: {g: number}; cam: Cam; uid: string; hashem?: object; naim?: object; sir?: object; rehana?: object; mithu?: object | false; layout?: 'k23' | 'k24'}> = ({c, cam, uid, hashem, naim, sir, rehana, mithu = false, layout = 'k23'}) =>
  layout === 'k23' ? (
    <MeetingRoomSet
      uid={uid}
      layout="common"
      cam={cam}
      tod="neutral"
      frame={c.g}
      actors={
        <>
          <Actor def={HASHEM} x={900} y={MEETING.floor} turn={40} pose={palm} expr="gentle" {...hashem} />
          <Actor def={NAIM} x={1250} y={MEETING.floor} turn={25} pose={POSES.holdFront} expr="happy" {...naim} />
          <Actor def={CLASS_SIR} x={1700} y={MEETING.floor} turn={-10} {...sir} />
          <Actor def={REHANA} x={2150} y={MEETING.floor} turn={-40} expr="worried" {...rehana} />
          {mithu ? <Actor def={MITHU} outfit="school" x={2400} y={MEETING.floor} turn={-40} expr="neutral" {...mithu} /> : null}
        </>
      }
    />
  ) : (
    <MeetingRoomSet
      uid={uid}
      layout="common"
      cam={cam}
      tod="neutral"
      frame={c.g}
      actorsBack={
        <>
          <Actor def={HASHEM} x={1200} y={MEETING.floor - 30} turn={30} expr="gentle" scale={CHAR_SCALE * 0.95} {...hashem} />
          <Actor def={NAIM} x={1380} y={MEETING.floor - 30} turn={20} scale={CHAR_SCALE * 0.95} {...naim} />
        </>
      }
      actors={
        <>
          <Actor def={REHANA} x={1560} y={MEETING.floor + 60} turn={50} expr="worried" pose={POSES.headDown} {...rehana} />
          <Actor def={MITHU} outfit="school" x={1800} y={MEETING.floor + 60} turn={-50} expr="determined" pose={POSES.holdFront} holdR={<Book kind="maths" s={0.45} y={-30} />} {...(mithu || {})} />
        </>
      }
    />
  );
// K22 stall geography: sir on the bench (left), Mithu behind the counter (right)
const SirStall: React.FC<{c: {g: number; f: number; dur: number; t: number}; cam: Cam; uid: string; sir?: object; mithu?: object; rehana?: boolean}> = ({c, cam, uid, sir, mithu, rehana = true}) => (
  <Stall
    c={c}
    uid={uid}
    tod="afternoon"
    cam={cam}
    back={
      <>
        {rehana ? <Actor def={REHANA} x={900} y={STALL.platform} turn={15} expr="worried" pose={POSES.holdFront} /> : null}
        <Actor def={MITHU} outfit="school" x={1160} y={STALL.platform} turn={-35} pose={POSES.standRelaxed} expr="neutral" {...mithu} />
      </>
    }
    front={<Actor def={CLASS_SIR} x={700} y={STALL.benchSeat + 12} anchor="hip" pose={cupLap} turn={60} shadow={false} expr="gentle" holdR={<TeaCup s={1.0} y={14} tea="milk" />} {...sir} />}
  />
);

/** M4: one continuous, linear push on Rehana across the SH57→58 boundary (D32), driven by the global frame. */
const rehanaPush = (g: number): Cam => {
  const g0 = dA('D32') - 10;
  const g1 = dB('D32') + 12;
  const t = Math.max(0, Math.min(1, (g - g0) / (g1 - g0)));
  return {...MEETING.rehanaClose, y: 1235 + SEAT_DY, zoom: MEETING.rehanaClose.zoom * (1 + 0.12 * t)};
};

export const SEQ_C: ShotDef[] = [
  {
    shot: 57,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const sirA = dA('D31') - off - 8;
      const sirB = dB('D31') - off + 10;
      const rehA = dA('D32') - off - 10;
      if (c.f < sirA) return <Zm z={1 + 0.03 * seg(c.f, 0, sirA)}>{<TwoHandsInsert f={c.g} />}</Zm>;
      if (c.f < Math.max(sirB, rehA)) return <Meeting c={c} uid="s57s" cam={{x: 1480, y: 1080, zoom: 2.8}} sir={{turn: 40, pose: palm, expr: 'stern'}} />;
      return <Meeting c={c} uid="s57r" cam={rehanaPush(c.g)} rehana={{expr: 'crying', pose: POSES.palmsOpen}} />;
    },
  },
  {
    shot: 58,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const end32 = dB('D32') - off;
      if (c.f < end32 + 12) return <Meeting c={c} uid="s58" cam={rehanaPush(c.g)} rehana={{expr: 'crying', pose: POSES.palmsOpen}} />;
      return <Meeting c={c} uid="s58w" cam={{x: 1850, y: 1120, zoom: 0.92}} head={{pose: POSES.headDown}} sir={{expr: 'sad', pose: POSES.headDown}} t2={{expr: 'sad'}} rehana={{expr: 'sad', pose: POSES.headDown}} />;
    },
  },
  {
    shot: 59,
    tod: 'neutral',
    render: (c) => {
      if (c.f < c.dur * 0.65) return <GlassesInsert p={seg(c.f, 6, c.dur * 0.55)} />;
      return <MeetingRoomSet uid="s59" layout="common" cam={{x: 1525, y: 1100, zoom: 1.1}} tod="neutral" frame={c.g} />;
    },
  },
  {
    shot: 60,
    tod: 'afternoon',
    render: (c) => {
      const x = 900 + c.f * 7;
      const stop = Math.min(x, 1500);
      return <BazaarSet uid="s60" cam={{x: stop + 300, y: 1300, zoom: 1.0}} tod="afternoon" frame={c.g} actorsBack={<Actor def={HASHEM} x={1500} y={BAZAAR.shopFloor} turn={25} pose={POSES.standRelaxed} talk={false} />} actors={<><Passers c={c} ground={BAZAAR.road + 10} n={4} x0={0} x1={4200} seed={14} lane={12} /><Actor def={CLASS_SIR} x={stop} y={BAZAAR.road + 80} turn={x < 1500 ? 75 : 40} pose={x < 1500 ? walk(stop - 900, 125) : POSES.stand} expr="neutral" /></>} />;
    },
  },
  {
    shot: 61,
    tod: 'afternoon',
    render: (c) => {
      const off = c.g - c.f;
      const d33 = dA('D33') - off;
      const insert = c.f > c.dur * 0.35 && c.f < d33 - 8;
      if (insert) return <Stall c={c} uid="s61i" tod="afternoon" cam={{x: 1180, y: 1180, zoom: 4.0}} back={<Actor def={MITHU} outfit="school" x={1120} y={STALL.platform} turn={-20} pose={pourAt(c.g)} holdR={<Kettle s={0.55} y={-6} steam={0.6} />} />} front={<TeaCup x={1210} y={STALL.counterTop - 2} s={0.6} tea="milk" steam={0.7} />} />;
      return <SirStall c={c} uid="s61" cam={push({x: 980, y: 1250, zoom: 1.45}, 0.04, c.f, c.dur)} sir={{holdR: c.f > d33 - 8 ? <TeaCup s={1.0} y={14} tea="milk" /> : undefined, pose: sw(c.f, d33 - 8, POSES.sit, cupLap)}} mithu={{pose: sw(c.f, d33 - 8, pourAt(c.g), POSES.standRelaxed), holdR: c.f > d33 - 8 ? undefined : <Kettle s={0.55} y={-6} />}} />;
    },
  },
  {
    shot: 62,
    tod: 'afternoon',
    render: (c) => {
      const off = c.g - c.f;
      const a = dB('D34') - off + 8;
      const b = Math.min(c.dur - 45, dB('D35') - off);
      if (c.f < a) return <SirStall c={c} uid="s62" cam={{x: 720, y: 1290, zoom: 3.0}} sir={{expr: 'surprised', pose: sip}} rehana={false} />;
      if (c.f < b) return <SpoonInsert p={seg(c.f, a + 4, b - 10)} />;
      return <SirStall c={c} uid="s62b" cam={{x: 720, y: 1290, zoom: 3.4}} sir={{expr: 'gentle'}} rehana={false} />;
    },
  },
  {
    shot: 63,
    tod: 'afternoon',
    render: (c) => {
      const off = c.g - c.f;
      const m37 = dA('D37') - off - 8;
      const s38 = dA('D38') - off - 4;
      const toMithu = dB('D38') - off + 12;
      const mithuCam: Cam = {x: 1160, y: 1145, zoom: 3.2};
      const sirCam: Cam = {x: 740, y: 1290, zoom: 2.8};
      if (c.f < c.dur * 0.3) return <SirStall c={c} uid="s63" cam={camMove({x: 980, y: 1250, zoom: 1.6}, {x: 900, y: 1220, zoom: 1.9}, c.f, 0, c.dur * 0.3)} sir={{pose: lean}} mithu={{expr: 'neutral'}} />;
      if (c.f < m37) return <SirStall c={c} uid="s63s" cam={sirCam} sir={{pose: lean, expr: 'gentle'}} />;
      if (c.f < s38) return <SirStall c={c} uid="s63m" cam={mithuCam} mithu={{expr: 'surprised'}} />;
      if (c.f < toMithu) return <SirStall c={c} uid="s63s2" cam={sirCam} sir={{pose: lean, expr: 'worried'}} />;
      return <SirStall c={c} uid="s63m2" cam={mithuCam} mithu={{expr: 'sad', pose: POSES.headDown}} />;
    },
  },
  {
    shot: 64,
    tod: 'afternoon',
    render: (c) => <SirStall c={c} uid="s64" cam={push({x: 1160, y: 1145, zoom: 3.2}, 0.1, c.f, c.dur)} mithu={{expr: exprAt([[0, 'sad'], [10, 'gentle'], [c.dur * 0.45, 'sad']], c.f, 10), pose: posePath([[0, POSES.headDown], [12, POSES.holdFront], [c.dur * 0.3, POSES.standRelaxed]], c.f)}} />,
  },
  {
    shot: 65,
    tod: 'afternoon',
    render: (c) => {
      const off = c.g - c.f;
      const re = dB('D40') - off + 6;
      if (c.f < re) return <SirStall c={c} uid="s65" cam={push({x: 760, y: 1290, zoom: 2.6}, 0.08, c.f, re)} sir={{expr: 'determined', pose: {...POSES.sit, armR: {out: 20, fwd: 50, elbow: 40, hand: 'open', front: true}}, holdR: undefined}} />;
      return <SirStall c={c} uid="s65b" cam={{x: 1060, y: 1150, zoom: 2.2}} mithu={{expr: 'surprised'}} />;
    },
  },
  {
    shot: 66,
    tod: 'neutral',
    render: (c) => {
      // C11: “এক জায়গায় বসল” — eight people SEATED in a loose circle on the benches and odd chairs.
      const cam = camPath([[0, {x: 1520, y: 1130, zoom: 0.8}], [c.dur, {x: 1450, y: 1160, zoom: 0.95}]], c.f);
      const sitP = (k: number): Pose => ({...POSES.sit, headNod: 0.04 * Math.sin((c.g + k * 40) / 50), armR: {out: 14, fwd: 30, elbow: 70, hand: 'relaxed', front: true}, armL: {out: 14, fwd: 30, elbow: 70, hand: 'relaxed', front: true}});
      const S = (def: CharacterDef, x: number, seat: number, turn: number, k: number, o: object = {}) => <Actor key={k} def={def} x={x} y={seat} anchor="hip" pose={sitP(k)} turn={turn} shadow={false} talk={false} expr="neutral" seed={k * 13} {...o} />;
      return (
        <MeetingRoomSet
          uid="s66"
          layout="common"
          cam={cam}
          tod="neutral"
          frame={c.g}
          actorsBack={
            <>
              {S(CLASS_SIR, 760, MEETING.floor - 236, 15, 1)}
              {S(HEAD_SIR, 1840, MEETING.floor - 231, -15, 2, {expr: 'gentle'})}
            </>
          }
          actors={
            <>
              {S(TRADER, 430, MEETING.floor - 180, 40, 3)}
              {S(HASHEM, 650, MEETING.floor - 180, 35, 4, {expr: 'gentle'})}
              {S(REHANA, 2060, MEETING.floor - 170, -35, 5, {expr: 'worried'})}
              {S(NARRATOR_MOTHER, 2260, MEETING.floor - 170, -40, 6)}
              {S(NAIM, 2450, MEETING.floor - 170, -45, 7)}
              {S(DRIVER_2, 2700, MEETING.floor - 245, -55, 8)}
            </>
          }
        />
      );
    },
  },
  {
    shot: 67,
    tod: 'afternoon',
    render: (c) => {
      const nod = c.f > c.dur * 0.6 ? Math.max(0, osc(c.f, 24)) * 0.12 : 0;
      // M14: introduce Naim readably — MCU on “নাঈম নামে এক যুবক কাজ খুঁজতেছিল / তার কাজ ছিল না”, then the two-shot as he agrees
      const off = c.g - c.f;
      const nA = wA(1113) - off - 4;
      const nB = sA(shotSents(67)[0] + 2) - off;
      const cam = c.f >= nA && c.f < nB ? push(mcu(1760, BAZAAR.shopFloor, 165, {span: 0.7, lead: 0.12}), 0.05, c.f - nA, nB - nA) : push(BAZAAR.shopMedium, 0.06, c.f, c.dur, 0.6, 1);
      return <BazaarSet uid="s67" cam={cam} tod="afternoon" frame={c.g} actorsBack={<><Actor def={HASHEM} x={1500} y={BAZAAR.shopFloor} turn={40} pose={palm} expr="gentle" talk={false} /><Actor def={NAIM} x={1760} y={BAZAAR.shopFloor} turn={keyAt([[0, -30], [nA, -30], [nA + 12, -10], [nB - 10, -10], [nB, -30]], c.f)} pose={{...POSES.standRelaxed, headNod: nod, headTurn: c.f >= nA && c.f < nB ? -0.08 : 0}} expr={exprAt([[0, 'neutral'], [nA, 'worried'], [nB, 'neutral'], [c.dur * 0.6, 'happy']], c.f)} talk={false} /></>} />;
    },
  },
  {
    shot: 68,
    tod: 'neutral',
    glows: (c) => (c.f >= c.dur * 0.55 ? stallGlows({x: 1250, y: 1180, zoom: 2.0}, 'night') : []),
    render: (c) => {
      if (c.f < c.dur * 0.55) return <ScheduleInsert p={seg(c.f, 4, c.dur * 0.5)} />;
      const f = c.f - c.dur * 0.55;
      return <Stall c={c} uid="s68" tod="night" cam={camMove({x: 1150, y: 1180, zoom: 2.0}, {x: 1450, y: 1180, zoom: 2.0}, f, 0, c.dur * 0.45)} back={null} />;
    },
  },
  {
    shot: 69,
    tod: 'neutral',
    render: (c) => {
      // C6: wage page (labels only) → advance money → “দোকানের আয় থেকে” line on the wage page.
      const off = c.g - c.f;
      const a1 = sA(195) - off - 4;
      const a2 = sA(196) - off - 4;
      if (c.f < a1) return <Zm z={1 + 0.03 * seg(c.f, 0, a1)}>{<WageLedgerInsert uid="s69a" p={[seg(c.f, 4, 30), 0, 0]} />}</Zm>;
      if (c.f < a2) return <MoneyInsert p={seg(c.f, a1 + 4, a2 - 10)} />;
      return <Zm z={1.02 + 0.04 * seg(c.f, a2, c.dur)} cy={460}>{<WageLedgerInsert uid="s69b" p={[1, seg(c.f, a2, a2 + 24), seg(c.f, a2 + 30, a2 + 80)]} />}</Zm>;
    },
  },
  {
    shot: 70,
    tod: 'neutral',
    render: (c) => {
      if (c.f < c.dur * 0.6) return <KitInsert p={seg(c.f, 4, c.dur * 0.5)} />;
      return <Common c={c} uid="s70" cam={{x: 2300, y: 1120, zoom: 2.6}} mithu={{expr: exprAt([[0, 'surprised'], [30, 'gentle']], c.f - c.dur * 0.6), pose: POSES.holdFront}} />;
    },
  },
  {
    shot: 71,
    tod: 'neutral',
    glows: (c) => {
      const p = Math.floor((c.f / c.dur) * 3);
      return p === 0 ? stallGlows({x: 1300, y: 1180, zoom: 2.2}, 'dawn4') : homeGlow({x: 1100, y: 1180, zoom: 1.6});
    },
    render: (c) => {
      const p = pick(c.f, [c.dur / 3, (c.dur * 2) / 3], [0, 1, 2]);
      if (p.i === 0) return <Stall c={c} uid="s71a" tod="dawn4" cam={{x: 1300, y: 1180, zoom: 2.2}} back={<Actor def={NAIM} x={1380} y={STALL.platform} turn={-15} pose={pourAt(c.g)} holdR={<Kettle s={0.55} y={-6} steam={0.6} />} expr="neutral" />} />;
      if (p.i === 1) return <HomeSet uid="s71b" cam={{x: 1100, y: 1180, zoom: 1.6}} tod="night" window="dark" actors={<Actor def={REHANA} x={1100} y={HOME.floor} turn={20} pose={{...POSES.holdFront, lean: 14}} holdR={<Book kind="credit" s={0.4} y={-10} />} expr="gentle" talk={false} />} />;
      return <HomeSet uid="s71c" cam={{x: 1500, y: 1200, zoom: 1.8}} tod="night" window="dark" actors={<Actor def={MITHU} outfit="school" x={1500} y={HOME.floor} turn={10} pose={{...POSES.holdFront, lean: 10}} holdR={<Book kind="maths" s={0.4} y={-10} />} expr="happy" talk={false} />} />;
    },
  },
  {
    shot: 72,
    tod: 'neutral',
    render: (c) => <Common c={c} uid="s72" layout="k24" cam={push({x: 1580, y: 1210, zoom: 3.3}, 0.05, c.f, c.dur)} rehana={{expr: 'worried', pose: {...POSES.holdFront, armR: {out: 8, fwd: 30, elbow: 90, hand: 'fist', front: true}, armL: {out: 8, fwd: 30, elbow: 90, hand: 'fist', front: true}}}} mithu={{talk: false}} />,
  },
  {
    shot: 73,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const end = dB('D42') - off + 8;
      // M2: Hashem MCU while he speaks D42 → reaction two-shot of Naim and Rehana
      if (c.f < end) return <Common c={c} uid="s73" layout="k24" cam={push(mcu(1200, MEETING.floor - 30, 163, {scale: CHAR_SCALE * 0.95, lead: -0.14}), 0.04, c.f, end)} hashem={{turn: 60, pose: palm, expr: 'gentle'}} naim={{pose: POSES.standRelaxed}} />;
      return <Common c={c} uid="s73b" layout="k24" cam={{x: 1470, y: 1180, zoom: 2.5}} naim={{turn: 40, expr: 'gentle'}} rehana={{turn: -30, expr: 'sad', pose: POSES.stand}} />;
    },
  },
  {
    shot: 74,
    tod: 'neutral',
    render: (c) => {
      const off = c.g - c.f;
      const d45 = dA('D45') - off;
      const d43b = dB('D43') - off;
      const d44a = dA('D44') - off;
      const d44b = dB('D44') - off;
      // M3: Rehana MCU (turned to Mithu) → Mithu MCU with a nod → Rehana MCU (D44) → two-shot for D45
      const rC = mcu(1560, MEETING.floor + 60, 152, {lead: -0.13});
      const mC = mcu(1800, MEETING.floor + 60, 142, {lead: 0.13});
      const two = push({x: 1690, y: 1200, zoom: 2.0}, 0.1, c.f - (d44b + 10), c.dur - (d44b + 10));
      const cam = c.f < d43b + 12 ? push(rC, 0.03, c.f, d43b + 12) : c.f < d44a - 6 ? mC : c.f < d44b + 10 ? rC : two;
      const n1 = nod(c.f, d43b + 40);
      return (
        <Common
          c={c}
          uid="s74"
          layout="k24"
          cam={cam}
          rehana={{turn: 60, expr: exprAt([[0, 'worried'], [d45 + 40, 'gentle']], c.f), pose: {...POSES.stand, headTurn: 0.25}}}
          mithu={{expr: exprAt([[0, 'neutral'], [d43b + 30, 'determined']], c.f), pose: {...POSES.holdFront, headNod: n1}}}
        />
      );
    },
  },
  {
    shot: 75,
    tod: 'morning',
    render: (c) => {
      if (c.f < 36) return <ClockInsert h={8} m={55} />;
      const m = walkTo(c.f, 60, c.dur, 200, 650, 120, POSES.strap, POSES.strap);
      return <SchoolExteriorSet uid="s75" hideFg cam={{x: 1300, y: 1200, zoom: 0.62}} tod="morning" frame={c.g} actors={<><Students c={c} ground={SCHOOL.ground + 40} n={2} x0={1200} x1={1700} seed={31} /><Actor def={MITHU} outfit="clean" x={m.x} y={SCHOOL.ground + 30} turn={75} pose={m.pose} lacesTied expr="happy" talk={false} /></>} />;
    },
  },
  {
    shot: 76,
    tod: 'morning',
    render: (c) => {
      const cut = c.dur * 0.62;
      if (c.f < cut) {
        const m = 650 + c.f * 4;
        return <SchoolExteriorSet uid="s76" hideFg cam={{x: m + 40, y: 1250 - seg(c.f, 0, cut) * 30, zoom: 2.0}} tod="morning" frame={c.g} actors={<Actor def={MITHU} outfit="clean" x={m} y={SCHOOL.ground} turn={35} pose={walk(c.f * 4, 110, POSES.strap)} lacesTied expr="happy" talk={false} />} />;
      }
      const f = c.f - cut;
      const m = 650 + cut * 4 + f * 4;
      return <SchoolExteriorSet uid="s76b" hideFg cam={{x: m + 20, y: SCHOOL.ground - 60 + seg(f, 0, c.dur - cut) * 30, zoom: 4.5 + seg(f, 0, c.dur - cut) * 1.8}} /* m3: push in to the tied laces */ tod="morning" frame={c.g} actors={<Actor def={MITHU} outfit="clean" x={m} y={SCHOOL.ground} turn={70} pose={walk(f * 4 + cut * 4, 110, POSES.strap)} lacesTied talk={false} />} />;
    },
  },
  {
    shot: 77,
    tod: 'morning',
    render: (c) => {
      // C16: he carries ONLY a book and a geometry box; CU insert on “শুধু একটা বই আর জ্যামিতি বক্স”.
      const m = 900 + c.f * 5;
      const cut = sA(220) - (c.g - c.f) - 4;
      if (c.f >= cut) return <Zm z={1 + 0.04 * seg(c.f, cut, c.dur)}>{<BookGeoInsert f={c.g} />}</Zm>;
      const cam: Cam = {x: m + 60, y: SCHOOL.ground - 280, zoom: 2.4};
      const carry = {...POSES.holdFront, armL: {out: 14, fwd: 40, elbow: 95, hand: 'hold' as const, front: true}};
      const books = (
        <g transform="rotate(-8)">
          <Book kind="maths" s={0.32} y={-14} />
          <GeometryBox s={0.24} y={-48} />
        </g>
      );
      return <SchoolExteriorSet uid="s77" hideFg cam={cam} tod="morning" frame={c.g} actors={<Actor def={{...MITHU, outfits: {...MITHU.outfits, clean: {...MITHU.outfits.clean, bag: undefined}}}} outfit="clean" x={m} y={SCHOOL.ground} turn={75} pose={walk(c.f * 5, 110, carry)} holdR={books} lacesTied expr="gentle" talk={false} />} />;
    },
  },
  {
    shot: 78,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const d46 = dA('D46') - off;
      const m = walkTo(c.f, 0, d46 - 10, 900, 1000, 110, POSES.strap, POSES.strap);
      const d47a = dA('D47') - off;
      const d47b = dB('D47') - off;
      // M1: MCU on Mithu for his line D47
      const cam = c.f >= d47a - 3 && c.f < d47b + 8 ? mcu(m.x, SCHOOL.ground, 142, {lead: 0.12}) : c.f < d46 ? camMove({x: 1100, y: 1280, zoom: 1.0}, {x: 980, y: 1280, zoom: 1.2}, c.f, 0, d46) : push({x: 980, y: 1250, zoom: 1.4}, 0.06, c.f - d46, c.dur - d46);
      return <SchoolExteriorSet uid="s78" hideFg cam={cam} tod="morning" frame={c.g} actors={<Actor def={MITHU} outfit="clean" x={m.x} y={SCHOOL.ground} turn={m.moving ? 75 : 50} pose={m.pose} lacesTied expr="happy" />} />;
    },
  },
  {
    shot: 79,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const d48 = dA('D48') - off;
      const sp = cproj(0.2, 0, 8.6);
      const cam = c.f < d48 - 20 ? camMove({x: 1000, y: 560, zoom: 2.4}, {x: 700, y: 620, zoom: 1.6}, c.f, 0, d48 - 30) : push({x: sp.x, y: sp.y - 160, zoom: 3.6}, 0.03, c.f - d48, c.dur - d48);
      return <ClassWide c={c} uid="s79" cam={cam} board={<Chalk k="lesson" seed={3} />} extra={[inClass(CLASS_SIR, 0.2, 8.6, {turn: 10, pose: POSES.holdFront, holdL: reg, expr: 'neutral'})]} />;
    },
  },
  {
    shot: 80,
    tod: 'morning',
    render: (c) => {
      const off = c.g - c.f;
      const ins = dB('D49') - off + 10;
      if (c.f < ins) return <Bench c={c} uid="s80" cam={{x: 1150, y: 1210, zoom: 3.0}} mithu={mithuSeat({def: MITHU, outfit: 'clean', pose: POSES.sit, expr: 'happy', turn: -15})} desk={<><DeskBook /><OpenBook x={BENCH.narratorX} /></>} />;
      return <Zm z={1 + 0.08 * seg(c.f, ins, c.dur)} cx={1180} cy={560}>{<RegisterInsert ink="present" progress={seg(c.f, ins + 6, c.dur - 30)} handOut={seg(c.f, c.dur - 24, c.dur - 12)} />}</Zm>;
    },
  },
];
void keyAt;
void Students;
void Mora;
void MORA_H;
void CUSTOMER_A;
void headOnBoy;
void stallGlows;
void walkTo;
