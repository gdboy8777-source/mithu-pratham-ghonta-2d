// Deterministic timing helpers. Everything is a pure function of the frame number.
import {Cam, lerpCam} from '../env/Stage';
import {Pose, POSES, ArmPose, LegPose} from '../characters/pose';

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Eased 0..1 progress of frame f between frames a and b (clamped – never extrapolates). */
export const seg = (f: number, a: number, b: number, ease = easeInOut) => ease(clamp01((f - a) / Math.max(1, b - a)));
/** Linear clamped progress. */
export const lin = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));

/** Camera move from a to b between local frames f0..f1 (cubic in/out, holds before/after). */
export const camMove = (a: Cam, b: Cam, f: number, f0: number, f1: number, ease = easeInOut): Cam => lerpCam(a, b, seg(f, f0, f1, ease));
/** Multi-key camera path: keys = [[frame, cam], ...] sorted by frame. */
export const camPath = (keys: [number, Cam][], f: number): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b] = keys[i + 1];
    if (f <= fb) return camMove(a, b, f, fa, fb);
  }
  return keys[keys.length - 1][1];
};
/** Push-in by a percentage around a camera over the whole shot. */
export const push = (c: Cam, pct: number, f: number, dur: number, startFrac = 0, endFrac = 1): Cam => camMove(c, {...c, zoom: c.zoom * (1 + pct)}, f, dur * startFrac, dur * endFrac);

const lerpArm = (a: ArmPose = {}, b: ArmPose = {}, t: number): ArmPose => ({
  out: lerp(a.out ?? 6, b.out ?? 6, t),
  fwd: lerp(a.fwd ?? 2, b.fwd ?? 2, t),
  elbow: lerp(a.elbow ?? 8, b.elbow ?? 8, t),
  cross: lerp(a.cross ?? 0, b.cross ?? 0, t),
  handRot: lerp(a.handRot ?? 0, b.handRot ?? 0, t),
  hand: t < 0.5 ? a.hand : b.hand,
  front: t < 0.5 ? a.front : b.front,
  back: t < 0.5 ? a.back : b.back,
});
const lerpLeg = (a: LegPose = {}, b: LegPose = {}, t: number): LegPose => ({hip: lerp(a.hip ?? 0, b.hip ?? 0, t), knee: lerp(a.knee ?? 0, b.knee ?? 0, t), spread: lerp(a.spread ?? 0, b.spread ?? 0, t)});
/** Blend two poses (pose-to-pose in-betweening). */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  armR: lerpArm(a.armR, b.armR, t),
  armL: lerpArm(a.armL, b.armL, t),
  legR: lerpLeg(a.legR, b.legR, t),
  legL: lerpLeg(a.legL, b.legL, t),
  lean: lerp(a.lean ?? 0, b.lean ?? 0, t),
  headTilt: lerp(a.headTilt ?? 0, b.headTilt ?? 0, t),
  headNod: lerp(a.headNod ?? 0, b.headNod ?? 0, t),
  headTurn: lerp(a.headTurn ?? 0, b.headTurn ?? 0, t),
  shoulderSlump: lerp(a.shoulderSlump ?? 0, b.shoulderSlump ?? 0, t),
  bob: lerp(a.bob ?? 0, b.bob ?? 0, t),
});
/** Pose keys over local frames: [[frame, pose], ...]. Eased in-betweens, holds at the ends. */
export const posePath = (keys: [number, Pose][], f: number): Pose => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b] = keys[i + 1];
    if (f <= fb) return mixPose(a, b, seg(f, fa, fb));
  }
  return keys[keys.length - 1][1];
};
export const withPose = (p: Pose, o: Partial<Pose>): Pose => ({...p, ...o});

/**
 * Walk cycle. `dist` = distance travelled in world units. One full cycle = 2 steps = stride*2.
 * Returns the pose with leg swing, arm counter-swing and the vertical bob (lowest at contact).
 */
export const walk = (dist: number, stride = 120, carry?: Pose): Pose => {
  const ph = (dist / (stride * 2)) * Math.PI * 2;
  const s = Math.sin(ph);
  const base = mixPose(POSES.walkA, POSES.walkB, (1 + s) / 2);
  const bob = -Math.abs(Math.cos(ph)) * 6 + 3;
  const p: Pose = {...base, bob, lean: 2};
  if (carry) return {...p, armR: carry.armR ?? p.armR, armL: carry.armL ?? p.armL, lean: carry.lean ?? 2};
  return p;
};
export const run = (dist: number, stride = 170): Pose => {
  const ph = (dist / (stride * 2)) * Math.PI * 2;
  const s = Math.sin(ph);
  const a = POSES.runA;
  const b: Pose = {...a, armR: a.armL, armL: a.armR, legR: a.legL, legL: a.legR};
  return {...mixPose(a, b, (1 + s) / 2), bob: -Math.abs(Math.cos(ph)) * 14 + 6};
};
/** Walk from x0 to x1 between frames f0..f1 with ease-in/out at start/stop. Returns x and pose. */
export const walkTo = (f: number, f0: number, f1: number, x0: number, x1: number, stride = 120, carry?: Pose, idle: Pose = POSES.stand) => {
  const t = seg(f, f0, f1, (u) => (u < 0.15 ? (u * u) / 0.3 : u > 0.85 ? 1 - ((1 - u) * (1 - u)) / 0.3 : u - 0.075) / 0.85);
  const x = lerp(x0, x1, t);
  const moving = f > f0 && f < f1;
  const pose = moving ? walk(Math.abs(x - x0), stride, carry) : carry ? {...idle, armR: carry.armR, armL: carry.armL} : idle;
  return {x, pose, moving};
};

/** Deterministic pseudo-random in [0,1). */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Natural, irregular blinks (every ~2.5–5 s, 5 frames). */
export const blinkAt = (g: number, seed = 0) => {
  let t = Math.floor(hash(seed) * 90);
  let i = 0;
  while (t + 160 < g && i < 2000) {
    t += 75 + Math.floor(hash(seed * 13 + i) * 80);
    i++;
  }
  for (let k = 0; k < 3; k++) {
    const d = g - t;
    if (d >= 0 && d < 5) return Math.sin((d / 5) * Math.PI);
    t += 75 + Math.floor(hash(seed * 13 + i + k) * 80);
  }
  return 0;
};
/** Subtle breathing: small vertical offset in local units. */
export const breath = (g: number, seed = 0, amp = 1.6) => Math.sin((g + seed * 17) * ((Math.PI * 2) / 105)) * amp;
/** Small oscillation used for repetitive work (writing, stirring) – returns -1..1. */
export const osc = (g: number, period: number, seed = 0) => Math.sin(((g + seed * 7) / period) * Math.PI * 2);

/** M6: switch from pose `a` to pose `b` around frame `t` with an eased ~10-frame blend (no 1-frame snaps). */
export const sw = (f: number, t: number, a: Pose, b: Pose, d = 10): Pose => mixPose(a, b, seg(f, t - d / 2, t + d / 2));

/** M1: medium close-up framing for a standing character (feet at footY, world units).
 *  span = frame height as a fraction of body height; lead = subject offset from centre as a fraction of frame width (+ = right). */
export const mcu = (x: number, footY: number, heightCm: number, o: {scale?: number; span?: number; lead?: number; up?: number} = {}): Cam => {
  const h = heightCm * 4 * (o.scale ?? 0.62);
  const Hf = (o.span ?? 0.62) * h;
  return {x: x - (o.lead ?? 0) * Hf * (16 / 9), y: footY - h + 0.42 * Hf - (o.up ?? 0) * h, zoom: 1080 / Hf};
};
/** A short double head-nod starting at t0 (returns a headNod amount). */
export const nod = (f: number, t0: number, amt = 0.25) => (f >= t0 && f < t0 + 36 ? amt * Math.abs(Math.sin(((f - t0) / 18) * Math.PI)) : 0);
