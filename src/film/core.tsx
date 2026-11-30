import React, {createContext, useContext} from 'react';
import {Character, CharacterProps} from '../characters/Character';
import {POSES, Pose} from '../characters/pose';
import {EXPRESSIONS, mixExpr, Expr} from '../characters/expressions';
import {CHAR_SCALE, Cam} from '../env/Stage';
import {mouthAt} from './lips';
import {blinkAt, breath, seg} from './anim';
import {Glow} from '../design/EnvironmentSheets';

/** Global (composition) frame, provided by <Film>. Used for lip-sync, blinks and breathing. */
export const GlobalFrame = createContext(0);

export type Ctx = {g: number; f: number; dur: number; t: number};
export type ShotDef = {
  shot: number;
  tod: string;
  glows?: (c: Ctx) => Glow[];
  render: (c: Ctx) => React.ReactNode;
  /** Optional typographic overlay drawn above the grade (e.g. the “৬০ কাপ” beat). */
  overlay?: (c: Ctx) => React.ReactNode;
};

/**
 * Animated character: approved Character rig + automatic lip-sync (only while this character's
 * dialogue span is active in production/visemes.json), irregular blinks and restrained breathing.
 * `talk={false}` forces a closed mouth (e.g. a character who must not move lips).
 */
export const Actor: React.FC<CharacterProps & {seed?: number; talk?: boolean; still?: boolean}> = ({seed, talk = true, still = false, ...p}) => {
  const g = useContext(GlobalFrame);
  const sd = seed ?? p.def.heightCm + (p.x ?? 0) * 0.01;
  const mouth = p.mouth ?? (talk ? mouthAt(p.def.id, g) : undefined);
  const blink = p.blink ?? blinkAt(g, sd);
  const base: Pose = p.pose ?? POSES.stand;
  const pose: Pose = still ? base : {...base, bob: (base.bob ?? 0) + breath(g, sd)};
  return <Character scale={CHAR_SCALE} {...p} pose={pose} mouth={mouth} blink={blink} />;
};

/** Expression keys over local frames: [[frame, 'name'], ...] with soft cross-fades (8 frames). */
export const exprAt = (keys: [number, string][], f: number, fade = 8): Expr => {
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1][0]) i++;
  const cur = EXPRESSIONS[keys[i][1]] ?? EXPRESSIONS.neutral;
  if (i === 0) return cur;
  const prev = EXPRESSIONS[keys[i - 1][1]] ?? EXPRESSIONS.neutral;
  return mixExpr(prev, cur, seg(f, keys[i][0], keys[i][0] + fade));
};
/** Value keys (numbers) over frames with eased in-betweens. */
export const keyAt = (keys: [number, number][], f: number) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b] = keys[i + 1];
    if (f <= fb) return a + (b - a) * seg(f, fa, fb);
  }
  return keys[keys.length - 1][1];
};

/** Seconds → frames (30 fps). */
export const S = (s: number) => Math.round(s * 30);

export type {Cam};
