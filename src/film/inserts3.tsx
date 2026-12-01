import React from 'react';
import {INK, FONT_BN, PALETTE} from '../design/tokens';
import {DeskTop, PaperPage, Hand} from '../design/Inserts';
import {TeaCup, Book, Pen, GeometryBox} from '../props/Props';
import {PlasterWall, BrickWall} from '../env/textures';
import {shade} from '../utils/geom';

// v1.1 audit inserts (Round A). Every legible word comes verbatim from the narration; no amounts are invented.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const T: React.FC<{x: number; y: number; s: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode}> = ({x, y, s, c = '#1f2a5a', w = 500, a = 'start', o = 1, children}) => (
  <text x={x} y={y} fontFamily={FONT_BN} fontSize={s} fontWeight={w} fill={c} textAnchor={a} opacity={o}>
    {children}
  </text>
);
const Wipe: React.FC<{id: string; x: number; y: number; w: number; h: number; p: number; children: React.ReactNode}> = ({id, x, y, w, h, p, children}) => (
  <g>
    <clipPath id={id}>
      <rect x={x} y={y} width={w * clamp(p)} height={h} />
    </clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);
/** Red check mark drawn on with a stroke reveal. */
const Tick: React.FC<{x: number; y: number; p: number; s?: number}> = ({x, y, p, s = 1}) => (
  <path d={`M${x},${y} l${18 * s},${22 * s} l${44 * s},${-52 * s}`} stroke={PALETTE.redInk} strokeWidth={8 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p)} />
);

/** C1 — SH87: the NEW account book. Five narrated labels appear one by one; amount column left as blank dotted lines. */
export const NewLedgerInsert: React.FC<{uid: string; n: number; tick: number}> = ({uid, n, tick}) => {
  const items = ['দোকানের বিক্রি', 'নাঈমের মজুরি', 'দুধের খরচ', 'বিস্কুটের খরচ', 'আম্মার স্যান্ডেল'];
  return (
    <g>
      <DeskTop color="#6e5338" />
      <rect x={300} y={70} width={1320} height={960} fill="#2f5f8a" stroke={INK} strokeWidth={4} rx={8} />
      <PaperPage x={340} y={100} w={1240} h={900} ruled={130} color="#fdfbf3">
        {items.map((t, i) => {
          const y = 300 + i * 130;
          const p = clamp(n - i);
          return (
            <g key={i}>
              <line x1={1180} y1={y + 8} x2={1500} y2={y + 8} stroke="#9aa9b8" strokeWidth={3} strokeDasharray="4 12" opacity={0.8} />
              <Wipe id={`nl${uid}${i}`} x={450} y={y - 70} w={700} h={100} p={p}>
                <T x={470} y={y} s={58} c={i === 4 ? '#7a1f1b' : '#1f2a5a'} w={i === 4 ? 600 : 500}>
                  {t}
                </T>
              </Wipe>
            </g>
          );
        })}
        <Tick x={1110} y={300 + 4 * 130 - 22} p={tick} s={1.1} />
      </PaperPage>
      <g transform="translate(1700 780) rotate(-20)">
        <Pen x={0} y={0} s={2.4} />
      </g>
    </g>
  );
};

/** C6 — SH69: Naim's wage page (labels only, verbatim narration fragments). */
export const WageLedgerInsert: React.FC<{uid: string; p: number[]}> = ({uid, p}) => (
  <g>
    <DeskTop color="#6e5338" />
    <rect x={330} y={90} width={1260} height={920} fill="#c9b37a" stroke={INK} strokeWidth={4} rx={8} />
    <PaperPage x={370} y={120} w={1180} h={860} ruled={120} color="#fdfaf0">
      <Wipe id={`wg${uid}0`} x={440} y={180} w={1040} h={120} p={p[0] ?? 0}>
        <T x={960} y={260} s={66} w={700} a="middle">
          নাঈমের মজুরি
        </T>
        <line x1={740} y1={282} x2={1180} y2={282} stroke="#1f2a5a" strokeWidth={4} />
      </Wipe>
      <Wipe id={`wg${uid}1`} x={440} y={340} w={1040} h={110} p={p[1] ?? 0}>
        <T x={480} y={420} s={54}>
          প্রথম মাসের মজুরি — আগাম
        </T>
      </Wipe>
      <Wipe id={`wg${uid}2`} x={440} y={460} w={1040} h={110} p={p[2] ?? 0}>
        <T x={480} y={540} s={54}>
          পরের মাস থেকে — দোকানের আয় থেকে
        </T>
      </Wipe>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={480} y1={668 + i * 120} x2={1460} y2={668 + i * 120} stroke="#9aa9b8" strokeWidth={3} strokeDasharray="4 14" opacity={0.6 * clamp(p[2] ?? 0)} />
      ))}
    </PaperPage>
  </g>
);

/** C7 — SH99: ECU of Mithu's shirt pocket: blue pen, a very faint tea mark, a thin wisp of tea aroma. */
export const ShirtAromaInsert: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#f6f4ee" />
    {Array.from({length: 40}).map((_, i) => (
      <line key={i} x1={0} y1={i * 28} x2={1920} y2={i * 28 + 6} stroke="#e7e3da" strokeWidth={2} opacity={0.7} />
    ))}
    {/* button placket + buttons */}
    <rect x={380} y={-20} width={70} height={1120} fill="#efece4" stroke="#d9d4c8" strokeWidth={3} />
    {[160, 560, 960].map((y) => (
      <g key={y}>
        <circle cx={415} cy={y} r={20} fill="#fbfaf6" stroke="#bdb6a8" strokeWidth={3} />
        <circle cx={409} cy={y - 5} r={3} fill="#bdb6a8" />
        <circle cx={421} cy={y + 5} r={3} fill="#bdb6a8" />
      </g>
    ))}
    {/* blue pen inside the pocket: only the cap + clip show above the pocket edge (his identifier) */}
    <g transform="translate(980 330) scale(4.2)">
      <Pen x={0} y={0} s={1} />
    </g>
    {/* pocket */}
    <path d="M760,360 L1360,360 L1360,880 Q1060,940 760,880 Z" fill="#f9f8f3" stroke="#bdb6a8" strokeWidth={5} />
    <line x1={760} y1={410} x2={1360} y2={410} stroke="#d9d4c8" strokeWidth={4} strokeDasharray="10 8" />
    {/* faint tea mark beside the pocket (washed shirt: barely visible) */}
    <ellipse cx={1500} cy={760} rx={70} ry={52} fill="#d9b77a" opacity={0.18} />
    <ellipse cx={1500} cy={760} rx={70} ry={52} fill="none" stroke="#c9a060" strokeWidth={4} opacity={0.14} />
    {/* aroma wisps rising from the fabric */}
    {[0, 1, 2].map((i) => {
      const ph = (f * 1.6 + i * 140) % 420;
      const y = 900 - ph;
      const o = Math.sin((ph / 420) * Math.PI) * 0.55;
      const x = 1440 + i * 70 + Math.sin((f + i * 30) / 18) * 20;
      return <path key={i} d={`M${x},${y + 180} q-36,-45 0,-90 q36,-45 0,-90`} stroke="#b08a5a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={o} />;
    })}
  </g>
);

/** C9 — SH17 (a): fetching water — an aluminium kalshi tipped into the stall's water drum. `p` 0..1 = tip. */
export const KalshiInsert: React.FC<{f: number; p: number}> = ({f, p}) => {
  const tip = -70 * clamp(p);
  const flow = p > 0.35;
  return (
    <g>
      <BrickWall x={0} y={0} w={1920} h={640} color="#9a5a42" bh={46} soot={0.35} />
      <rect x={0} y={640} width={1920} height={440} fill="#5f6264" />
      <rect x={0} y={640} width={1920} height={12} fill="#4a4c4e" />
      {/* blue plastic water drum */}
      <path d="M980,560 L1420,560 L1390,1020 L1010,1020 Z" fill="#2f6d9a" stroke={INK} strokeWidth={5} />
      <ellipse cx={1200} cy={560} rx={220} ry={46} fill="#1f4a69" stroke={INK} strokeWidth={5} />
      <ellipse cx={1200} cy={572} rx={190} ry={34} fill="#5f8fae" opacity={0.8} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={1200} cy={572} rx={(20 + ((f * 3 + i * 40) % 120)) * 1.4} ry={(6 + ((f * 3 + i * 40) % 120) * 0.25)} fill="none" stroke="#e4eef5" strokeWidth={3} opacity={flow ? 0.6 * (1 - ((f * 3 + i * 40) % 120) / 120) : 0} />
      ))}
      {/* water stream */}
      {flow ? <path d={`M${860 + 30 * Math.sin(f / 4)},430 Q1060,420 1150,560`} stroke="#cfe3ee" strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.85} /> : null}
      {/* kalshi (aluminium pot) */}
      <g transform={`translate(760 430) rotate(${tip})`}>
        <ellipse cx={0} cy={0} rx={150} ry={170} fill="#b9c0c4" stroke={INK} strokeWidth={5} />
        <ellipse cx={-40} cy={-50} rx={36} ry={70} fill="#e6eaec" opacity={0.6} />
        <path d="M-60,-150 L-70,-210 L70,-210 L60,-150 Z" fill="#aab1b5" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-212} rx={92} ry={20} fill="#c9d0d4" stroke={INK} strokeWidth={5} />
      </g>
      <Hand x={640} y={560} s={1.4} rot={150 + tip * 0.3} sleeve="#b9a36a" skin="#b07a52" />
      <Hand x={900} y={300} s={1.4} rot={-130 + tip * 0.4} sleeve="#b9a36a" skin="#b07a52" />
    </g>
  );
};

/** C9 — SH17 (b): washing an EMPTY cup — scrub motion, water drips. */
export const WashCupInsert: React.FC<{f: number}> = ({f}) => {
  const a = Math.sin(f / 3.2) * 14;
  const scrub = Math.sin(f / 2.2) * 40;
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#56606a" />
      <ellipse cx={960} cy={820} rx={640} ry={220} fill="#9aa3a8" stroke={INK} strokeWidth={6} />
      <ellipse cx={960} cy={800} rx={580} ry={180} fill="#6d8590" />
      {Array.from({length: 10}).map((_, i) => (
        <ellipse key={i} cx={620 + i * 70} cy={790 + Math.sin(f / 6 + i) * 14} rx={40} ry={6} fill="#dfe8ec" opacity={0.5} />
      ))}
      <g transform={`translate(960 560) rotate(${a + 160})`}>
        <TeaCup x={0} y={0} s={4.6} tea="empty" />
      </g>
      {/* drips falling from the upturned cup */}
      {[0, 1, 2, 3].map((i) => {
        const ph = (f * 9 + i * 37) % 150;
        return <ellipse key={i} cx={900 + i * 40} cy={600 + ph} rx={7} ry={12} fill="#dfeef5" opacity={1 - ph / 150} />;
      })}
      {/* scrubbing hand (inside the cup mouth) + holding hand */}
      <Hand x={1010 + scrub} y={470} s={1.3} rot={-150 + scrub * 0.3} sleeve="#b9a36a" skin="#b07a52" />
      <Hand x={760} y={600} s={1.3} rot={110 + a} sleeve="#b9a36a" skin="#b07a52" />
      {Array.from({length: 6}).map((_, i) => (
        <circle key={i} cx={960 + Math.sin(i * 2.1 + f / 5) * 90} cy={470 + Math.cos(i * 1.7 + f / 6) * 40} r={8 + (i % 3) * 4} fill="#ffffff" opacity={0.55} stroke="#c9d3d8" strokeWidth={1.5} />
      ))}
    </g>
  );
};

/** C18 — SH11: the late father: a framed drawn silhouette (no face) above a shelf of medicine bottles. */
export const FatherPhotoInsert: React.FC<{p: number}> = ({p}) => (
  <g>
    <PlasterWall x={0} y={0} w={1920} h={1080} color="#c9bda0" seed={5} damp={0.5} />
    <rect x={0} y={0} width={1920} height={1080} fill="#2a2018" opacity={0.25} />
    {/* nail + string */}
    <path d="M960,120 L800,250 M960,120 L1120,250" stroke="#4a3a2a" strokeWidth={3} />
    <circle cx={960} cy={118} r={7} fill="#6a6a6a" stroke={INK} strokeWidth={2} />
    {/* frame */}
    <g transform={`rotate(${-2 + p * 0.5} 960 420)`}>
      <rect x={760} y={240} width={400} height={480} fill="#5a3820" stroke={INK} strokeWidth={5} />
      <rect x={790} y={270} width={340} height={420} fill="#d8cdb4" stroke={INK} strokeWidth={3} />
      <rect x={790} y={270} width={340} height={420} fill="#8a7a62" opacity={0.25} />
      {/* faceless head-and-shoulders silhouette, sepia */}
      <ellipse cx={960} cy={430} rx={70} ry={86} fill="#5e4a38" />
      <path d="M840,690 Q850,560 960,540 Q1070,560 1080,690 Z" fill="#5e4a38" />
      <path d="M930,540 L960,600 L990,540" fill="#d8cdb4" opacity={0.5} />
      <rect x={790} y={270} width={340} height={420} fill="none" stroke="#3a2614" strokeWidth={10} opacity={0.4} />
    </g>
    {/* shelf with medicine */}
    <rect x={520} y={860} width={880} height={26} fill="#6a4226" stroke={INK} strokeWidth={4} />
    {[
      [600, 90, '#6b3a1f'],
      [700, 120, '#e8e4da'],
      [800, 76, '#5a6e3a'],
      [1150, 110, '#6b3a1f'],
      [1260, 86, '#e8e4da'],
    ].map(([x, h, c], i) => (
      <g key={i}>
        <rect x={(x as number) - 26} y={860 - (h as number)} width={52} height={h as number} rx={8} fill={c as string} stroke={INK} strokeWidth={3} opacity={0.95} />
        <rect x={(x as number) - 18} y={860 - (h as number) - 18} width={36} height={20} rx={3} fill="#3a3a3a" stroke={INK} strokeWidth={2} />
        <rect x={(x as number) - 22} y={860 - (h as number) * 0.65} width={44} height={(h as number) * 0.35} fill="#fbf6ea" opacity={0.8} />
      </g>
    ))}
    {/* blister strip of tablets */}
    <g transform="translate(900 820) rotate(-6)">
      <rect x={0} y={0} width={180} height={50} rx={6} fill="#c9ced2" stroke={INK} strokeWidth={3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={22 + i * 34} cy={25} r={11} fill={i < 3 ? '#9aa0a4' : '#eef1f2'} stroke={INK} strokeWidth={1.5} />
      ))}
    </g>
  </g>
);

/** C16 — SH77: hands carrying only a book and a geometry box (clean white sleeves). */
export const BookGeoInsert: React.FC<{f: number}> = ({f}) => {
  const bob = Math.sin(f / 8) * 6;
  return (
    <g>
      <PlasterWall x={0} y={0} w={1920} h={1080} color="#e6dcc2" seed={7} damp={0.3} />
      <rect x={0} y={700} width={1920} height={380} fill="#8fae94" />
      <g transform={`translate(0 ${bob})`}>
        {/* left hand: the maths book; right hand: the geometry box — nothing else */}
        <g transform="translate(720 560) rotate(-6)">
          <Book kind="maths" x={0} y={0} s={3.4} worn={0.2} />
        </g>
        <Hand x={560} y={760} s={1.6} rot={35} sleeve="#fbfaf6" skin="#b07a52" />
        <g transform="translate(1290 600) rotate(8)">
          <GeometryBox x={0} y={0} s={3.2} />
        </g>
        <Hand x={1330} y={760} s={1.6} rot={-20} sleeve="#fbfaf6" skin="#b07a52" />
      </g>
    </g>
  );
};

/** C17 — SH89: the first page of Mithu's own account book; the pledge is ALREADY written.
 *  `open` 0..1 flips the cover; `finger` 0..1 slides his finger in under the line. */
export const PledgePageInsert: React.FC<{open: number; finger: number}> = ({open, finger}) => {
  const o = clamp(open);
  const coverW = 1180 * Math.cos(o * Math.PI); // 1180 → -1180 (flips over the spine at x=370)
  return (
    <g>
      <DeskTop color="#6e5338" />
      <PaperPage x={370} y={120} w={1180} h={840} ruled={84} margin color="#fdfaf0">
        <T x={960} y={520} s={70} w={600} c="#1f2a5a" a="middle">
          আম্মা আর ভোর চারটায় উঠবো না।
        </T>
        <path d="M560,560 q400,18 800,0" stroke="#1f2a5a" strokeWidth={3} fill="none" opacity={0.5} />
      </PaperPage>
      {/* cover (tan হিসাব khata) flipping open to the left */}
      {o < 1 ? (
        <g>
          <path d={`M370,110 L${370 + coverW},${110 - 30 * Math.sin(o * Math.PI)} L${370 + coverW},${970 + 30 * Math.sin(o * Math.PI)} L370,970 Z`} fill={coverW > 0 ? '#c9b37a' : '#e9dfc6'} stroke={INK} strokeWidth={4} />
          {coverW > 300 ? (
            <g opacity={clamp((coverW - 300) / 400)} transform={`translate(370 0) scale(${coverW / 1180} 1) translate(-370 0)`}>
              {/* label foreshortens WITH the cover, so it never spills over the pledge page */}
              <rect x={370 + 1180 * 0.3} y={200} width={1180 * 0.4} height={110} rx={8} fill="#f3ead6" stroke={INK} strokeWidth={3} />
              <T x={370 + 1180 * 0.5} y={278} s={64} w={400} c="#2a1d18" a="middle">
                হিসাব
              </T>
            </g>
          ) : null}
        </g>
      ) : null}
      {finger > 0 ? <Hand x={1460 - 200 * clamp(finger)} y={640 + 40 * (1 - clamp(finger))} s={1.25} rot={-35} sleeve="#fbfaf6" skin="#b07a52" /> : null}
    </g>
  );
};

export {shade};
