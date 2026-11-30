// Builds production/env_track.json: which set (environment) + grade is on screen every 6 frames.
// Used by scripts/make_sfx.py to place the ambience beds exactly where each environment is visible.
import React from 'react';
import fs from 'fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {GlobalFrame} from '../src/film/core';
import {SHOT_DEFS} from '../src/film/Film';
import {SHOT_TABLE} from '../src/film/timing';

const out: {g: number; shot: number; env: string; tod: string; rain: boolean; bus: number[] | null}[] = [];
for (const row of SHOT_TABLE) {
  const def = SHOT_DEFS.find((d) => d.shot === row.shot)!;
  const dur = row.end_frame - row.start_frame;
  for (let f = 0; f < dur; f += 6) {
    const g = row.start_frame + f;
    const c = {g, f, dur, t: f / 30};
    const html = renderToStaticMarkup(<GlobalFrame.Provider value={g}><svg>{def.render(c)}</svg></GlobalFrame.Provider>);
    const m = html.match(/<desc>env:([a-z]+)<\/desc>/);
    const b = html.match(/<desc>bus:(-?\d+):(\d+)<\/desc>/);
    out.push({g, shot: row.shot, env: m ? m[1] : 'insert', tod: def.tod, rain: def.tod === 'rain' || html.includes('<desc>wx:rain</desc>'), bus: b ? [Number(b[1]), Number(b[2])] : null});
  }
}
fs.writeFileSync('production/env_track.json', JSON.stringify(out));
const counts: Record<string, number> = {};
out.forEach((o) => (counts[o.env] = (counts[o.env] ?? 0) + 1));
console.log(out.length, counts);
