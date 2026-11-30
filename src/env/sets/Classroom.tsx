import React from 'react';
import {Cam, Layer, SetProps} from '../Stage';
import {Rain, Tree, SignBoard} from '../textures';
import {INK, PALETTE} from '../../design/tokens';
import {Pt, rand, shade} from '../../utils/geom';
import {Book} from '../../props/Props';

// One-point perspective classroom. World units == screen pixels at the base camera.
const CAM3 = {x: 0.9, y: 1.45, z: -0.6};
const F = 1140;
const C0 = {x: 960, y: 470};
export const ROOM = {w: 7.6, h: 3.4, d: 9.4};

export const cproj = (X: number, Y: number, Z: number) => {
  const zc = Math.max(0.05, Z - CAM3.z);
  return {x: C0.x + (F * (X - CAM3.x)) / zc, y: C0.y + (F * (CAM3.y - Y)) / zc, s: F / zc};
};
const P = (X: number, Y: number, Z: number): Pt => {
  const p = cproj(X, Y, Z);
  return [p.x, p.y];
};
const poly = (pts: Pt[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L') + 'Z';
/** Scale for a Character placed at depth Z (4 local units per cm). */
export const charScaleAt = (Z: number) => cproj(0, 0, Z).s / 400;

export const CLASSROOM = {
  base: {x: 960, y: 540, zoom: 1} as Cam,
  rows: [2.3, 3.5, 4.7, 5.9, 7.1],
  leftCols: [-3.0, -1.75],
  rightCols: [1.05, 2.3],
  mithuSeat: {X: -3.0, Z: 4.7},
  narratorSeat: {X: -1.75, Z: 4.7},
  teacherSpot: {X: 0.2, Z: 8.6},
};

const XL = -ROOM.w / 2;
const XR = ROOM.w / 2;

const BenchDesk: React.FC<{X: number; Z: number; w?: number; seed: number}> = ({X, Z, w = 1.15, seed}) => {
  const wood = shade('#6e4a2c', (rand(seed) - 0.5) * 0.15);
  const top = shade(wood, 0.08);
  // desk (writing plank sloped) at Z..Z+0.42, height 0.76
  const dz0 = Z;
  const dz1 = Z + 0.42;
  const deskTop = [P(X, 0.74, dz0), P(X + w, 0.74, dz0), P(X + w, 0.8, dz1), P(X, 0.8, dz1)];
  const deskFront = [P(X, 0.74, dz0), P(X + w, 0.74, dz0), P(X + w, 0.42, dz0), P(X, 0.42, dz0)];
  const legs = [X + 0.05, X + w - 0.05].map((lx) => [P(lx, 0.74, dz0), P(lx, 0, dz0)]);
  // bench behind desk (toward camera): Z-0.55..Z-0.25 height 0.45
  const bz0 = Z - 0.55;
  const bz1 = Z - 0.27;
  const benchTop = [P(X, 0.45, bz0), P(X + w, 0.45, bz0), P(X + w, 0.45, bz1), P(X, 0.45, bz1)];
  const benchFront = [P(X, 0.45, bz0), P(X + w, 0.45, bz0), P(X + w, 0.39, bz0), P(X, 0.39, bz0)];
  const bLegs = [X + 0.06, X + w - 0.06].map((lx) => [P(lx, 0.39, bz0), P(lx, 0, bz0)]);
  const s = cproj(X, 0, Z).s;
  return (
    <g>
      {legs.map((l, i) => (
        <path key={`dl${i}`} d={`M${l[0][0]},${l[0][1]} L${l[1][0]},${l[1][1]}`} stroke={shade(wood, -0.3)} strokeWidth={Math.max(2, s * 0.05)} />
      ))}
      <path d={poly(deskFront)} fill={shade(wood, -0.12)} stroke={INK} strokeWidth={1.6} />
      <path d={poly(deskTop)} fill={top} stroke={INK} strokeWidth={1.6} />
      {/* scratches / wear */}
      <path d={`M${deskTop[0][0] + (deskTop[1][0] - deskTop[0][0]) * 0.3},${(deskTop[0][1] + deskTop[3][1]) / 2} l${s * 0.12},${-s * 0.01}`} stroke={shade(top, 0.25)} strokeWidth={1.2} />
      {bLegs.map((l, i) => (
        <path key={`bl${i}`} d={`M${l[0][0]},${l[0][1]} L${l[1][0]},${l[1][1]}`} stroke={shade(wood, -0.3)} strokeWidth={Math.max(2, s * 0.05)} />
      ))}
      <path d={poly(benchFront)} fill={shade(wood, -0.15)} stroke={INK} strokeWidth={1.6} />
      <path d={poly(benchTop)} fill={top} stroke={INK} strokeWidth={1.6} />
    </g>
  );
};

export type Seated = {X: number; Z: number; node: React.ReactNode};

export const ClassroomSet: React.FC<SetProps & {seated?: Seated[]; boardText?: React.ReactNode; clock?: string; classLabel?: string; windowRain?: boolean}> = ({uid = '', cam = CLASSROOM.base, tod = 'morning', frame = 0, actors, seated = [], boardText, clock = '09:30', classLabel = 'ষষ্ঠ শ্রেণি', windowRain, fg}) => {
  const [hh, mm] = clock.split(':').map(Number);
  const minA = (mm / 60) * Math.PI * 2;
  const hrA = (((hh % 12) + mm / 60) / 12) * Math.PI * 2;
  const rainy = tod === 'rain' || windowRain;
  const wallC = '#ece2c8';
  const band = '#8fae94';
  const fl = [P(XL, 0, -0.2), P(XR, 0, -0.2), P(XR, 0, ROOM.d), P(XL, 0, ROOM.d)];
  const ceil = [P(XL, ROOM.h, -0.2), P(XR, ROOM.h, -0.2), P(XR, ROOM.h, ROOM.d), P(XL, ROOM.h, ROOM.d)];
  const back = [P(XL, ROOM.h, ROOM.d), P(XR, ROOM.h, ROOM.d), P(XR, 0, ROOM.d), P(XL, 0, ROOM.d)];
  const left = [P(XL, ROOM.h, -0.2), P(XL, ROOM.h, ROOM.d), P(XL, 0, ROOM.d), P(XL, 0, -0.2)];
  const right = [P(XR, ROOM.h, -0.2), P(XR, ROOM.h, ROOM.d), P(XR, 0, ROOM.d), P(XR, 0, -0.2)];
  const bandL = [P(XL, 0.9, -0.2), P(XL, 0.9, ROOM.d), P(XL, 0, ROOM.d), P(XL, 0, -0.2)];
  const bandR = [P(XR, 0.9, -0.2), P(XR, 0.9, ROOM.d), P(XR, 0, ROOM.d), P(XR, 0, -0.2)];
  const bandB = [P(XL, 0.9, ROOM.d), P(XR, 0.9, ROOM.d), P(XR, 0, ROOM.d), P(XL, 0, ROOM.d)];
  const board = [P(-2.0, 2.45, ROOM.d - 0.01), P(2.0, 2.45, ROOM.d - 0.01), P(2.0, 1.05, ROOM.d - 0.01), P(-2.0, 1.05, ROOM.d - 0.01)];
  const boardFrame = [P(-2.08, 2.53, ROOM.d - 0.02), P(2.08, 2.53, ROOM.d - 0.02), P(2.08, 0.97, ROOM.d - 0.02), P(-2.08, 0.97, ROOM.d - 0.02)];
  const windows = [1.2, 3.6, 6.0].map((z) => ({z0: z, z1: z + 1.5}));
  const t = cproj(0, 0, CLASSROOM.teacherSpot.Z);
  const desk = {X0: -0.9, X1: 0.6, Z0: 7.75, Z1: 8.35};
  const deskTop = [P(desk.X0, 0.78, desk.Z0), P(desk.X1, 0.78, desk.Z0), P(desk.X1, 0.78, desk.Z1), P(desk.X0, 0.78, desk.Z1)];
  const deskFront = [P(desk.X0, 0.78, desk.Z0), P(desk.X1, 0.78, desk.Z0), P(desk.X1, 0, desk.Z0), P(desk.X0, 0, desk.Z0)];
  const teacherDesk = (
    <g>
      <path d={poly([P(0.75, 0.9, 8.75), P(1.25, 0.9, 8.75), P(1.25, 0, 8.75), P(0.75, 0, 8.75)])} fill="#5a3820" stroke={INK} strokeWidth={1.5} />
      <path d={poly(deskFront)} fill="#6a4226" stroke={INK} strokeWidth={2} />
      <path d={poly(deskTop)} fill="#7f5532" stroke={INK} strokeWidth={2} />
      <g transform={`translate(${P(-0.55, 0.78, 8.05)[0]} ${P(-0.55, 0.78, 8.05)[1]}) scale(${t.s / 900}) rotate(-8)`}>
        <Book kind="register" s={1} />
      </g>
      <rect x={P(0.1, 0.78, 8.0)[0]} y={P(0.1, 0.78, 8.0)[1] - 6} width={t.s * 0.06} height={6} fill={PALETTE.redInk} />
      <rect x={P(0.22, 0.78, 8.0)[0]} y={P(0.22, 0.78, 8.0)[1] - 6} width={t.s * 0.06} height={6} fill={PALETTE.blackInk} />
    </g>
  );
  // rows sorted far → near
  const desks: {X: number; Z: number; seed: number}[] = [];
  CLASSROOM.rows.forEach((z, r) => [...CLASSROOM.leftCols, ...CLASSROOM.rightCols].forEach((x, c) => desks.push({X: x, Z: z, seed: r * 10 + c})));
  const drawList = [
    ...desks.map((d) => ({z: d.Z - 0.2, node: <BenchDesk key={`d${d.X}_${d.Z}`} X={d.X} Z={d.Z} seed={d.seed} />})),
    ...seated.map((s, i) => ({z: s.Z - 0.35, node: <g key={`s${i}`}>{s.node}</g>})),
    {z: 7.7, node: <g key="tdesk">{teacherDesk}</g>},
  ].sort((a, b) => b.z - a.z);
  const clockP = cproj(0, 2.9, ROOM.d - 0.02);
  const fanP = cproj(0.2, ROOM.h - 0.5, 4.4);
  const fanP2 = cproj(0.2, ROOM.h - 0.5, 7.4);
  const fanAng = (frame * 9) % 360;
  return (
    <Layer cam={cam} base={CLASSROOM.base} depth={1}>
      <desc>env:classroom</desc>
      {rainy ? <desc>wx:rain</desc> : null}
      <path d={poly(ceil)} fill="#e8e0cc" />
      <path d={poly(back)} fill={wallC} />
      <path d={poly(bandB)} fill={band} />
      <path d={poly(left)} fill={shade(wallC, -0.06)} />
      <path d={poly(bandL)} fill={shade(band, -0.06)} />
      <path d={poly(right)} fill={shade(wallC, -0.1)} />
      <path d={poly(bandR)} fill={shade(band, -0.1)} />
      {/* damp marks & chipped paint */}
      {[0.15, 0.55, 0.8].map((k, i) => {
        const p = cproj(XL + ROOM.w * k, 0.9, ROOM.d);
        return <ellipse key={i} cx={p.x} cy={p.y - 8} rx={40 + i * 10} ry={14} fill={shade(wallC, -0.22)} opacity={0.35} />;
      })}
      {[[-3.2, 2.9], [2.6, 0.6], [3.1, 2.2]].map(([x, y], i) => {
        const p = cproj(x, y, ROOM.d);
        return <path key={`ch${i}`} d={`M${p.x - 14},${p.y} q8,-10 20,-4 q10,6 2,14 q-12,6 -22,-10Z`} fill="#b56a4b" stroke={shade(wallC, -0.3)} strokeWidth={1} />;
      })}
      <path d={poly(fl)} fill="#a59c8c" />
      {/* floor tiles lines */}
      {Array.from({length: 12}).map((_, i) => {
        const z = i * 0.8;
        const a = P(XL, 0, z);
        const b = P(XR, 0, z);
        return <line key={`fz${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#948a7a" strokeWidth={1.2} opacity={0.6} />;
      })}
      {Array.from({length: 9}).map((_, i) => {
        const x = XL + (i * ROOM.w) / 8;
        const a = P(x, 0, -0.2);
        const b = P(x, 0, ROOM.d);
        return <line key={`fx${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#948a7a" strokeWidth={1.2} opacity={0.5} />;
      })}
      {/* edges */}
      {[[P(XL, 0, ROOM.d), P(XR, 0, ROOM.d)], [P(XL, ROOM.h, ROOM.d), P(XR, ROOM.h, ROOM.d)], [P(XL, 0, ROOM.d), P(XL, ROOM.h, ROOM.d)], [P(XR, 0, ROOM.d), P(XR, ROOM.h, ROOM.d)], [P(XL, 0, -0.2), P(XL, 0, ROOM.d)], [P(XR, 0, -0.2), P(XR, 0, ROOM.d)]].map((e, i) => (
        <line key={`e${i}`} x1={e[0][0]} y1={e[0][1]} x2={e[1][0]} y2={e[1][1]} stroke={INK} strokeWidth={2.2} />
      ))}
      {/* left windows with grille and outside view */}
      {windows.map((w, i) => {
        const q = [P(XL, 2.5, w.z0), P(XL, 2.5, w.z1), P(XL, 1.0, w.z1), P(XL, 1.0, w.z0)];
        const id = `cw${i}${uid}`;
        const bars = Array.from({length: 6}).map((_, k) => {
          const z = w.z0 + ((k + 1) * (w.z1 - w.z0)) / 7;
          return [P(XL, 2.5, z), P(XL, 1.0, z)];
        });
        const mid = [P(XL, 1.75, w.z0), P(XL, 1.75, w.z1)];
        const qx = Math.min(...q.map((p) => p[0]));
        const qy = Math.min(...q.map((p) => p[1]));
        const qw = Math.max(...q.map((p) => p[0])) - qx;
        const qh = Math.max(...q.map((p) => p[1])) - qy;
        return (
          <g key={id}>
            <clipPath id={id}>
              <path d={poly(q)} />
            </clipPath>
            <path d={poly(q)} fill={rainy ? '#9aa6ae' : '#cfe6ea'} />
            <g clipPath={`url(#${id})`}>
              <rect x={qx} y={qy + qh * 0.62} width={qw} height={qh} fill={rainy ? '#5f7a5c' : '#7fae6a'} />
              <Tree x={qx + qw * 0.5} y={qy + qh * 1.25} s={qh / 420} seed={i + 4} tint={rainy ? -0.25 : 0} />
              {rainy ? <Rain x={qx} y={qy} w={qw} h={qh} frame={frame} density={30} opacity={0.7} /> : null}
            </g>
            {bars.map((b, k) => (
              <line key={k} x1={b[0][0]} y1={b[0][1]} x2={b[1][0]} y2={b[1][1]} stroke="#2d2b2a" strokeWidth={3} />
            ))}
            <line x1={mid[0][0]} y1={mid[0][1]} x2={mid[1][0]} y2={mid[1][1]} stroke="#2d2b2a" strokeWidth={3} />
            <path d={poly(q)} fill="none" stroke="#3f6f6a" strokeWidth={9} />
            <path d={poly(q)} fill="none" stroke={INK} strokeWidth={2} />
            {/* light patch on floor */}
            {!rainy ? <path d={poly([P(XL, 0, w.z0 + 0.4), P(XL + 1.6, 0, w.z0 + 0.9), P(XL + 1.6, 0, w.z1 + 0.9), P(XL, 0, w.z1 + 0.4)])} fill="#fff6d8" opacity={tod === 'afternoon' ? 0.3 : 0.18} /> : null}
          </g>
        );
      })}
      {/* right wall door */}
      <path d={poly([P(XR, 2.2, 7.6), P(XR, 2.2, 8.6), P(XR, 0, 8.6), P(XR, 0, 7.6)])} fill="#6f4e33" stroke={INK} strokeWidth={2} />
      <path d={poly([P(XR, 2.1, 7.68), P(XR, 2.1, 8.1), P(XR, 0.05, 8.1), P(XR, 0.05, 7.68)])} fill="#86613f" stroke={INK} strokeWidth={1.5} />
      {/* routine chart on right wall */}
      <path d={poly([P(XR, 2.3, 5.2), P(XR, 2.3, 6.2), P(XR, 1.5, 6.2), P(XR, 1.5, 5.2)])} fill="#fbf6ea" stroke={INK} strokeWidth={1.5} />
      {Array.from({length: 5}).map((_, k) => {
        const a = P(XR, 2.2 - k * 0.14, 5.25);
        const b = P(XR, 2.2 - k * 0.14, 6.15);
        return <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#9fb3c8" strokeWidth={1.2} />;
      })}
      {/* chalkboard */}
      <path d={poly(boardFrame)} fill="#6a4a30" stroke={INK} strokeWidth={2} />
      <path d={poly(board)} fill={PALETTE.chalkGreen} />
      <path d={poly(board)} fill="none" stroke="#3d5a4b" strokeWidth={6} opacity={0.5} />
      {[0.2, 0.5, 0.75].map((k, i) => {
        const p = P(-2 + 4 * k, 1.9 - i * 0.2, ROOM.d - 0.01);
        return <ellipse key={i} cx={p[0]} cy={p[1]} rx={50} ry={12} fill="#ffffff" opacity={0.05} />;
      })}
      <path d={poly([P(-2.0, 1.05, ROOM.d - 0.02), P(2.0, 1.05, ROOM.d - 0.02), P(2.0, 1.0, ROOM.d - 0.15), P(-2.0, 1.0, ROOM.d - 0.15)])} fill="#5a3d27" stroke={INK} strokeWidth={1.5} />
      {boardText}
      <g transform={`translate(${P(-3.3, 2.75, ROOM.d - 0.02)[0]} ${P(-3.3, 2.75, ROOM.d - 0.02)[1]})`}>
        <SignBoard x={0} y={0} w={130} h={44} text={classLabel} bg="#2f4a3c" size={24} />
      </g>
      {/* clock */}
      <circle cx={clockP.x} cy={clockP.y} r={clockP.s * 0.17} fill="#fbf8f0" stroke={INK} strokeWidth={2.5} />
      <circle cx={clockP.x} cy={clockP.y} r={clockP.s * 0.17} fill="none" stroke="#8a2f2b" strokeWidth={4} />
      {Array.from({length: 12}).map((_, k) => {
        const a = (k / 12) * Math.PI * 2;
        const r = clockP.s * 0.14;
        return <line key={k} x1={clockP.x + Math.sin(a) * r} y1={clockP.y - Math.cos(a) * r} x2={clockP.x + Math.sin(a) * r * 0.85} y2={clockP.y - Math.cos(a) * r * 0.85} stroke={INK} strokeWidth={1.5} />;
      })}
      <line x1={clockP.x} y1={clockP.y} x2={clockP.x + Math.sin(hrA) * clockP.s * 0.08} y2={clockP.y - Math.cos(hrA) * clockP.s * 0.08} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <line x1={clockP.x} y1={clockP.y} x2={clockP.x + Math.sin(minA) * clockP.s * 0.12} y2={clockP.y - Math.cos(minA) * clockP.s * 0.12} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      {/* ceiling fans */}
      {[fanP, fanP2].map((fp, i) => (
        <g key={`fan${i}`}>
          <line x1={fp.x} y1={cproj(0.2, ROOM.h, i ? 7.4 : 4.4).y} x2={fp.x} y2={fp.y} stroke="#3a3a3a" strokeWidth={3} />
          <ellipse cx={fp.x} cy={fp.y} rx={fp.s * 0.08} ry={fp.s * 0.04} fill="#6a6e70" stroke={INK} strokeWidth={1.5} />
          {[0, 120, 240].map((a) => {
            const ang = ((a + fanAng) * Math.PI) / 180;
            const L = fp.s * 0.62;
            return <path key={a} d={`M${fp.x},${fp.y} L${fp.x + Math.cos(ang) * L},${fp.y + Math.sin(ang) * L * 0.18}`} stroke="#8b9093" strokeWidth={fp.s * 0.05} strokeLinecap="round" opacity={0.9} />;
          })}
        </g>
      ))}
      {/* tube light */}
      <path d={`M${P(-1.2, ROOM.h - 0.05, 6.5)[0]},${P(-1.2, ROOM.h - 0.05, 6.5)[1]} L${P(1.2, ROOM.h - 0.05, 6.5)[0]},${P(1.2, ROOM.h - 0.05, 6.5)[1]}`} stroke="#f6f4ea" strokeWidth={8} strokeLinecap="round" />
      {drawList.map((d) => d.node)}
      {actors}
      {fg}
    </Layer>
  );
};
