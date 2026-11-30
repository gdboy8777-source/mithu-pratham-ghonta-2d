// Code-level smoke test: builds the SVG markup of every shot at its first, middle and last frame
// (no pixels, no video). Catches runtime errors (undefined poses, bad props) before remote renders.
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {GlobalFrame} from '../src/film/core';
import {SHOT_DEFS, shotAt} from '../src/film/Film';
import {SHOT_TABLE} from '../src/film/timing';
import {TextureDefs} from '../src/env/textures';
import {Grade} from '../src/env/Grade';

let bad = 0;
const sizes: number[] = [];
for (const row of SHOT_TABLE) {
  const def = SHOT_DEFS.find((d) => d.shot === row.shot);
  if (!def) {
    console.log(`MISSING shot ${row.shot}`);
    bad++;
    continue;
  }
  const dur = row.end_frame - row.start_frame;
  // DENSE="17,38,87" → check every 5th frame of those shots (used after editing them).
  const dense = (process.env.DENSE ?? '').split(',').map(Number).includes(row.shot);
  const frames = dense ? Array.from({length: Math.ceil(dur / 5)}, (_, i) => Math.min(dur - 1, i * 5)) : [0, Math.floor(dur * 0.33), Math.floor(dur * 0.5), Math.floor(dur * 0.8), dur - 1];
  for (const f of frames) {
    const g = row.start_frame + f;
    if (shotAt(g).shot !== row.shot) {
      console.log(`shotAt mismatch at ${g}`);
      bad++;
    }
    try {
      const c = {g, f, dur, t: f / 30};
      const html = renderToStaticMarkup(
        <GlobalFrame.Provider value={g}>
          <svg>
            <TextureDefs />
            {def.render(c)}
            <Grade tod={def.tod} glows={def.glows ? def.glows(c) : []} />
            {def.overlay ? def.overlay(c) : null}
          </svg>
        </GlobalFrame.Provider>,
      );
      if (/NaN|undefined/.test(html)) {
        const m = html.match(/.{60}(NaN|undefined).{40}/);
        console.log(`shot ${row.shot} f${f}: NaN/undefined in markup: ${m ? m[0] : ''}`);
        bad++;
      }
      sizes.push(html.length);
    } catch (e) {
      console.log(`shot ${row.shot} f${f}: ERROR ${(e as Error).message}`);
      bad++;
    }
  }
}
console.log(`checked ${SHOT_TABLE.length} shots, ${sizes.length} frames, max markup ${Math.max(...sizes)} chars, problems: ${bad}`);
process.exit(bad ? 1 : 0);
