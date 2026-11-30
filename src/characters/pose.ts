export type HandPose = 'relaxed' | 'fist' | 'open' | 'point' | 'hold' | 'wave' | 'pinch';

export type ArmPose = {
  out?: number; // abduction (deg) – away from the body sideways
  fwd?: number; // flexion (deg) – forward swing (negative = backward)
  elbow?: number; // elbow bend (deg)
  cross?: number; // elbow bend plane: 0 = bend forward, 90 = bend toward body centre, -90 = outward/up
  hand?: HandPose;
  handRot?: number; // extra screen rotation of the hand (deg)
  front?: boolean; // force drawing in front of torso
  back?: boolean; // force drawing behind torso
};

export type LegPose = {
  hip?: number; // forward swing of thigh (deg)
  knee?: number; // knee bend (deg)
  spread?: number; // sideways (deg)
};

export type Pose = {
  armR?: ArmPose;
  armL?: ArmPose;
  legR?: LegPose;
  legL?: LegPose;
  lean?: number; // upper body lean, deg (+ = forward / toward facing direction)
  headTilt?: number; // deg, screen rotation of head
  headNod?: number; // fraction of ry, + = down
  headTurn?: number; // added head turn (deg)
  shoulderSlump?: number; // 0..1
  bob?: number; // vertical body offset in local units
};

export const POSES: Record<string, Pose> = {
  stand: {armR: {out: 6, fwd: 2, elbow: 8}, armL: {out: 6, fwd: 2, elbow: 8}},
  standRelaxed: {armR: {out: 4, fwd: -2, elbow: 14}, armL: {out: 5, fwd: 4, elbow: 18}, legR: {spread: 3}, legL: {spread: 3}},
  slump: {armR: {out: 2, fwd: 4, elbow: 6}, armL: {out: 2, fwd: 4, elbow: 6}, shoulderSlump: 1, headNod: 0.12, lean: 5},
  walkA: {armR: {out: 6, fwd: 26, elbow: 22}, armL: {out: 6, fwd: -24, elbow: 10}, legR: {hip: -20, knee: 10}, legL: {hip: 24, knee: 6}},
  walkB: {armR: {out: 6, fwd: -24, elbow: 10}, armL: {out: 6, fwd: 26, elbow: 22}, legR: {hip: 24, knee: 6}, legL: {hip: -20, knee: 10}},
  runA: {armR: {out: 8, fwd: 50, elbow: 85, hand: 'fist'}, armL: {out: 8, fwd: -40, elbow: 70, hand: 'fist'}, legR: {hip: -35, knee: 70}, legL: {hip: 50, knee: 30}, lean: 10},
  handsHip: {armR: {out: 45, fwd: -8, elbow: 105, cross: 95, hand: 'fist'}, armL: {out: 45, fwd: -8, elbow: 105, cross: 95, hand: 'fist'}},
  explain: {armR: {out: 18, fwd: 30, elbow: 70, hand: 'open', front: true}, armL: {out: 8, fwd: 6, elbow: 14}},
  palmsOpen: {armR: {out: 16, fwd: 30, elbow: 78, hand: 'open', front: true}, armL: {out: 16, fwd: 30, elbow: 78, hand: 'open', front: true}}, // M12: lowered, relaxed (palm up)
  point: {armR: {out: 30, fwd: 70, elbow: 10, hand: 'point', front: true}, armL: {out: 6, fwd: 2, elbow: 8}},
  holdFront: {armR: {out: 8, fwd: 40, elbow: 55, cross: 30, hand: 'hold', front: true}, armL: {out: 8, fwd: 40, elbow: 55, cross: 30, hand: 'hold', front: true}},
  carryKettle: {armR: {out: 10, fwd: 22, elbow: 40, hand: 'hold', front: true}, armL: {out: 8, fwd: 6, elbow: 20}, lean: -2},
  strap: {armR: {out: 10, fwd: 10, elbow: 125, cross: 25, hand: 'hold', front: true}, armL: {out: 6, fwd: 0, elbow: 10}},
  headDown: {armR: {out: 2, fwd: 12, elbow: 30, cross: 25, hand: 'relaxed', front: true}, armL: {out: 2, fwd: 12, elbow: 30, cross: 25, front: true}, headNod: 0.16, shoulderSlump: 0.8},
  proud: {armR: {out: 4, fwd: 0, elbow: 6}, armL: {out: 4, fwd: 0, elbow: 6}, headTilt: -3, lean: -3},
  armsCrossed: {armR: {out: 14, fwd: 30, elbow: 105, cross: 75, hand: 'fist', front: true}, armL: {out: 14, fwd: 30, elbow: 105, cross: 75, hand: 'fist', front: true}},
  wipeEyes: {armR: {out: 18, fwd: 50, elbow: 140, cross: 30, hand: 'relaxed', front: true}, armL: {out: 4, fwd: 6, elbow: 12}, headNod: 0.08},
  sit: {legR: {hip: 88, knee: 88, spread: 4}, legL: {hip: 88, knee: 88, spread: 4}, armR: {out: 6, fwd: 30, elbow: 50, front: true}, armL: {out: 6, fwd: 30, elbow: 50, front: true}},
  sitWrite: {legR: {hip: 88, knee: 88, spread: 4}, legL: {hip: 88, knee: 88, spread: 4}, armR: {out: 10, fwd: 55, elbow: 70, cross: 20, hand: 'pinch', front: true}, armL: {out: 8, fwd: 45, elbow: 75, cross: 35, hand: 'open', front: true}, lean: 10, headNod: 0.1},
  wave: {armR: {out: 60, fwd: 10, elbow: 110, cross: -80, hand: 'wave', front: true}, armL: {out: 6, fwd: 2, elbow: 8}},
};
