import React from 'react';
import {CharacterDef} from './types';
import {Expr, MouthShape} from './expressions';
import {HAIR, interpKeys} from './hair';
import {INK, INK_SOFT} from '../design/tokens';
import {Pt, smoothClosed, smoothOpen, shade, clamp} from '../utils/geom';

const FRONT: Pt[] = [
  [0, -1], [0.72, -0.88], [0.98, -0.4], [1.0, 0.0], [0.9, 0.45], [0.6, 0.82], [0, 1.0], [-0.6, 0.82], [-0.9, 0.45], [-1.0, 0.0], [-0.98, -0.4], [-0.72, -0.88],
];
const PROFILE: Pt[] = [
  [0.05, -1], [0.68, -0.86], [0.95, -0.42], [1.0, -0.02], [0.96, 0.38], [0.8, 0.74], [0.42, 0.98], [0.0, 0.84], [-0.42, 0.52], [-1.0, 0.06], [-1.06, -0.38], [-0.76, -0.86],
];

const rad = (d: number) => (d * Math.PI) / 180;
const normDeg = (d: number) => {
  let x = ((d + 180) % 360 + 360) % 360 - 180;
  if (x === -180) x = 180;
  return x;
};

export type HeadProps = {
  def: CharacterDef;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  turn: number; // degrees
  expr: Expr;
  mouth: MouthShape;
  blink: number;
  ow: number;
  uid: string;
  jawChild: boolean;
};

export const headOutline = (cx: number, cy: number, rx: number, ry: number, turn: number, grow = 0, lift = 0): Pt[] => {
  const s = Math.sin(rad(turn));
  const as = Math.abs(s);
  const sign = s >= 0 ? 1 : -1;
  return FRONT.map((f, i) => {
    const p = sign > 0 ? PROFILE[i] : ([-PROFILE[(12 - i) % 12][0], PROFILE[(12 - i) % 12][1]] as Pt);
    const x = (f[0] * (1 - as) + p[0] * as * 1.1) * rx;
    const y = (f[1] * (1 - as) + p[1] * as) * ry;
    const gx = x * (1 + grow);
    const gy = y < 0 ? y * (1 + grow + lift) : y * (1 + grow * 0.5);
    return [cx + gx, cy + gy] as Pt;
  });
};

export const Head: React.FC<HeadProps> = ({def, cx, cy, rx, ry, turn, expr, mouth, blink, ow, uid, jawChild}) => {
  const th = turn;
  const s = Math.sin(rad(th));
  const c = Math.cos(rad(th));
  const as = Math.abs(s);
  const faceSign = s >= 0 ? 1 : -1;
  const skin = def.skin;
  const skinShade = shade(skin, -0.16);
  const hairC = def.hairColor;
  const hair = HAIR[def.hair];

  const sph = (phi: number, yf: number, r = 1) => {
    const psi = rad(phi + th);
    return {x: cx + rx * r * Math.sin(psi), y: cy + ry * yf, d: Math.cos(psi)};
  };

  const outline = headOutline(cx, cy, rx, ry, th);
  const headD = smoothClosed(outline, 1);
  const grown = headOutline(cx, cy, rx, ry, th, hair.volume, hair.lift);
  const grownD = smoothClosed(grown, 1);

  // ---------- hair cap region (above hairline, below optional top line) ----------
  const sampleCurve = (keys: [number, number][], withTufts: boolean): Pt[] => {
    const pts: Pt[] = [];
    for (let psi = -90; psi <= 90.001; psi += 1.5) {
      const phi = normDeg(psi - th);
      let y = interpKeys(keys, phi);
      if (withTufts && hair.tufts) {
        const a = Math.abs(phi);
        if (a < hair.tufts.range) {
          const period = (2 * hair.tufts.range) / hair.tufts.count;
          const u = ((phi + hair.tufts.range) / period) % 1;
          const tri = u < hair.tufts.spread ? u / hair.tufts.spread : (1 - u) / (1 - hair.tufts.spread);
          const fade = 1 - Math.pow(a / hair.tufts.range, 3);
          y += hair.tufts.len * tri * fade;
        }
      }
      pts.push([cx + rx * 1.0 * Math.sin(rad(psi)), cy + ry * y]);
    }
    return pts;
  };
  const hl = sampleCurve(hair.hairline as [number, number][], true);
  const ext = rx * (1.6 + hair.volume);
  const hlFirst = hl[0];
  const hlLast = hl[hl.length - 1];
  let capRegion = `M${cx - ext},${hlFirst[1]} ` + hl.map((p) => `L${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ') + ` L${cx + ext},${hlLast[1]}`;
  if (hair.top) {
    const tp = sampleCurve(hair.top as [number, number][], false).reverse();
    capRegion += ` L${cx + ext},${tp[0][1]} ` + tp.map((p) => `L${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ') + ` L${cx - ext},${tp[tp.length - 1][1]} Z`;
  } else {
    capRegion += ` L${cx + ext},${cy - ry * 3} L${cx - ext},${cy - ry * 3} Z`;
  }
  const hairlineOpen = smoothOpen(hl, 0.5);

  // ---------- ears ----------
  const ear = (side: 1 | -1) => {
    const p = sph(side * 90, 0.12, 0.97);
    const vis = Math.abs(Math.sin(rad(side * 90 + th)));
    const ew = rx * (0.11 + 0.09 * (1 - vis));
    const eh = ry * 0.21;
    const outward = Math.sin(rad(side * 90 + th)) >= 0 ? 1 : -1;
    const ex = p.x + outward * ew * 0.35 * vis;
    const inner = `M${ex - outward * ew * 0.2},${p.y - eh * 0.5} Q${ex + outward * ew * 0.6},${p.y - eh * 0.2} ${ex},${p.y + eh * 0.45}`;
    return {
      front: p.d > 0.2,
      node: (
        <g key={`ear${side}`}>
          <ellipse cx={ex} cy={p.y} rx={ew} ry={eh} fill={skin} stroke={INK} strokeWidth={ow} />
          <path d={inner} fill="none" stroke={skinShade} strokeWidth={ow * 0.9} strokeLinecap="round" />
        </g>
      ),
    };
  };
  const earR = ear(-1);
  const earL = ear(1);

  // ---------- back hair pieces (buns / pigtails) ----------
  const backPieces: {d: number; node: React.ReactNode}[] = [];
  if (hair.back === 'bun' || hair.back === 'lowbun') {
    const yf = hair.back === 'bun' ? -0.25 : 0.32;
    const p = sph(180, yf, 1.12);
    const r = rx * (hair.back === 'bun' ? 0.36 : 0.4);
    backPieces.push({
      d: p.d,
      node: (
        <g key="bun">
          <ellipse cx={p.x} cy={p.y} rx={r * (0.8 + 0.2 * as)} ry={r * 0.85} fill={hairC} stroke={INK} strokeWidth={ow} />
          <path d={`M${p.x - r * 0.5},${p.y - r * 0.2} Q${p.x},${p.y - r * 0.6} ${p.x + r * 0.5},${p.y - r * 0.15}`} fill="none" stroke={shade(hairC, 0.25)} strokeWidth={ow * 0.8} />
        </g>
      ),
    });
  }
  if (hair.back === 'pigtails') {
    ([-1, 1] as const).forEach((side) => {
      const p = sph(side * 112, 0.28, 1.08);
      const r = rx * 0.22;
      const outward = Math.sin(rad(side * 112 + th)) >= 0 ? 1 : -1;
      const tail = `M${p.x},${p.y - r * 0.6} C${p.x + outward * r * 2.1},${p.y - r * 0.2} ${p.x + outward * r * 1.6},${p.y + r * 2.6} ${p.x + outward * r * 0.6},${p.y + r * 3.2} C${p.x + outward * r * 0.4},${p.y + r * 2.0} ${p.x - outward * r * 0.3},${p.y + r * 0.8} ${p.x},${p.y - r * 0.6}Z`;
      backPieces.push({
        d: p.d,
        node: (
          <g key={`pig${side}`}>
            <path d={tail} fill={hairC} stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
            <ellipse cx={p.x + outward * r * 0.25} cy={p.y + r * 0.05} rx={r * 0.45} ry={r * 0.32} fill="#d23a3a" stroke={INK} strokeWidth={ow * 0.7} />
          </g>
        ),
      });
    });
  }

  // ---------- eyes ----------
  const eyePhi = jawChild ? 34 : 31;
  const eyeY = jawChild ? 0.1 : 0.04;
  const eyeH = ry * (jawChild ? 0.27 : 0.23);
  const eyeW = rx * (jawChild ? 0.34 : 0.33);
  const lidAmt = clamp(Math.max(expr.lid, blink), 0, 1);

  const eye = (side: 1 | -1) => {
    const p = sph(side * eyePhi, eyeY, 0.93);
    if (p.d < 0.08) return null;
    const vis = clamp(p.d, 0, 1);
    const w = eyeW * (0.3 + 0.7 * vis);
    const h = eyeH;
    const x = p.x;
    const y = p.y;
    const id = `${uid}e${side > 0 ? 'l' : 'r'}`;
    const towardCentre = cx + rx * 0.93 * s - x >= 0 ? 1 : -1; // screen direction toward face centre line
    const out = -towardCentre;
    // brows
    const by = y - h * 0.95 - expr.browRaise * h * 0.38;
    const tiltInner = -expr.browTilt * h * 0.38;
    const browPts: Pt[] = [
      [x + towardCentre * w * 0.55, by + tiltInner],
      [x, by - h * 0.12],
      [x + out * w * 0.62, by + h * 0.1 - expr.browTilt * h * 0.05],
    ];
    const brow = (
      <path d={smoothOpen(browPts)} fill="none" stroke={shade(hairC === '#b9b5ae' || hairC === '#8d8a86' ? '#6b6560' : hairC, 0)} strokeWidth={def.browWeight * h * 0.24 * (0.6 + 0.4 * vis)} strokeLinecap="round" />
    );
    const closed = lidAmt > 0.9 || expr.eyeSmile > 0.6;
    if (closed) {
      const bow = expr.eyeSmile > 0.6 ? -h * 0.32 : h * 0.12;
      return (
        <g key={id}>
          <path d={`M${x - w / 2},${y} Q${x},${y + bow * 2} ${x + w / 2},${y}`} fill="none" stroke={INK} strokeWidth={ow * 1.15} strokeLinecap="round" />
          {brow}
        </g>
      );
    }
    const lidY = y - h / 2 + lidAmt * h;
    const lowY = y + h / 2 - expr.lowerLid * h * 0.45;
    const upper = `M${x - w / 2},${y} Q${x},${2 * lidY - y} ${x + w / 2},${y}`;
    const lower = `M${x - w / 2},${y} Q${x},${2 * lowY - y} ${x + w / 2},${y}`;
    const irisR = h * 0.36;
    const perspective = (1 - vis) * w * 0.25 * (side * Math.sign(s || 1) > 0 ? 1 : -1) * 0;
    const ix = x + expr.lookX * w * 0.22 + faceSign * as * w * 0.12 + perspective;
    const iy = y + expr.lookY * h * 0.18;
    const mask = `${upper} L${x + w / 2},${y} Q${x},${2 * lowY - y} ${x - w / 2},${y} Z`;
    return (
      <g key={id}>
        <clipPath id={id}>
          <path d={`M${x - w / 2},${y} Q${x},${2 * lidY - y} ${x + w / 2},${y} Q${x},${2 * lowY - y} ${x - w / 2},${y}Z`} />
        </clipPath>
        <path d={mask} fill="#fbf8f2" />
        <g clipPath={`url(#${id})`}>
          <ellipse cx={ix} cy={iy} rx={irisR * (0.55 + 0.45 * vis)} ry={irisR} fill={def.eyeColor} />
          <ellipse cx={ix} cy={iy} rx={irisR * 0.5 * (0.55 + 0.45 * vis)} ry={irisR * 0.52} fill="#120b09" />
          <circle cx={ix - irisR * 0.32} cy={iy - irisR * 0.35} r={irisR * 0.26} fill="#ffffff" />
          <circle cx={ix + irisR * 0.3} cy={iy + irisR * 0.3} r={irisR * 0.1} fill="#ffffff" opacity={0.8} />
          <path d={`M${x - w},${y - h} L${x + w},${y - h} L${x + w},${y} L${x - w},${y}Z`} fill="rgba(60,30,20,0.12)" transform={`translate(0 ${lidY - y + h * 0.14})`} />
        </g>
        <path d={lower} fill="none" stroke={INK_SOFT} strokeWidth={ow * 0.55} strokeLinecap="round" />
        <path d={upper} fill="none" stroke={INK} strokeWidth={ow * 1.25} strokeLinecap="round" />
        {def.sex === 'f' ? (
          <path d={`M${x + out * w * 0.5},${y} l${out * w * 0.16},${-h * 0.2}`} stroke={INK} strokeWidth={ow * 0.9} strokeLinecap="round" />
        ) : null}
        {def.tiredEyes ? (
          <path d={`M${x - w * 0.42},${y + h * 0.62} Q${x},${y + h * 0.95} ${x + w * 0.42},${y + h * 0.62}`} fill="none" stroke={skinShade} strokeWidth={ow * 1.3 * def.tiredEyes} strokeLinecap="round" opacity={0.8} />
        ) : null}
        {expr.tears > 0.05 ? (
          <g opacity={expr.tears}>
            <path d={`M${x - w * 0.4},${y + h * 0.42} Q${x},${y + h * 0.62} ${x + w * 0.4},${y + h * 0.42}`} fill="none" stroke="#8fd0f0" strokeWidth={ow} strokeLinecap="round" />
            <path d={`M${x + out * w * 0.2},${y + h * 0.6} q${out * w * 0.1},${h * 0.5} 0,${h * 0.9} q${-out * w * 0.12},${-h * 0.35} 0,${-h * 0.9}Z`} fill="#bfe6fa" stroke="#6fb8de" strokeWidth={ow * 0.5} />
          </g>
        ) : null}
        {brow}
        {def.glasses ? (
          <rect x={x - w * 0.72} y={y - h * 0.72} width={w * 1.44} height={h * 1.38} rx={h * 0.3} fill="rgba(220,235,240,0.18)" stroke="#2b2420" strokeWidth={ow * 0.85} />
        ) : null}
      </g>
    );
  };
  const eyeR = eye(-1);
  const eyeL = eye(1);

  // glasses bridge + temple
  let glassesExtra: React.ReactNode = null;
  if (def.glasses) {
    const pr = sph(-eyePhi, eyeY, 0.93);
    const pl = sph(eyePhi, eyeY, 0.93);
    const wr = eyeW * (0.3 + 0.7 * clamp(pr.d, 0, 1));
    const wl = eyeW * (0.3 + 0.7 * clamp(pl.d, 0, 1));
    const parts: React.ReactNode[] = [];
    if (pr.d > 0.08 && pl.d > 0.08) {
      parts.push(<path key="br" d={`M${pr.x + wr * 0.72},${pr.y - eyeH * 0.15} Q${(pr.x + pl.x) / 2},${pr.y - eyeH * 0.35} ${pl.x - wl * 0.72},${pl.y - eyeH * 0.15}`} fill="none" stroke="#2b2420" strokeWidth={ow * 0.85} />);
    }
    if (as > 0.35) {
      const near = s > 0 ? pr : pl;
      const nw = s > 0 ? wr : wl;
      const earP = sph(s > 0 ? -90 : 90, 0.05, 0.95);
      parts.push(<path key="tm" d={`M${near.x - faceSign * nw * 0.72},${near.y - eyeH * 0.2} L${earP.x},${earP.y}`} stroke="#2b2420" strokeWidth={ow * 0.85} />);
    }
    glassesExtra = <g>{parts}</g>;
  }

  // ---------- nose ----------
  const nx = cx + rx * 0.97 * s;
  const ny = cy + ry * (jawChild ? 0.34 : 0.3);
  let nose: React.ReactNode;
  if (as < 0.45) {
    const nw = rx * (jawChild ? 0.1 : 0.13);
    nose = (
      <g>
        <path d={`M${nx - nw * 0.6},${ny} Q${nx},${ny + nw * 0.6} ${nx + nw * 0.6},${ny}`} fill="none" stroke={shade(skin, -0.35)} strokeWidth={ow * 0.8} strokeLinecap="round" />
        <path d={`M${nx + nw * 0.1 + faceSign * as * nw},${ny - ry * 0.2} Q${nx + nw * 0.55},${ny - ry * 0.05} ${nx + nw * 0.45},${ny - nw * 0.05}`} fill="none" stroke={skinShade} strokeWidth={ow * 0.7} strokeLinecap="round" opacity={0.6} />
      </g>
    );
  } else {
    const len = rx * (jawChild ? 0.13 : 0.19) * as;
    const top: Pt = [cx + rx * 0.98 * s, cy - ry * 0.02];
    const tip: Pt = [nx + faceSign * len, ny + ry * 0.02];
    const under: Pt = [nx - faceSign * rx * 0.02, ny + ry * 0.1];
    const fill = `M${top[0]},${top[1]} Q${top[0] + faceSign * len * 0.4},${(top[1] + tip[1]) / 2} ${tip[0]},${tip[1]} Q${tip[0] + faceSign * len * 0.1},${under[1]} ${under[0]},${under[1]} L${under[0] - faceSign * rx * 0.2},${under[1]} L${top[0] - faceSign * rx * 0.2},${top[1]}Z`;
    const edge = `M${top[0]},${top[1]} Q${top[0] + faceSign * len * 0.4},${(top[1] + tip[1]) / 2} ${tip[0]},${tip[1]} Q${tip[0] + faceSign * len * 0.1},${under[1]} ${under[0]},${under[1]}`;
    nose = (
      <g>
        <path d={fill} fill={skin} />
        <path d={edge} fill="none" stroke={INK} strokeWidth={ow} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${under[0] - faceSign * len * 0.35},${under[1] - ry * 0.04} q${-faceSign * len * 0.25},${ry * 0.02} ${-faceSign * len * 0.3},${-ry * 0.05}`} fill="none" stroke={shade(skin, -0.35)} strokeWidth={ow * 0.7} strokeLinecap="round" />
      </g>
    );
  }

  // ---------- mouth ----------
  const myBase = cy + ry * (jawChild ? 0.6 : 0.58);
  const mw0 = rx * (jawChild ? 0.46 : 0.5);
  const mx = cx + rx * 0.94 * s - faceSign * as * mw0 * 0.12;
  const compress = 0.42 + 0.58 * Math.abs(c);
  const open = Math.max(mouth.open, expr.mouthOpen);
  const w = mw0 * expr.mouthWidth * mouth.width * compress;
  const curve = expr.mouthCurve * (1 - 0.45 * mouth.open);
  const cornerY = myBase - curve * rx * 0.1;
  const L: Pt = [mx - w / 2, cornerY];
  const R: Pt = [mx + w / 2, cornerY];
  let mouthNode: React.ReactNode;
  if (open < 0.07) {
    const mid = myBase + curve * rx * 0.06;
    const ctrlY = 2 * mid - cornerY;
    mouthNode = (
      <g>
        {mouth.fv > 0.5 ? <rect x={mx - w * 0.28} y={myBase - rx * 0.05} width={w * 0.56} height={rx * 0.05} rx={rx * 0.02} fill="#fff" stroke={INK} strokeWidth={ow * 0.4} /> : null}
        <path d={`M${L[0]},${L[1]} Q${mx},${ctrlY} ${R[0]},${R[1]}`} fill="none" stroke={INK} strokeWidth={ow * (mouth.pressed > 0.5 ? 1.25 : 0.95)} strokeLinecap="round" />
        {mouth.pressed > 0.5 ? <path d={`M${mx - w * 0.18},${myBase + rx * 0.07} Q${mx},${myBase + rx * 0.1} ${mx + w * 0.18},${myBase + rx * 0.07}`} fill="none" stroke={skinShade} strokeWidth={ow * 0.7} strokeLinecap="round" /> : null}
        {Math.abs(curve) > 0.3 ? (
          <g stroke={INK} strokeWidth={ow * 0.6} strokeLinecap="round">
            <path d={`M${L[0]},${L[1]} l${-w * 0.06},${-curve * rx * 0.03}`} />
            <path d={`M${R[0]},${R[1]} l${w * 0.06},${-curve * rx * 0.03}`} />
          </g>
        ) : null}
      </g>
    );
  } else {
    const oh = rx * 0.55 * open;
    const smileFlat = Math.max(0, curve);
    const upY = myBase - oh * 0.28 * (1 - smileFlat * 0.6) - mouth.round * oh * 0.15;
    const loY = myBase + oh * 0.72 + smileFlat * oh * 0.25 + mouth.round * oh * 0.1;
    const kx = w * (0.26 - 0.2 * mouth.round);
    const d = `M${L[0]},${L[1]} C${L[0] + kx},${upY} ${R[0] - kx},${upY} ${R[0]},${R[1]} C${R[0] - kx * 0.6},${loY} ${L[0] + kx * 0.6},${loY} ${L[0]},${L[1]}Z`;
    const id = `${uid}m`;
    mouthNode = (
      <g>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
        <path d={d} fill="#4a181d" />
        <g clipPath={`url(#${id})`}>
          {mouth.teeth > 0.05 || smileFlat > 0.4 ? (
            <rect x={L[0] - 5} y={upY - oh} width={w + 10} height={oh + (loY - upY) * 0.42 * Math.max(mouth.teeth, smileFlat * 0.8)} fill="#fbf8f0" />
          ) : null}
          {mouth.tongue > 0.05 ? (
            <ellipse cx={mx} cy={loY - (loY - upY) * (0.12 + 0.35 * Math.max(0, mouth.tongue - 0.6))} rx={w * 0.32} ry={(loY - upY) * 0.35} fill="#c95c63" />
          ) : null}
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={ow * 0.85} strokeLinejoin="round" />
      </g>
    );
  }

  // moustache
  let moustache: React.ReactNode = null;
  if (def.moustache) {
    const my = myBase - rx * 0.19;
    const mwid = mw0 * 1.0 * compress;
    const mc = mx;
    moustache = (
      <path d={`M${mc - mwid / 2},${my + rx * 0.06} Q${mc - mwid * 0.3},${my - rx * 0.07} ${mc},${my - rx * 0.03} Q${mc + mwid * 0.3},${my - rx * 0.07} ${mc + mwid / 2},${my + rx * 0.06} Q${mc + mwid * 0.2},${my + rx * 0.03} ${mc},${my + rx * 0.05} Q${mc - mwid * 0.2},${my + rx * 0.03} ${mc - mwid / 2},${my + rx * 0.06}Z`} fill={hairC === '#b9b5ae' || hairC === '#8d8a86' ? '#5e5853' : hairC} stroke={INK} strokeWidth={ow * 0.6} strokeLinejoin="round" />
    );
  }

  // beard (region below a boundary curve, clipped to head)
  let beard: React.ReactNode = null;
  if (def.beard) {
    const keys: [number, number][] = def.beard === 'shortGrey'
      ? [[0, 0.7], [18, 0.66], [40, 0.42], [70, 0.22], [92, 0.06], [100, 0.05], [104, 3], [180, 3]]
      : [[0, 0.68], [25, 0.6], [50, 0.42], [80, 0.25], [95, 0.1], [102, 3], [180, 3]];
    const pts: Pt[] = [];
    for (let psi = -90; psi <= 90.001; psi += 2) {
      const phi = normDeg(psi - th);
      pts.push([cx + rx * Math.sin(rad(psi)), cy + ry * interpKeys(keys, phi)]);
    }
    const region = `M${cx - ext},${pts[0][1]} ` + pts.map((p) => `L${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ') + ` L${cx + ext},${pts[pts.length - 1][1]} L${cx + ext},${cy + ry * 3} L${cx - ext},${cy + ry * 3}Z`;
    const id = `${uid}bd`;
    const beardGrow = headOutline(cx, cy, rx, ry, th, def.beard === 'shortGrey' ? 0.06 : 0, 0);
    const bd = smoothClosed(beardGrow);
    beard = (
      <g>
        <clipPath id={id}>
          <path d={region} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          {def.beard === 'shortGrey' ? (
            <>
              <path d={bd} fill="#cfcac2" />
              <path d={bd} fill="none" stroke={INK} strokeWidth={ow * 2} />
            </>
          ) : (
            <path d={headD} fill={shade(skin, -0.3)} opacity={0.28} />
          )}
        </g>
      </g>
    );
  }

  // age lines
  const age = def.ageLines ?? 0;
  const ageLines =
    age > 0.05 ? (
      <g stroke={shade(skin, -0.3)} strokeWidth={ow * 0.6} fill="none" strokeLinecap="round" opacity={0.2 + 0.6 * age}>
        {([-1, 1] as const).map((side) => {
          const a = sph(side * 17, jawChild ? 0.38 : 0.36, 0.95);
          const b = sph(side * 27, 0.6, 0.95);
          if (a.d < 0.25) return null;
          return <path key={side} d={`M${a.x},${a.y} Q${(a.x + b.x) / 2 + (b.x - a.x) * 0.5},${(a.y + b.y) / 2} ${b.x},${b.y}`} />;
        })}
      </g>
    ) : null;

  // blush
  const blush =
    expr.blush > 0.02 ? (
      <g opacity={expr.blush * 0.55}>
        {([-1, 1] as const).map((side) => {
          const p = sph(side * 40, 0.36, 0.9);
          if (p.d < 0.2) return null;
          return <ellipse key={side} cx={p.x} cy={p.y} rx={rx * 0.17 * p.d} ry={ry * 0.07} fill="#e0605a" />;
        })}
      </g>
    ) : null;

  // part line & hair highlight
  const partLine = (() => {
    if (!hair.part) return null;
    const phi = hair.part === 'middle' ? 0 : 32;
    const top = sph(phi, -0.98, 0.7);
    const hlY = interpKeys(hair.hairline as [number, number][], phi);
    const bot = sph(phi, hlY, 0.98);
    if (bot.d < 0.15) return null;
    return <path d={`M${top.x},${top.y} Q${(top.x + bot.x) / 2 + (bot.x - cx) * 0.25},${(top.y + bot.y) / 2} ${bot.x},${bot.y}`} fill="none" stroke={shade(hairC, hairC === '#b9b5ae' ? -0.3 : 0.16)} strokeWidth={ow * 0.6} strokeLinecap="round" />;
  })();
  const highlight = (() => {
    if (hair.part === 'middle' || hair.top) return null;
    const pts: Pt[] = [];
    for (let phi = -62; phi <= -18; phi += 4) {
      const u = (phi + 62) / 44;
      const p = sph(phi, -0.58 - 0.26 * Math.sin(u * Math.PI * 0.85) - hair.lift * 0.4, 0.86 + hair.volume * 0.6);
      if (p.d > 0.15) pts.push([p.x, p.y]);
    }
    if (pts.length < 4) return null;
    return <path d={smoothOpen(pts)} fill="none" stroke={shade(hairC, 0.22)} strokeWidth={ow * 1.1} strokeLinecap="round" opacity={0.55} />;
  })();
  const waves = hair.waves
    ? [-30, 0, 30].map((phi) => {
        const a = sph(phi - 12, -0.82, 0.8);
        const b = sph(phi + 12, -0.62, 0.9);
        if (a.d < 0.2) return null;
        return <path key={phi} d={`M${a.x},${a.y} Q${(a.x + b.x) / 2 + rx * 0.12},${(a.y + b.y) / 2 - ry * 0.1} ${b.x},${b.y}`} fill="none" stroke={shade(hairC, 0.25)} strokeWidth={ow * 0.8} strokeLinecap="round" />;
      })
    : null;

  // head shading crescent (light from upper-left)
  const shadowShift = headOutline(cx - rx * 0.2, cy - ry * 0.08, rx, ry, th);
  const shadowD = `${smoothClosed(shadowShift)} M${cx - rx * 4},${cy - ry * 4} L${cx + rx * 4},${cy - ry * 4} L${cx + rx * 4},${cy + ry * 4} L${cx - rx * 4},${cy + ry * 4}Z`;
  const capId = `${uid}cap`;
  const outId = `${uid}out`;
  const headClip = `${uid}hc`;

  return (
    <g>
      {backPieces.filter((b) => b.d <= 0.3).map((b) => b.node)}
      {!earR.front ? earR.node : null}
      {!earL.front ? earL.node : null}
      <path d={headD} fill={skin} stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
      <clipPath id={headClip}>
        <path d={headD} />
      </clipPath>
      <path d={shadowD} fill={skinShade} fillRule="evenodd" opacity={0.45} clipPath={`url(#${headClip})`} />
      {blush}
      {ageLines}
      {beard}
      {Math.cos(rad(th)) > -0.15 ? (
        <g>
          {eyeR}
          {eyeL}
          {glassesExtra}
          {nose}
          {mouthNode}
          {moustache}
        </g>
      ) : null}
      <clipPath id={capId}>
        <path d={capRegion} />
      </clipPath>
      <g clipPath={`url(#${capId})`}>
        <path d={grownD} fill={hairC} />
        <path d={grownD} fill="none" stroke={INK} strokeWidth={ow * 2} />
        {highlight}
        {waves}
        {partLine}
      </g>
      <clipPath id={outId}>
        <path d={grownD} />
      </clipPath>
      <path d={hairlineOpen} fill="none" stroke={INK} strokeWidth={ow * 0.95} strokeLinejoin="round" clipPath={`url(#${outId})`} />
      {earR.front ? earR.node : null}
      {earL.front ? earL.node : null}
      {backPieces.filter((b) => b.d > 0.3).map((b) => b.node)}
    </g>
  );
};
