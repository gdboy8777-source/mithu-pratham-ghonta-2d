export type Expr = {
  browRaise: number; // -1 (lowered) .. 1 (raised)
  browTilt: number; // + inner ends up (sad/worried), - inner ends down (angry)
  lid: number; // 0 open .. 1 closed (upper lid)
  lowerLid: number; // 0 .. 1 (cheek squint)
  mouthCurve: number; // -1 frown .. 1 smile
  mouthOpen: number; // 0..1 (non-speech opening, e.g. surprise)
  mouthWidth: number; // multiplier
  lookX: number; // -1..1 pupil direction (screen space)
  lookY: number; // -1 up .. 1 down
  blush: number; // 0..1
  tears: number; // 0..1
  eyeSmile: number; // 0..1 (closed happy arcs)
};

export const EXPRESSIONS: Record<string, Expr> = {
  neutral: {browRaise: 0, browTilt: 0, lid: 0.12, lowerLid: 0, mouthCurve: 0, mouthOpen: 0, mouthWidth: 1, lookX: 0, lookY: 0, blush: 0, tears: 0, eyeSmile: 0},
  happy: {browRaise: 0.35, browTilt: 0.1, lid: 0.05, lowerLid: 0.45, mouthCurve: 0.9, mouthOpen: 0.25, mouthWidth: 1.15, lookX: 0, lookY: 0, blush: 0.15, tears: 0, eyeSmile: 0.35},
  gentle: {browRaise: 0.1, browTilt: 0.15, lid: 0.2, lowerLid: 0.25, mouthCurve: 0.45, mouthOpen: 0, mouthWidth: 1, lookX: 0, lookY: 0.1, blush: 0, tears: 0, eyeSmile: 0},
  sad: {browRaise: 0.1, browTilt: 0.85, lid: 0.35, lowerLid: 0.05, mouthCurve: -0.55, mouthOpen: 0, mouthWidth: 0.9, lookX: 0, lookY: 0.55, blush: 0, tears: 0, eyeSmile: 0},
  angry: {browRaise: -0.55, browTilt: -0.9, lid: 0.22, lowerLid: 0.25, mouthCurve: -0.45, mouthOpen: 0, mouthWidth: 0.95, lookX: 0, lookY: 0, blush: 0, tears: 0, eyeSmile: 0},
  stern: {browRaise: -0.3, browTilt: -0.45, lid: 0.18, lowerLid: 0.1, mouthCurve: -0.2, mouthOpen: 0, mouthWidth: 0.95, lookX: 0, lookY: 0, blush: 0, tears: 0, eyeSmile: 0},
  worried: {browRaise: 0.35, browTilt: 0.75, lid: 0.12, lowerLid: 0, mouthCurve: -0.3, mouthOpen: 0.05, mouthWidth: 0.85, lookX: 0.25, lookY: 0, blush: 0, tears: 0, eyeSmile: 0},
  surprised: {browRaise: 1, browTilt: 0.2, lid: 0, lowerLid: 0, mouthCurve: 0, mouthOpen: 0.55, mouthWidth: 0.75, lookX: 0, lookY: 0, blush: 0, tears: 0, eyeSmile: 0},
  embarrassed: {browRaise: 0.15, browTilt: 0.5, lid: 0.3, lowerLid: 0.2, mouthCurve: 0.15, mouthOpen: 0, mouthWidth: 0.85, lookX: -0.6, lookY: 0.6, blush: 0.75, tears: 0, eyeSmile: 0},
  crying: {browRaise: 0.15, browTilt: 1, lid: 0.45, lowerLid: 0.3, mouthCurve: -0.75, mouthOpen: 0.15, mouthWidth: 1, lookX: 0, lookY: 0.4, blush: 0.25, tears: 1, eyeSmile: 0},
  tired: {browRaise: -0.05, browTilt: 0.3, lid: 0.5, lowerLid: 0.05, mouthCurve: -0.1, mouthOpen: 0, mouthWidth: 0.95, lookX: 0, lookY: 0.3, blush: 0, tears: 0, eyeSmile: 0},
  determined: {browRaise: -0.15, browTilt: -0.2, lid: 0.12, lowerLid: 0.15, mouthCurve: 0.15, mouthOpen: 0, mouthWidth: 0.95, lookX: 0, lookY: 0, blush: 0, tears: 0, eyeSmile: 0},
  ashamed: {browRaise: 0, browTilt: 0.55, lid: 0.55, lowerLid: 0.05, mouthCurve: -0.2, mouthOpen: 0, mouthWidth: 0.85, lookX: 0, lookY: 0.9, blush: 0.2, tears: 0, eyeSmile: 0},
  proud: {browRaise: 0.25, browTilt: 0.35, lid: 0.25, lowerLid: 0.35, mouthCurve: 0.6, mouthOpen: 0, mouthWidth: 1.05, lookX: 0, lookY: 0.2, blush: 0, tears: 0.35, eyeSmile: 0},
};

export const mixExpr = (a: Expr, b: Expr, t: number): Expr => {
  const o = {} as Expr;
  (Object.keys(a) as (keyof Expr)[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t;
  });
  return o;
};

export type Viseme = 'REST' | 'CLOSED_MBP' | 'OPEN_A_AA' | 'WIDE_I_EE' | 'MID_E' | 'ROUND_O_U' | 'FV' | 'TONGUE_ALVEOLAR';

export type MouthShape = {open: number; width: number; round: number; teeth: number; tongue: number; pressed: number; fv: number};

export const VISEMES: Record<Viseme, MouthShape> = {
  REST: {open: 0, width: 1, round: 0, teeth: 0, tongue: 0, pressed: 0, fv: 0},
  CLOSED_MBP: {open: 0, width: 0.92, round: 0, teeth: 0, tongue: 0, pressed: 1, fv: 0},
  OPEN_A_AA: {open: 0.85, width: 1.05, round: 0, teeth: 0.45, tongue: 0.55, pressed: 0, fv: 0},
  WIDE_I_EE: {open: 0.32, width: 1.25, round: 0, teeth: 0.9, tongue: 0, pressed: 0, fv: 0},
  MID_E: {open: 0.5, width: 1.12, round: 0, teeth: 0.6, tongue: 0.3, pressed: 0, fv: 0},
  ROUND_O_U: {open: 0.5, width: 0.62, round: 1, teeth: 0, tongue: 0.2, pressed: 0, fv: 0},
  FV: {open: 0.18, width: 1.0, round: 0, teeth: 0.8, tongue: 0, pressed: 0, fv: 1},
  TONGUE_ALVEOLAR: {open: 0.3, width: 1.0, round: 0, teeth: 0.5, tongue: 0.85, pressed: 0, fv: 0},
};

export const mixMouth = (a: MouthShape, b: MouthShape, t: number): MouthShape => {
  const o = {} as MouthShape;
  (Object.keys(a) as (keyof MouthShape)[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t;
  });
  return o;
};
