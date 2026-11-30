// Audio-locked timing tables (the audio is the timing authority).
import SHOTS from '../../production/shot_times.json';
import SENT from '../../production/sentence_times.json';
import DLG from '../../production/dialogue_map.json';
import WORDS from '../../production/word_frames.json';

type Shot = {shot: number; start_frame: number; end_frame: number; anchor_sentences: number[]};
type Sent = {id: number; start_frame: number; end_frame: number; text: string};
type Dlg = {id: string; speaker: string; start_frame: number; end_frame: number};

export const SHOT_TABLE = SHOTS as unknown as Shot[];
const SENTS = SENT as unknown as Sent[];
const DLGS = DLG as unknown as Dlg[];

export const shotRange = (n: number) => {
  const s = SHOT_TABLE.find((x) => x.shot === n)!;
  return {a: s.start_frame, b: s.end_frame, dur: s.end_frame - s.start_frame};
};
/** Start / end frame of sentence index i (sentence_times.json order). */
export const sA = (i: number) => SENTS[i].start_frame;
export const sB = (i: number) => SENTS[i].end_frame;
/** Start / end frame of a dialogue or written-text span (D01…, W01…). */
export const dA = (id: string) => DLGS.find((d) => d.id === id)!.start_frame;
export const dB = (id: string) => DLGS.find((d) => d.id === id)!.end_frame;
/** Sentence indices anchored to a shot. */
export const shotSents = (n: number) => {
  const s = SHOT_TABLE.find((x) => x.shot === n)!;
  return s.anchor_sentences;
};
/** Start / end frame of word id (production/words.json; ids are array indices). */
const WS = WORDS as unknown as [number, number][];
export const wA = (id: number) => WS[id][0];
export const wB = (id: number) => WS[id][1];
