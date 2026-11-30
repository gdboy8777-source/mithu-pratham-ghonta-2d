import React, {useId} from 'react';
import {CharacterDef, Outfit} from './types';
import {Expr, EXPRESSIONS, MouthShape, VISEMES, Viseme} from './expressions';
import {ArmPose, HandPose, LegPose, Pose} from './pose';
import {Head} from './Head';
import {INK} from '../design/tokens';
import {Pt, shade, smoothClosed, clamp} from '../utils/geom';

type V3 = [number, number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export type CharacterProps = {
  def: CharacterDef;
  outfit?: string;
  x?: number;
  y?: number;
  scale?: number; // 1 = 4 local units per cm
  turn?: number; // body turn, degrees: 0 front, 90 facing screen-right (profile), 180 back, -90 facing left
  pose?: Pose;
  expr?: Expr | string;
  mouth?: MouthShape | Viseme;
  blink?: number;
  anchor?: 'feet' | 'hip';
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  lacesTied?: boolean;
  blisters?: boolean;
  shadow?: boolean;
  newSandals?: boolean;
};

export const charHeight = (def: CharacterDef) => def.heightCm * 4;

export const Character: React.FC<CharacterProps> = (props) => {
  const {def, x = 0, y = 0, scale = 1, turn = 0, pose = {}, blink = 0, anchor = 'feet', shadow = true} = props;
  const rawId = useId();
  const uid = 'c' + rawId.replace(/[^a-zA-Z0-9]/g, '');
  const outfit: Outfit = def.outfits[props.outfit ?? def.defaultOutfit];
  const expr: Expr = typeof props.expr === 'string' ? EXPRESSIONS[props.expr] ?? EXPRESSIONS.neutral : props.expr ?? EXPRESSIONS.neutral;
  const mouth: MouthShape = typeof props.mouth === 'string' ? VISEMES[props.mouth] : props.mouth ?? VISEMES.REST;

  const H = charHeight(def);
  const hh = H / def.heads;
  const child = def.heads < 6;
  const female = def.sex === 'f';
  const build = def.build;
  const ow = hh * 0.034;
  const rx = hh * (child ? 0.47 : 0.41);
  const ry = hh * 0.5;
  const legFrac = def.heads >= 6 ? 0.47 : def.heads >= 5 ? 0.43 : 0.38;
  const crotchY = -H * legFrac;
  const headCy = -H + ry;
  const chinY = headCy + ry;
  const slump = pose.shoulderSlump ?? 0;
  const shoulderY = chinY + hh * (child ? 0.17 : 0.2) + slump * hh * 0.05;
  const waistY = shoulderY + (crotchY - shoulderY) * (outfit.top === 'frock' ? 0.42 : 0.7);
  const sw = hh * (child ? 0.7 : female ? 0.74 : 0.86) * build;
  const hw = hh * (child ? 0.58 : female ? 0.8 : 0.66) * build;
  const depthT = sw * 0.56;

  const th = turn;
  const s = Math.sin(rad(th));
  const c = Math.cos(rad(th));
  const as = Math.abs(s);
  const faceSign = s >= -1e-6 ? 1 : -1;
  const proj = (p: V3): Pt => [p[0] * c + p[2] * s, p[1]];
  const depthOf = (p: V3) => -p[0] * s + p[2] * c;

  const tw = Math.hypot(sw * c, depthT * s);
  const ww = Math.hypot(hw * 0.86 * c, depthT * 0.92 * s);
  const hwW = Math.hypot(hw * c, hw * 0.72 * s);
  const cxT = faceSign * as * tw * 0.05;
  const leanDeg = (pose.lean ?? 0) * faceSign * as;

  // ---------------- limbs (3D FK) ----------------
  const upperLen = hh * (child ? 0.95 : 1.12);
  const foreLen = hh * (child ? 0.85 : 1.0);
  const armW = hh * (child ? 0.23 : 0.22) * build * (female ? 0.9 : 1);
  const hs = hh * (child ? 0.2 : 0.2);

  const arm = (side: 1 | -1, ap: ArmPose = {}) => {
    const out = rad(ap.out ?? 6);
    const fwd = rad(ap.fwd ?? 2);
    const el = rad(ap.elbow ?? 8);
    const cr = rad(ap.cross ?? 0);
    const sh: V3 = [side * sw * 0.9, shoulderY + hh * 0.12, 0];
    const u: V3 = norm([side * Math.sin(out), Math.cos(out) * Math.cos(fwd), Math.cos(out) * Math.sin(fwd)]);
    const b: V3 = [-side * Math.sin(cr), 0, Math.cos(cr)];
    let t = add(b, u, -dot(b, u));
    if (Math.hypot(...t) < 1e-3) t = [0, 0, 1];
    t = norm(t);
    const f = norm(add([u[0] * Math.cos(el), u[1] * Math.cos(el), u[2] * Math.cos(el)], t, Math.sin(el)));
    const elb = add(sh, u, upperLen);
    const wr = add(elb, f, foreLen);
    const handTip = add(wr, f, hs * 0.9);
    const dep = depthOf(sh) + depthOf(wr) * 0.6;
    const front = ap.front ? true : ap.back ? false : as < 0.3 ? depthOf(wr) > -sw * 0.3 : dep > 0;
    const thumbScreen = -side * c + s >= 0 ? 1 : -1;
    return {side, sh, elb, wr, handTip, f, front, hand: (ap.hand ?? 'relaxed') as HandPose, handRot: ap.handRot ?? 0, thumbScreen};
  };

  const thighLen = (-crotchY - hh * 0.12) * 0.5;
  const shinLen = thighLen;
  const legW = hh * (child ? 0.36 : 0.38) * build * (female ? 0.95 : 1);
  const leg = (side: 1 | -1, lp: LegPose = {}) => {
    const p = rad(lp.hip ?? 0);
    const k = rad(lp.knee ?? 0);
    const q = rad(lp.spread ?? 2);
    const hip: V3 = [side * hw * 0.5, crotchY - hh * 0.12, 0];
    const tdir: V3 = [side * Math.sin(q), Math.cos(q) * Math.cos(p), Math.cos(q) * Math.sin(p)];
    const sdir: V3 = [side * Math.sin(q) * 0.5, Math.cos(q) * Math.cos(p - k), Math.cos(q) * Math.sin(p - k)];
    const knee = add(hip, tdir, thighLen);
    const ankle = add(knee, sdir, shinLen);
    return {side, hip, knee, ankle, dep: depthOf(hip) + depthOf(ankle)};
  };

  const armR = arm(-1, pose.armR);
  const armL = arm(1, pose.armL);
  const legR = leg(-1, pose.legR);
  const legL = leg(1, pose.legL);
  const legs = [legR, legL].sort((a, b) => a.dep - b.dep);

  // ---------------- helpers ----------------
  const P = (v: V3) => proj(v);
  const strokePath = (pts: Pt[]) => 'M' + pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' L');

  const patternLines = (kind: Outfit['topPattern'], color: string | undefined, bx: number, by: number, bw: number, bh: number, step: number, key: string) => {
    if (!kind || kind === 'none' || !color) return null;
    const els: React.ReactNode[] = [];
    if (kind === 'check' || kind === 'stripe') {
      for (let xx = bx; xx < bx + bw; xx += step) els.push(<line key={`${key}v${xx}`} x1={xx} y1={by} x2={xx} y2={by + bh} stroke={color} strokeWidth={step * (kind === 'check' ? 0.28 : 0.18)} opacity={0.75} />);
      if (kind === 'check') for (let yy = by; yy < by + bh; yy += step) els.push(<line key={`${key}h${yy}`} x1={bx} y1={yy} x2={bx + bw} y2={yy} stroke={color} strokeWidth={step * 0.28} opacity={0.6} />);
    } else if (kind === 'dots') {
      let row = 0;
      for (let yy = by; yy < by + bh; yy += step, row++) for (let xx = bx + (row % 2) * step * 0.5; xx < bx + bw; xx += step) els.push(<circle key={`${key}d${xx}_${yy}`} cx={xx} cy={yy} r={step * 0.13} fill={color} />);
    }
    return <g>{els}</g>;
  };

  // ---------------- feet ----------------
  const footLen = hh * (child ? 0.5 : 0.56);
  const footH = hh * 0.15;
  const footWid = hh * (child ? 0.3 : 0.32);
  const drawFoot = (ankle: V3, key: string) => {
    const a = P(ankle);
    const f = faceSign;
    const fw = footWid * (1 - as) + footLen * as;
    const fx = a[0] + f * as * footLen * 0.3;
    const bot = a[1] + footH;
    const top = a[1] - footH * 0.25;
    const xh = fx - f * fw * 0.5;
    const xt = fx + f * fw * 0.5;
    const pts: Pt[] = [
      [xh, bot], [xt - f * fw * 0.1, bot], [xt, bot - footH * 0.45], [fx + f * fw * 0.18, top + footH * 0.25], [fx - f * fw * 0.22, top], [xh - f * fw * 0.02, bot - footH * 0.5],
    ];
    const d = smoothClosed(pts, 0.8);
    const fwType = outfit.footwear;
    const fc = props.newSandals && def.id === 'rehana' ? '#9a5b34' : outfit.footwearColor;
    if (fwType === 'shoes') {
      const tied = props.lacesTied;
      return (
        <g key={key}>
          <path d={d} fill={fc} stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
          <path d={`M${xh + f * fw * 0.05},${bot - footH * 0.18} L${xt - f * fw * 0.08},${bot - footH * 0.18}`} stroke={shade(fc, 0.35)} strokeWidth={ow * 0.8} />
          <path d={`M${fx - f * fw * 0.1},${top + footH * 0.25} Q${fx + f * fw * 0.08},${top + footH * 0.05} ${fx + f * fw * 0.22},${top + footH * 0.35}`} stroke={shade(fc, 0.45)} strokeWidth={ow * 0.7} fill="none" />
          {tied ? (
            <g stroke="#e8e2d6" strokeWidth={ow * 0.6} strokeLinecap="round" fill="none">
              <path d={`M${fx - fw * 0.08},${top + footH * 0.18} l${fw * 0.16},${footH * 0.14} M${fx + fw * 0.08},${top + footH * 0.18} l${-fw * 0.16},${footH * 0.14}`} />
              <path d={`M${fx},${top + footH * 0.12} q${-fw * 0.12},${-footH * 0.3} ${-fw * 0.02},${-footH * 0.05} q${fw * 0.14},${-footH * 0.3} ${fw * 0.02},${footH * 0.05}`} />
            </g>
          ) : (
            <g stroke="#d9d2c4" strokeWidth={ow * 0.6} strokeLinecap="round" fill="none">
              <path d={`M${fx},${top + footH * 0.2} q${f * fw * 0.15},${footH * 0.6} ${f * fw * 0.05},${footH * 1.0}`} />
              <path d={`M${fx - f * fw * 0.04},${top + footH * 0.22} q${-f * fw * 0.12},${footH * 0.5} ${-f * fw * 0.02},${footH * 0.85}`} />
            </g>
          )}
        </g>
      );
    }
    const skin = def.skin;
    return (
      <g key={key}>
        {fwType !== 'barefoot' ? <path d={`M${xh - f * fw * 0.04},${bot + footH * 0.08} L${xt + f * fw * 0.05},${bot + footH * 0.08}`} stroke={fc} strokeWidth={footH * 0.38} strokeLinecap="round" /> : null}
        <path d={d} fill={skin} stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
        {fwType === 'sandals' ? <path d={`M${fx - f * fw * 0.2},${top + footH * 0.35} Q${fx + f * fw * 0.1},${top + footH * 0.1} ${fx + f * fw * 0.32},${bot - footH * 0.25}`} stroke={fc} strokeWidth={footH * 0.35} fill="none" strokeLinecap="round" /> : null}
        {fwType === 'rubberSandals' ? <path d={`M${fx - f * fw * 0.15},${bot - footH * 0.2} L${fx + f * fw * 0.22},${top + footH * 0.45} L${fx + f * fw * 0.35},${bot - footH * 0.25}`} stroke={fc} strokeWidth={footH * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </g>
    );
  };

  // ---------------- legs ----------------
  const bottomKind = outfit.bottom;
  const trousers = bottomKind === 'trousers';
  const drawLeg = (l: ReturnType<typeof leg>, key: string) => {
    const pts = [P(l.hip), P(l.knee), P(l.ankle)];
    const wT = trousers ? legW * 1.32 : legW;
    const wS = trousers ? legW * 1.18 : legW * 0.8;
    const fill = trousers ? outfit.bottomColor : def.skin;
    return (
      <g key={key}>
        <path d={strokePath([pts[0], pts[1]])} stroke={INK} strokeWidth={wT + ow * 2} strokeLinecap="round" fill="none" />
        <path d={strokePath([pts[1], pts[2]])} stroke={INK} strokeWidth={wS + ow * 2} strokeLinecap="round" fill="none" />
        <path d={strokePath([pts[0], pts[1]])} stroke={fill} strokeWidth={wT} strokeLinecap="round" fill="none" />
        <path d={strokePath([pts[1], pts[2]])} stroke={fill} strokeWidth={wS} strokeLinecap="round" fill="none" />
        {trousers ? (
          <>
            <path d={strokePath([pts[1], pts[2]])} stroke={shade(fill, -0.25)} strokeWidth={wS * 0.18} strokeLinecap="round" fill="none" opacity={0.5} transform={`translate(${wS * 0.3 * (l.side * c >= 0 ? 1 : -1)} 0)`} />
            <path d={`M${pts[2][0] - wS * 0.5},${pts[2][1] - hh * 0.02} L${pts[2][0] + wS * 0.5},${pts[2][1] - hh * 0.02}`} stroke={INK} strokeWidth={ow * 0.8} />
          </>
        ) : null}
      </g>
    );
  };

  // pelvis / trouser top
  const pelvis = trousers ? (
    <path
      d={`M${cxT - ww},${waistY} L${cxT + ww},${waistY} L${hwW * 1.02},${crotchY - hh * 0.05} Q${0},${crotchY + hh * 0.1} ${-hwW * 1.02},${crotchY - hh * 0.05}Z`}
      fill={outfit.bottomColor}
      stroke={INK}
      strokeWidth={ow}
      strokeLinejoin="round"
    />
  ) : null;

  // skirt (lungi / sari / frock)
  let skirt: React.ReactNode = null;
  if (!trousers) {
    const kneeR = P(legR.knee);
    const kneeL = P(legL.knee);
    const ankR = P(legR.ankle);
    const ankL = P(legL.ankle);
    const hemFrac = bottomKind === 'frock' ? 0.08 : bottomKind === 'lungi' ? 0.86 : 0.97;
    const hemR: Pt = [kneeR[0] + (ankR[0] - kneeR[0]) * hemFrac, kneeR[1] + (ankR[1] - kneeR[1]) * hemFrac];
    const hemL: Pt = [kneeL[0] + (ankL[0] - kneeL[0]) * hemFrac, kneeL[1] + (ankL[1] - kneeL[1]) * hemFrac];
    const left = hemR[0] < hemL[0] ? hemR : hemL;
    const right = hemR[0] < hemL[0] ? hemL : hemR;
    const kneeMin = Math.min(kneeR[0], kneeL[0]);
    const kneeMax = Math.max(kneeR[0], kneeL[0]);
    const kneeY = (kneeR[1] + kneeL[1]) / 2;
    const frock = bottomKind === 'frock';
    const topY = frock ? waistY : waistY - hh * 0.02;
    const topW = frock ? ww * 0.95 : ww;
    const hipW = Math.max(hwW, ww) * 1.04;
    const flare = frock ? legW * 1.3 : bottomKind === 'sari' ? legW * 0.55 : legW * 0.6;
    const lx = Math.min(left[0] - flare, cxT - hipW * (frock ? 1.25 : 0.98));
    const rxx = Math.max(right[0] + flare, cxT + hipW * (frock ? 1.25 : 0.98));
    const klx = Math.min(kneeMin - legW * 0.7, cxT - hipW);
    const krx = Math.max(kneeMax + legW * 0.7, cxT + hipW);
    const hipY = crotchY - hh * 0.05;
    const hemY = Math.max(left[1], right[1]);
    const d = frock
      ? `M${cxT - topW},${topY} Q${cxT - hipW * 1.05},${(topY + hemY) / 2} ${lx},${hemY} Q${(lx + rxx) / 2},${hemY + hh * 0.1} ${rxx},${hemY} Q${cxT + hipW * 1.05},${(topY + hemY) / 2} ${cxT + topW},${topY}Z`
      : `M${cxT - topW},${topY} Q${cxT - hipW},${(topY + hipY) / 2} ${cxT - hipW},${hipY} L${klx},${kneeY} L${lx},${hemY} Q${(lx + rxx) / 2},${hemY + hh * 0.05} ${rxx},${hemY} L${krx},${kneeY} L${cxT + hipW},${hipY} Q${cxT + hipW},${(topY + hipY) / 2} ${cxT + topW},${topY}Z`;
    const id = `${uid}sk`;
    const by = topY - 10;
    const bh = Math.max(left[1], right[1]) - by + hh * 0.3;
    const border = outfit.sariBorder;
    skirt = (
      <g>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
        <path d={d} fill={outfit.bottomColor} />
        <g clipPath={`url(#${id})`}>
          {patternLines(outfit.bottomPattern ?? outfit.topPattern, outfit.bottomPatternColor ?? outfit.topPatternColor, lx - 20, by, rxx - lx + 40, bh, hh * (bottomKind === 'lungi' ? 0.16 : 0.12), 'sk')}
          <path d={d} fill="none" stroke={shade(outfit.bottomColor, -0.25)} strokeWidth={hh * 0.12} opacity={0.35} transform={`translate(${hh * 0.06} 0)`} />
          {border ? <path d={`M${lx - 10},${Math.max(left[1], right[1]) + hh * 0.02} L${rxx + 10},${Math.max(left[1], right[1]) + hh * 0.02}`} stroke={border} strokeWidth={hh * 0.16} /> : null}
          {border ? <path d={`M${lx - 10},${Math.max(left[1], right[1]) - hh * 0.07} L${rxx + 10},${Math.max(left[1], right[1]) - hh * 0.07}`} stroke={shade(border, 0.4)} strokeWidth={hh * 0.025} /> : null}
          {bottomKind === 'sari' && c > 0.2
            ? [-0.12, 0, 0.12].map((o) => (
                <path key={o} d={`M${cxT + hwW * 0.15 * s + o * hh},${topY + hh * 0.1} L${cxT + hwW * 0.15 * s + o * hh * 1.8},${Math.max(left[1], right[1])}`} stroke={shade(outfit.bottomColor, -0.25)} strokeWidth={ow * 0.7} opacity={0.8} />
              ))
            : null}
          {bottomKind === 'lungi' && c > 0.2 ? <path d={`M${cxT + ww * 0.3 * s - hh * 0.05},${topY + hh * 0.08} L${cxT + ww * 0.3 * s + hh * 0.08},${topY + hh * 0.9}`} stroke={shade(outfit.bottomColor, -0.3)} strokeWidth={ow * 0.8} /> : null}
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
      </g>
    );
  }

  // ---------------- torso / top ----------------
  const neckW = rx * (child ? 0.46 : 0.55) * (female ? 0.85 : 1);
  const topY = shoulderY - hh * 0.04;
  const armpitY = shoulderY + hh * 0.38;
  const topKind = outfit.top;
  const untuckedBottom: Record<string, number> = {shirt: hh * 0.18, fotua: hh * 0.5, tshirt: hh * 0.15, blouseSari: -hh * 0.2, frock: 0};
  const tucked = topKind === 'shirt' && !!outfit.belt;
  const bottomY = topKind === 'frock' ? waistY + hh * 0.05 : tucked ? waistY + hh * 0.08 : topKind === 'blouseSari' ? waistY + hh * 0.05 : crotchY + (untuckedBottom[topKind] ?? 0);
  const bw = topKind === 'fotua' || (!tucked && topKind === 'shirt') ? Math.max(ww, hwW) * 1.06 : tucked ? ww * 1.0 : Math.max(ww, hwW) * 1.0;
  const torsoD = [
    `M${cxT - neckW * 0.6},${topY}`,
    `L${cxT - tw * 0.8},${topY + hh * 0.04}`,
    `Q${cxT - tw * 1.04},${topY + hh * 0.06} ${cxT - tw},${shoulderY + hh * 0.2}`,
    `L${cxT - tw * 0.93},${armpitY}`,
    `Q${cxT - ww * 0.98},${(armpitY + waistY) / 2} ${cxT - ww},${waistY}`,
    `L${cxT - bw},${bottomY}`,
    `Q${cxT},${bottomY + hh * 0.04} ${cxT + bw},${bottomY}`,
    `L${cxT + ww},${waistY}`,
    `Q${cxT + ww * 0.98},${(armpitY + waistY) / 2} ${cxT + tw * 0.93},${armpitY}`,
    `L${cxT + tw},${shoulderY + hh * 0.2}`,
    `Q${cxT + tw * 1.04},${topY + hh * 0.06} ${cxT + tw * 0.8},${topY + hh * 0.04}`,
    `L${cxT + neckW * 0.6},${topY}Z`,
  ].join(' ');
  const torsoId = `${uid}t`;
  const topColor = outfit.topColor;
  const frontVis = c; // >0 when chest faces camera
  const chestX = (X: number, zf = 1) => X * c + depthT * zf * s + cxT * 0.3;
  const chestVis = (X: number, zf = 1) => -X * s + depthT * zf * c;

  const pocketX = sw * 0.42;
  const pocketVis = chestVis(pocketX);
  const pocketW = sw * 0.36 * clamp(pocketVis / depthT, 0.2, 1);
  const pocketCx = chestX(pocketX * 0.85);
  const pocketY = shoulderY + hh * 0.42;
  const pocketH = hh * 0.3;
  const stainDir = -Math.sign(pocketCx - cxT) || -1;

  const torsoDetails: React.ReactNode[] = [];
  // patterns
  torsoDetails.push(<g key="pat">{patternLines(outfit.topPattern, outfit.topPatternColor, cxT - tw - 20, topY - 10, tw * 2 + 40, bottomY - topY + 30, hh * (topKind === 'shirt' ? 0.13 : 0.12), 'tp')}</g>);
  // side shading
  torsoDetails.push(<path key="shd" d={torsoD} fill="none" stroke={shade(topColor, -0.22)} strokeWidth={tw * 0.35} opacity={0.35} transform={`translate(${tw * 0.2} 0)`} />);
  if (topKind === 'shirt' || topKind === 'fotua') {
    if (frontVis > 0.05) {
      const px = chestX(0);
      const plY0 = topY + hh * 0.18;
      torsoDetails.push(<path key="plk" d={`M${px},${plY0} L${px},${bottomY}`} stroke={shade(topColor, -0.28)} strokeWidth={ow * 0.8} />);
      const nb = topKind === 'fotua' ? 3 : 5;
      for (let i = 0; i < nb; i++) {
        const by = plY0 + hh * 0.08 + i * ((topKind === 'fotua' ? hh * 0.45 : bottomY - plY0 - hh * 0.15) / nb);
        torsoDetails.push(<circle key={`bt${i}`} cx={px + ow * 0.9} cy={by} r={ow * 0.55} fill={shade(topColor, -0.35)} />);
      }
    }
    if (outfit.pocket && pocketVis > depthT * 0.2) {
      torsoDetails.push(
        <g key="pocket">
          {outfit.pen ? (
            <g>
              <rect x={pocketCx - pocketW * 0.15} y={pocketY - hh * 0.16} width={pocketW * 0.16} height={hh * 0.28} rx={pocketW * 0.05} fill="#2f5fb3" stroke={INK} strokeWidth={ow * 0.6} />
              <rect x={pocketCx - pocketW * 0.15} y={pocketY - hh * 0.17} width={pocketW * 0.16} height={hh * 0.06} rx={pocketW * 0.04} fill="#e6e6ea" stroke={INK} strokeWidth={ow * 0.5} />
            </g>
          ) : null}
          <path d={`M${pocketCx - pocketW / 2},${pocketY} L${pocketCx + pocketW / 2},${pocketY} L${pocketCx + pocketW / 2},${pocketY + pocketH * 0.85} L${pocketCx},${pocketY + pocketH} L${pocketCx - pocketW / 2},${pocketY + pocketH * 0.85}Z`} fill={shade(topColor, -0.05)} stroke={shade(topColor, -0.38)} strokeWidth={ow * 0.7} />
          {outfit.teaStain ? (
            <path
              d={smoothClosed([
                [pocketCx + stainDir * pocketW * 0.85, pocketY + pocketH * 0.15],
                [pocketCx + stainDir * pocketW * 1.15, pocketY + pocketH * 0.3],
                [pocketCx + stainDir * pocketW * 1.05, pocketY + pocketH * 0.62],
                [pocketCx + stainDir * pocketW * 0.78, pocketY + pocketH * 0.55],
                [pocketCx + stainDir * pocketW * 0.7, pocketY + pocketH * 0.32],
              ])}
              fill="#d9b44a"
              opacity={0.7}
            />
          ) : null}
        </g>,
      );
    }
  }
  if (topKind === 'blouseSari') {
    // anchal band diagonally across the chest, border stripes along edges
    const tuckedAnchal = outfit.anchal === 'tucked';
    if (frontVis > -0.1) {
      const a: Pt = [chestX(sw * 0.95), topY - hh * 0.02];
      const b: Pt = [chestX(-hw * 1.05), tuckedAnchal ? waistY + hh * 0.05 : waistY + hh * 0.35];
      const bandW = hh * 0.55;
      const d = `M${a[0] - bandW * 0.9},${a[1]} L${a[0] + bandW * 0.4},${a[1]} L${b[0] + bandW * 0.25},${b[1] + bandW * 0.5} L${b[0] - bandW * 0.6},${b[1] - bandW * 0.2}Z`;
      torsoDetails.push(
        <g key="anchal">
          <path d={d} fill={shade(topColor, 0.06)} />
          <path d={`M${a[0] - bandW * 0.9},${a[1]} L${b[0] - bandW * 0.6},${b[1] - bandW * 0.2}`} stroke={outfit.sariBorder} strokeWidth={hh * 0.12} />
          <path d={`M${a[0] - bandW * 0.9},${a[1]} L${b[0] - bandW * 0.6},${b[1] - bandW * 0.2}`} stroke={INK} strokeWidth={ow * 0.6} transform={`translate(${-hh * 0.06} ${-hh * 0.02})`} opacity={0.6} />
          <path d={`M${a[0] + bandW * 0.15},${a[1] + bandW * 0.3} L${b[0]},${b[1] + bandW * 0.1}`} stroke={shade(topColor, -0.2)} strokeWidth={ow * 0.7} opacity={0.7} />
        </g>,
      );
    }
    if (tuckedAnchal) {
      torsoDetails.push(<path key="tuck" d={`M${cxT - ww - 10},${waistY - hh * 0.02} L${cxT + ww + 10},${waistY + hh * 0.06}`} stroke={outfit.sariBorder} strokeWidth={hh * 0.13} />);
    }
    if (frontVis < 0) {
      const a: Pt = [chestX(sw * 0.6, -1), topY];
      torsoDetails.push(<path key="backpanel" d={`M${a[0] - hh * 0.3},${a[1]} L${a[0] + hh * 0.3},${a[1]} L${a[0] + hh * 0.35},${waistY + hh * 0.5} L${a[0] - hh * 0.25},${waistY + hh * 0.5}Z`} fill={shade(topColor, 0.05)} stroke={outfit.sariBorder} strokeWidth={hh * 0.06} />);
    }
  }
  if (topKind === 'frock') {
    torsoDetails.push(<path key="yoke" d={`M${cxT - ww - 10},${waistY} L${cxT + ww + 10},${waistY}`} stroke={shade(topColor, -0.3)} strokeWidth={hh * 0.06} />);
  }
  if (tucked) {
    torsoDetails.push(
      <g key="belt">
        <path d={`M${cxT - ww - 5},${waistY + hh * 0.03} L${cxT + ww + 5},${waistY + hh * 0.03}`} stroke={outfit.belt} strokeWidth={hh * 0.09} />
        {frontVis > 0.1 ? <rect x={chestX(0) - hh * 0.06} y={waistY - hh * 0.015} width={hh * 0.12} height={hh * 0.09} fill="#b7a46a" stroke={INK} strokeWidth={ow * 0.5} /> : null}
      </g>,
    );
  }

  // collar / neckline (drawn over torso, under head)
  let collar: React.ReactNode = null;
  if (topKind === 'shirt') {
    const cf = chestX(0, 0.55);
    const nl: Pt = [chestX(-neckW * 0.62, 0.2), topY - hh * 0.02];
    const nr: Pt = [chestX(neckW * 0.62, 0.2), topY - hh * 0.02];
    const tipY = topY + hh * 0.2;
    if (frontVis > -0.2) {
      const wing = (n: Pt, sideS: number, key: string) => (
        <path key={key} d={`M${n[0]},${n[1] - hh * 0.05} L${n[0] + sideS * hh * 0.18 * Math.max(0.3, Math.abs(c))},${tipY} L${cf},${topY + hh * 0.12}Z`} fill={shade(topColor, 0.08)} stroke={INK} strokeWidth={ow * 0.8} strokeLinejoin="round" />
      );
      collar = (
        <g>
          {chestVis(-neckW) > -depthT * 0.6 ? wing(nl, -1, 'cl') : null}
          {chestVis(neckW) > -depthT * 0.6 ? wing(nr, 1, 'cr') : null}
        </g>
      );
    } else {
      collar = <path d={`M${cxT - neckW * 0.8},${topY - hh * 0.06} L${cxT + neckW * 0.8},${topY - hh * 0.06} L${cxT + neckW * 0.75},${topY + hh * 0.05} L${cxT - neckW * 0.75},${topY + hh * 0.05}Z`} fill={shade(topColor, 0.06)} stroke={INK} strokeWidth={ow * 0.8} />;
    }
  } else if (topKind === 'tshirt' || topKind === 'fotua' || topKind === 'frock') {
    if (frontVis > -0.2) {
      const cf = chestX(0, 0.5);
      collar = <path d={`M${cxT - neckW * 0.75},${topY} Q${cf},${topY + hh * (topKind === 'fotua' ? 0.18 : 0.13)} ${cxT + neckW * 0.75},${topY}`} fill="none" stroke={shade(topColor, -0.35)} strokeWidth={ow * 1.1} />;
    }
  }

  // gamchha over left shoulder
  let gamchha: React.ReactNode = null;
  if (outfit.gamchha) {
    const gx = (zf: number) => chestX(sw * 0.5, zf);
    const visFront = chestVis(sw * 0.5);
    const g = outfit.gamchha;
    const gy0 = topY - hh * 0.04;
    const gy1 = shoulderY + hh * 1.05;
    const gw = hh * 0.3 * clamp(Math.abs(visFront) / depthT + 0.3, 0.35, 1);
    const xg = visFront > -depthT * 0.3 ? gx(0.9) : gx(-0.9);
    gamchha = (
      <g>
        <path d={`M${xg - gw * 0.6},${gy0} L${xg + gw * 0.6},${gy0} L${xg + gw * 0.5},${gy1} L${xg - gw * 0.5},${gy1}Z`} fill={g} stroke={INK} strokeWidth={ow * 0.8} strokeLinejoin="round" />
        {[0.2, 0.45, 0.7, 0.92].map((k) => (
          <path key={k} d={`M${xg - gw * 0.55},${gy0 + (gy1 - gy0) * k} L${xg + gw * 0.55},${gy0 + (gy1 - gy0) * k}`} stroke={shade(g, -0.35)} strokeWidth={ow * 0.9} opacity={0.8} />
        ))}
        <path d={`M${xg},${gy0} L${xg},${gy1}`} stroke={shade(g, 0.3)} strokeWidth={ow * 0.8} opacity={0.7} />
        <path d={`M${xg - gw * 0.5},${gy1} l0,${hh * 0.06} M${xg - gw * 0.15},${gy1} l0,${hh * 0.06} M${xg + gw * 0.2},${gy1} l0,${hh * 0.06} M${xg + gw * 0.45},${gy1} l0,${hh * 0.06}`} stroke={g} strokeWidth={ow * 0.7} />
      </g>
    );
  }

  // backpack
  let bagBack: React.ReactNode = null;
  let bagStraps: React.ReactNode = null;
  let bagFront = false;
  if (outfit.bag) {
    const bz = -depthT * 1.35;
    const bx = bz * s + cxT;
    const bdepth = bz * c;
    bagFront = bdepth > 0;
    const bwid = sw * 1.25 * Math.abs(c) + hh * 0.5 * as;
    const by0 = shoulderY + hh * 0.08;
    const bh = hh * (child ? 1.5 : 1.3);
    const col = outfit.bag;
    bagBack = (
      <g>
        <rect x={bx - bwid / 2} y={by0} width={bwid} height={bh} rx={hh * 0.22} fill={col} stroke={INK} strokeWidth={ow} />
        <rect x={bx - bwid * 0.36} y={by0 + bh * 0.48} width={bwid * 0.72} height={bh * 0.4} rx={hh * 0.12} fill={shade(col, -0.12)} stroke={INK} strokeWidth={ow * 0.8} />
        <path d={`M${bx - bwid * 0.3},${by0 + bh * 0.56} L${bx + bwid * 0.3},${by0 + bh * 0.56}`} stroke={shade(col, 0.35)} strokeWidth={ow * 0.7} strokeDasharray={`${ow * 1.5} ${ow}`} />
      </g>
    );
    if (frontVis > 0.15) {
      bagStraps = (
        <g stroke={shade(col, -0.25)} strokeWidth={hh * 0.1} strokeLinecap="round" fill="none">
          {[-1, 1].map((side) => (
            <path key={side} d={`M${chestX(side * sw * 0.55, 0.6)},${topY + hh * 0.02} L${chestX(side * sw * 0.72, 0.8)},${armpitY + hh * 0.05}`} />
          ))}
        </g>
      );
    } else if (as > 0.5 && frontVis > -0.6) {
      bagStraps = <path d={`M${cxT - faceSign * tw * 0.1},${topY} Q${cxT + faceSign * tw * 0.55},${shoulderY + hh * 0.3} ${cxT + faceSign * tw * 0.25},${armpitY + hh * 0.15}`} stroke={shade(col, -0.25)} strokeWidth={hh * 0.1} fill="none" strokeLinecap="round" />;
    }
  }

  // ---------------- arms ----------------
  const sleeve = outfit.sleeve;
  const sleeveColor = topKind === 'blouseSari' ? outfit.blouseColor ?? topColor : topColor;
  const drawHand = (a: ReturnType<typeof arm>, key: string) => {
    const w = P(a.wr);
    const fdir: [number, number] = [a.f[0] * c + a.f[2] * s, a.f[1]];
    const L = Math.hypot(fdir[0], fdir[1]);
    const dx = L > 0.15 ? fdir[0] / L : 0;
    const dy = L > 0.15 ? fdir[1] / L : 1;
    const ang = (Math.atan2(-dx, dy) * 180) / Math.PI + a.handRot;
    const ts = a.thumbScreen * (dy >= 0 ? 1 : -1);
    const skin = def.skin;
    const k = hs;
    const palm = smoothClosed([[-0.42 * k, -0.05 * k], [0.42 * k, -0.05 * k], [0.52 * k, 0.55 * k], [0.4 * k, 1.05 * k], [0.05 * k, 1.22 * k], [-0.32 * k, 1.12 * k], [-0.5 * k, 0.6 * k]]);
    const fist = smoothClosed([[-0.45 * k, 0], [0.45 * k, 0], [0.58 * k, 0.45 * k], [0.45 * k, 0.88 * k], [0, 0.98 * k], [-0.45 * k, 0.88 * k], [-0.58 * k, 0.45 * k]]);
    const fingers: [Pt, Pt][] = [];
    let base = palm;
    const h = a.hand;
    if (h === 'open' || h === 'wave') {
      base = smoothClosed([[-0.42 * k, -0.05 * k], [0.42 * k, -0.05 * k], [0.48 * k, 0.65 * k], [0, 0.78 * k], [-0.48 * k, 0.65 * k]]);
      [-0.33, -0.11, 0.11, 0.32].forEach((fx, i) => fingers.push([[fx * k, 0.6 * k], [fx * k * 1.5, (1.32 - Math.abs(i - 1.5) * 0.08) * k]]));
      fingers.push([[ts * 0.38 * k, 0.25 * k], [ts * 0.85 * k, 0.6 * k]]);
    } else if (h === 'fist' || h === 'hold' || h === 'pinch') {
      base = fist;
      fingers.push([[ts * 0.35 * k, 0.25 * k], [ts * 0.15 * k, 0.65 * k]]);
    } else if (h === 'point') {
      base = fist;
      fingers.push([[ts * 0.15 * k, 0.75 * k], [ts * 0.15 * k, 1.55 * k]]);
      fingers.push([[ts * 0.35 * k, 0.25 * k], [ts * 0.2 * k, 0.6 * k]]);
    } else {
      fingers.push([[ts * 0.4 * k, 0.25 * k], [ts * 0.6 * k, 0.72 * k]]);
    }
    const fw = k * 0.25;
    const blisters = a.side === -1 && (props.blisters ?? def.blistersRightHand);
    return (
      <g key={key} transform={`translate(${w[0]} ${w[1]}) rotate(${ang})`}>
        {fingers.map((f, i) => (
          <path key={`fo${i}`} d={`M${f[0][0]},${f[0][1]} L${f[1][0]},${f[1][1]}`} stroke={INK} strokeWidth={fw + ow * 2} strokeLinecap="round" />
        ))}
        <path d={base} fill={skin} stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
        {fingers.map((f, i) => (
          <path key={`fi${i}`} d={`M${f[0][0]},${f[0][1]} L${f[1][0]},${f[1][1]}`} stroke={skin} strokeWidth={fw} strokeLinecap="round" />
        ))}
        {h === 'fist' || h === 'hold' || h === 'pinch' || h === 'point' ? (
          <path d={`M${-0.3 * k},${0.72 * k} Q0,${0.82 * k} ${0.3 * k},${0.72 * k}`} fill="none" stroke={shade(skin, -0.3)} strokeWidth={ow * 0.6} strokeLinecap="round" />
        ) : null}
        {h === 'relaxed' ? <path d={`M${-0.18 * k},${0.75 * k} L${-0.18 * k},${1.05 * k} M${0.1 * k},${0.8 * k} L${0.1 * k},${1.12 * k}`} stroke={shade(skin, -0.3)} strokeWidth={ow * 0.55} strokeLinecap="round" /> : null}
        {blisters ? (
          <g>
            <circle cx={-0.12 * k} cy={(h === 'open' ? 1.15 : 0.85) * k} r={0.1 * k} fill="#efb0a8" stroke="#b9675e" strokeWidth={ow * 0.45} />
            <circle cx={0.12 * k} cy={(h === 'open' ? 1.2 : 0.88) * k} r={0.09 * k} fill="#efb0a8" stroke="#b9675e" strokeWidth={ow * 0.45} />
          </g>
        ) : null}
      </g>
    );
  };

  const drawArm = (a: ReturnType<typeof arm>, key: string) => {
    const sh = P(a.sh);
    const el = P(a.elb);
    const wr = P(a.wr);
    const full = sleeve === 'full';
    const half = sleeve === 'half' || sleeve === 'rolled';
    const short = sleeve === 'short';
    const sleeveEndT = full ? 1 : sleeve === 'rolled' ? 1.08 : half ? 0.72 : 0.42;
    let sleevePts: Pt[];
    if (sleeveEndT <= 1) {
      sleevePts = [sh, [sh[0] + (el[0] - sh[0]) * sleeveEndT, sh[1] + (el[1] - sh[1]) * sleeveEndT]];
    } else {
      const t2 = sleeveEndT - 1;
      sleevePts = [sh, el, [el[0] + (wr[0] - el[0]) * t2, el[1] + (wr[1] - el[1]) * t2]];
    }
    if (full) sleevePts = [sh, el, wr];
    const sW = full ? armW * 1.3 : short ? armW * 1.35 : armW * 1.5;
    const end = sleevePts[sleevePts.length - 1];
    const prev = sleevePts[sleevePts.length - 2];
    const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    return (
      <g key={key}>
        <path d={strokePath([sh, el, wr])} stroke={INK} strokeWidth={armW + ow * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={strokePath(sleevePts)} stroke={INK} strokeWidth={sW + ow * 2} strokeLinecap={full ? 'round' : 'butt'} strokeLinejoin="round" fill="none" />
        <path d={strokePath([sh, el, wr])} stroke={def.skin} strokeWidth={armW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={strokePath(sleevePts)} stroke={sleeveColor} strokeWidth={sW} strokeLinecap={full ? 'round' : 'butt'} strokeLinejoin="round" fill="none" />
        <circle cx={sh[0]} cy={sh[1]} r={sW / 2} fill={sleeveColor} />
        {outfit.topPattern === 'check' || outfit.topPattern === 'stripe' ? (
          <path d={strokePath(sleevePts)} stroke={outfit.topPatternColor} strokeWidth={sW * 0.12} strokeDasharray={`${hh * 0.03} ${hh * 0.09}`} fill="none" opacity={0.6} />
        ) : null}
        <path d={`M${end[0] - (nx * sW) / 2},${end[1] - (ny * sW) / 2} L${end[0] + (nx * sW) / 2},${end[1] + (ny * sW) / 2}`} stroke={INK} strokeWidth={ow} strokeLinecap="round" />
        {sleeve === 'rolled' ? <path d={`M${end[0] - (nx * sW) / 2},${end[1] - (ny * sW) / 2} L${end[0] + (nx * sW) / 2},${end[1] + (ny * sW) / 2}`} stroke={shade(sleeveColor, -0.2)} strokeWidth={hh * 0.06} transform={`translate(${-Math.cos(ang) * hh * 0.04} ${-Math.sin(ang) * hh * 0.04})`} /> : null}
        {drawHand(a, `${key}h`)}
      </g>
    );
  };

  const holdNode = (a: ReturnType<typeof arm>, node: React.ReactNode, key: string) => {
    if (!node) return null;
    const t = P(add(a.wr, a.f, hs * 0.55));
    return (
      <g key={key} transform={`translate(${t[0]} ${t[1]})`}>
        {node}
      </g>
    );
  };

  // ---------------- head ----------------
  const headTurn = th + (pose.headTurn ?? 0);
  const neckCx = -faceSign * as * rx * 0.18 + cxT * 0.5;
  const nod = (pose.headNod ?? 0) * ry;
  const headCx = 0 + faceSign * as * nod * 0.6;
  const head = (
    <g transform={`rotate(${pose.headTilt ?? 0} ${neckCx} ${chinY}) translate(0 ${nod * 0.6})`}>
      <Head def={def} cx={headCx} cy={headCy} rx={rx} ry={ry} turn={headTurn} expr={expr} mouth={mouth} blink={blink} ow={ow} uid={uid} jawChild={child} />
    </g>
  );
  const neck = (
    <g>
      <rect x={neckCx - neckW / 2} y={chinY - ry * 0.35} width={neckW} height={topY - chinY + ry * 0.35 + hh * 0.1} fill={def.skin} />
      <path d={`M${neckCx - neckW / 2},${chinY - ry * 0.3} L${neckCx - neckW / 2},${topY + hh * 0.04} M${neckCx + neckW / 2},${chinY - ry * 0.3} L${neckCx + neckW / 2},${topY + hh * 0.04}`} stroke={INK} strokeWidth={ow} />
      <rect x={neckCx - neckW / 2} y={chinY - ry * 0.05} width={neckW} height={hh * 0.1} fill={shade(def.skin, -0.2)} opacity={0.6} />
    </g>
  );

  // ---------------- assemble ----------------
  const arms = [armR, armL];
  const backArms = arms.filter((a) => !a.front);
  const frontArms = arms.filter((a) => a.front);
  const hipAnchorY = anchor === 'hip' ? -crotchY : 0;
  const bob = pose.bob ?? 0;
  const groundShadow = shadow && anchor === 'feet';
  const footY = Math.max(P(legR.ankle)[1], P(legL.ankle)[1]) + footH;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(0 ${hipAnchorY + bob})`}>
      {groundShadow ? <ellipse cx={0} cy={footY + footH * 0.1 - bob} rx={sw * 1.25} ry={hh * 0.12} fill="rgba(30,15,10,0.22)" /> : null}
      <g transform={`rotate(${leanDeg} 0 ${crotchY})`}>
        {backArms.map((a, i) => (
          <g key={`ba${i}`}>
            {drawArm(a, `bam${i}`)}
            {holdNode(a, a.side === -1 ? props.holdR : props.holdL, `bh${i}`)}
          </g>
        ))}
        {!bagFront ? bagBack : null}
      </g>
      {legs.map((l, i) => (
        <g key={`lg${i}`}>
          {drawLeg(l, `leg${i}`)}
          {drawFoot(l.ankle, `ft${i}`)}
        </g>
      ))}
      {pelvis}
      {skirt}
      <g transform={`rotate(${leanDeg} 0 ${crotchY})`}>
        {neck}
        <clipPath id={torsoId}>
          <path d={torsoD} />
        </clipPath>
        <path d={torsoD} fill={topColor} />
        <g clipPath={`url(#${torsoId})`}>{torsoDetails}</g>
        <path d={torsoD} fill="none" stroke={INK} strokeWidth={ow} strokeLinejoin="round" />
        {gamchha}
        {collar}
        {bagStraps}
        {bagFront ? bagBack : null}
        {head}
        {frontArms.map((a, i) => (
          <g key={`fa${i}`}>
            {drawArm(a, `fam${i}`)}
            {holdNode(a, a.side === -1 ? props.holdR : props.holdL, `fh${i}`)}
          </g>
        ))}
      </g>
    </g>
  );
};
