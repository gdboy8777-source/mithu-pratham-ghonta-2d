import {HairStyle} from './types';

type Key = [number, number]; // [|alpha| degrees from face centre, y as fraction of head ry (negative = up)]

export type HairSpec = {
  volume: number; // outline enlargement (fraction of rx) – how far hair stands off the skull
  lift: number; // extra height on top (fraction of ry)
  hairline: Key[];
  top?: Key[]; // optional upper boundary (balding)
  tufts?: {range: number; count: number; len: number; spread: number}; // fringe spikes along the front hairline
  part?: 'side' | 'middle';
  back?: 'bun' | 'lowbun' | 'pigtails';
  waves?: boolean;
};

export const HAIR: Record<HairStyle, HairSpec> = {
  boyMessy: {
    volume: 0.14, lift: 0.1,
    hairline: [[0, -0.36], [35, -0.4], [65, -0.22], [92, 0.1], [130, 0.38], [180, 0.45]],
    tufts: {range: 70, count: 7, len: 0.2, spread: 0.6},
  },
  boyNeat: {
    volume: 0.09, lift: 0.06,
    hairline: [[0, -0.5], [35, -0.5], [70, -0.25], [92, 0.06], [130, 0.33], [180, 0.4]], part: 'side',
  },
  manSidePart: {
    volume: 0.1, lift: 0.1,
    hairline: [[0, -0.6], [30, -0.6], [55, -0.5], [80, -0.18], [95, 0.02], [130, 0.3], [180, 0.36]], part: 'side',
  },
  manBalding: {
    volume: 0.06, lift: 0,
    top: [[0, -0.36], [60, -0.36], [90, -0.36], [130, -0.6], [180, -0.75]],
    hairline: [[0, -0.36], [60, -0.36], [80, -0.12], [95, 0.04], [130, 0.32], [180, 0.4]],
  },
  manWavy: {
    volume: 0.17, lift: 0.14,
    hairline: [[0, -0.55], [30, -0.56], [60, -0.42], [85, -0.12], [95, 0.04], [130, 0.32], [180, 0.4]], waves: true,
    tufts: {range: 45, count: 4, len: 0.12, spread: 0.8},
  },
  youngMan: {
    volume: 0.12, lift: 0.12,
    hairline: [[0, -0.55], [35, -0.55], [62, -0.42], [85, -0.12], [95, 0.04], [130, 0.33], [180, 0.4]],
    tufts: {range: 40, count: 5, len: 0.1, spread: 0.7},
  },
  oldShort: {
    volume: 0.05, lift: 0.03,
    hairline: [[0, -0.66], [40, -0.62], [75, -0.3], [95, 0.0], [130, 0.3], [180, 0.36]], part: 'side',
  },
  womanBun: {
    volume: 0.07, lift: 0.04,
    hairline: [[0, -0.55], [25, -0.52], [60, -0.32], [90, 0.1], [120, 0.32], [180, 0.42]], part: 'middle', back: 'bun',
  },
  womanBunLow: {
    volume: 0.07, lift: 0.03,
    hairline: [[0, -0.52], [25, -0.5], [60, -0.28], [92, 0.15], [125, 0.38], [180, 0.46]], part: 'middle', back: 'lowbun',
  },
  girlPigtails: {
    volume: 0.08, lift: 0.05,
    hairline: [[0, -0.42], [25, -0.44], [60, -0.25], [92, 0.12], [130, 0.34], [180, 0.4]], part: 'middle', back: 'pigtails',
    tufts: {range: 30, count: 5, len: 0.09, spread: 0.6},
  },
};

export const interpKeys = (keys: Key[], a: number): number => {
  const x = Math.min(180, Math.abs(a));
  for (let i = 0; i < keys.length - 1; i++) {
    const [a0, y0] = keys[i];
    const [a1, y1] = keys[i + 1];
    if (x >= a0 && x <= a1) {
      const t = (x - a0) / Math.max(1e-6, a1 - a0);
      const s = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * s;
    }
  }
  return keys[keys.length - 1][1];
};
