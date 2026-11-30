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
import {FONT_BN} from '../design/tokens';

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

/** M16: short cross-dissolves on the story's time jumps (the incoming shot fades in over the frozen last frame
 *  of the outgoing shot; cut points and audio stay exactly where they were). */
const DISSOLVE_INTO = new Set([52, 60, 75, 82, 90]);
const DISSOLVE_LEN = 14;

const ShotFrame: React.FC<{g: number; noOverlay?: boolean}> = ({g, noOverlay}) => {
  const row = shotAt(g);
  const inD = !noOverlay && DISSOLVE_INTO.has(row.shot) && g - row.start_frame < DISSOLVE_LEN && row.start_frame > 0;
  if (inD) {
    const a = (g - row.start_frame) / DISSOLVE_LEN;
    return (
      <>
        <AbsoluteFill>
          <GlobalFrame.Provider value={row.start_frame - 1}>
            <ShotFrame g={row.start_frame - 1} noOverlay />
          </GlobalFrame.Provider>
        </AbsoluteFill>
        <AbsoluteFill style={{opacity: a * a * (3 - 2 * a)}}>
          <ShotFrame g={g} noOverlay />
        </AbsoluteFill>
      </>
    );
  }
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

/** M16: opening title and closing end card (titles only use the film's own title and the script's last line). */
const TitleCards: React.FC<{g: number; total: number}> = ({g, total}) => {
  const ramp = (a: number, b: number, c: number, d: number) => Math.max(0, Math.min(1, (g - a) / (b - a), (d - g) / (d - c)));
  const tIn = ramp(24, 44, 120, 142);
  const endA = total - 120;
  const eIn = Math.max(0, Math.min(1, (g - endA) / 18));
  const cta = Math.max(0, Math.min(1, (g - 26578) / 10));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      {tIn > 0 ? (
        <g opacity={tIn}>
          <rect x={0} y={760} width={1920} height={190} fill="#1b1410" opacity={0.42} />
          <text x={960} y={885} textAnchor="middle" fontFamily={FONT_BN} fontWeight={700} fontSize={112} fill="#f6ecd6" stroke="#1b1410" strokeWidth={3} paintOrder="stroke">
            প্রথম ঘণ্টা
          </text>
        </g>
      ) : null}
      {eIn > 0 ? (
        <g opacity={eIn}>
          <rect x={0} y={0} width={1920} height={1080} fill="#14100d" opacity={0.55} />
          <text x={960} y={500} textAnchor="middle" fontFamily={FONT_BN} fontWeight={700} fontSize={128} fill="#f6ecd6">
            প্রথম ঘণ্টা
          </text>
          <line x1={760} y1={548} x2={1160} y2={548} stroke="#c9a46a" strokeWidth={3} />
          <text x={960} y={650} textAnchor="middle" fontFamily={FONT_BN} fontSize={64} fill="#f0d9a8" opacity={cta}>
            কমেন্টে লিখেন
          </text>
        </g>
      ) : null}
    </svg>
  );
};

export const Film: React.FC = () => {
  ensureFonts();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const g = frame;
  const o = Math.max(0, Math.min(1, g / 18, (durationInFrames - g) / 12));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <GlobalFrame.Provider value={g}>
        <AbsoluteFill style={{opacity: o}}>
          <ShotFrame g={g} />
          <TitleCards g={g} total={durationInFrames} />
        </AbsoluteFill>
      </GlobalFrame.Provider>
      <Audio src={staticFile('audio/mithu.wav')} />
    </AbsoluteFill>
  );
};
