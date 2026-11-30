import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {GlobalFrame, ShotDef, Ctx} from './core';
import {SHOT_TABLE} from './timing';
import {SEQ_A} from './seqA';
import {SEQ_B} from './seqB';
import {SEQ_C} from './seqC';
import {SEQ_D} from './seqD';
import {TextureDefs} from '../env/textures';
import {Grade} from '../env/Grade';
import {ensureFonts} from '../design/fonts';

export const SHOT_DEFS: ShotDef[] = [...SEQ_A, ...SEQ_B, ...SEQ_C, ...SEQ_D];
const BY_NO = new Map(SHOT_DEFS.map((s) => [s.shot, s]));

/** Shot active at global frame g (shot_times.json is contiguous 0 … 26610). */
export const shotAt = (g: number) => {
  let lo = 0;
  let hi = SHOT_TABLE.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (SHOT_TABLE[mid].start_frame <= g) lo = mid;
    else hi = mid - 1;
  }
  return SHOT_TABLE[lo];
};

const ShotFrame: React.FC<{g: number}> = ({g}) => {
  const row = shotAt(g);
  const def = BY_NO.get(row.shot);
  const c: Ctx = {g, f: g - row.start_frame, dur: row.end_frame - row.start_frame, t: (g - row.start_frame) / 30};
  if (!def) {
    return (
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect width={1920} height={1080} fill="#222" />
      </svg>
    );
  }
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" overflow="hidden">
      <TextureDefs />
      <rect width={1920} height={1080} fill="#cfd6d8" />
      {def.render(c)}
      <Grade tod={def.tod} glows={def.glows ? def.glows(c) : []} />
      {def.overlay ? def.overlay(c) : null}
    </svg>
  );
};

export const Film: React.FC = () => {
  ensureFonts();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const g = frame;
  const o = Math.max(0, Math.min(1, g / 18, (durationInFrames - g) / 60));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <GlobalFrame.Provider value={g}>
        <AbsoluteFill style={{opacity: o}}>
          <ShotFrame g={g} />
        </AbsoluteFill>
      </GlobalFrame.Provider>
      <Audio src={staticFile('audio/mithu.wav')} />
    </AbsoluteFill>
  );
};
