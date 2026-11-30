// Lip-sync driven only by production/visemes.json (DIALOGUE spans of on-screen characters).
import VIS from '../../production/visemes.json';
import {VISEMES, mixMouth, MouthShape, Viseme} from '../characters/expressions';

type Cue = {viseme: string; start_frame: number; end_frame: number};
type Span = {span_id: string; speaker: string; start_frame: number; end_frame: number; cues: Cue[]};
const SPANS = (VIS as unknown as {spans: Span[]}).spans;

const BY: Record<string, Span[]> = {};
SPANS.forEach((s) => {
  (BY[s.speaker] = BY[s.speaker] ?? []).push(s);
});

/** Active dialogue span id for a speaker at global frame g (or null). */
export const activeSpan = (speaker: string, g: number) => {
  const l = BY[speaker];
  if (!l) return null;
  for (const s of l) if (g >= s.start_frame && g < s.end_frame + 2) return s;
  return null;
};

/** Mouth shape for `speaker` at global frame g, with 2-frame co-articulation blends. Undefined = not speaking. */
export const mouthAt = (speaker: string, g: number): MouthShape | undefined => {
  const s = activeSpan(speaker, g);
  if (!s) return undefined;
  let cur: Cue | null = null;
  let prev: Cue | null = null;
  for (const c of s.cues) {
    if (c.start_frame <= g) {
      prev = cur;
      cur = c;
    } else break;
  }
  if (!cur) return VISEMES.REST;
  const inCue = g < cur.end_frame + 1;
  const target = inCue ? VISEMES[cur.viseme as Viseme] ?? VISEMES.REST : mixMouth(VISEMES[cur.viseme as Viseme] ?? VISEMES.REST, VISEMES.REST, Math.min(1, (g - cur.end_frame) / 3));
  if (prev && inCue && g - cur.start_frame < 2) {
    return mixMouth(VISEMES[prev.viseme as Viseme] ?? VISEMES.REST, target, (g - cur.start_frame + 1) / 2);
  }
  return target;
};

export const isSpeaking = (speaker: string, g: number) => activeSpan(speaker, g) !== null;
