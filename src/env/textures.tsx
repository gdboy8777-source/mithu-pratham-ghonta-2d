import React from 'react';
import {INK} from '../design/tokens';
import {rand, shade, smoothClosed, Pt} from '../utils/geom';

// Procedural, deterministic material textures. All take a seed so the same set always draws identically.

export const WoodPlanks: React.FC<{x: number; y: number; w: number; h: number; color?: string; plank?: number; vertical?: boolean; seed?: number; outline?: boolean; wear?: number}> = ({x, y, w, h, color = '#7a4f2e', plank = 34, vertical = false, seed = 1, outline = true, wear = 0.5}) => {
  const n = Math.max(1, Math.round((vertical ? w : h) / plank));
  const ps = (vertical ? w : h) / n;
  const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = rand(seed * 31 + i);
    const c = shade(color, (r - 0.5) * 0.18);
    const px = vertical ? x + i * ps : x;
    const py = vertical ? y : y + i * ps;
    const pw = vertical ? ps : w;
    const ph = vertical ? h : ps;
    els.push(<rect key={`p${i}`} x={px} y={py} width={pw} height={ph} fill={c} />);
    const lines = 3 + Math.floor(r * 3);
    for (let k = 0; k < lines; k++) {
      const off = (k + 0.5) / lines;
      const amp = 1.5 + rand(seed + i * 7 + k) * 2.5;
      if (vertical) {
        const gx = px + pw * off;
        els.push(<path key={`g${i}_${k}`} d={`M${gx},${py} C${gx + amp},${py + ph * 0.3} ${gx - amp},${py + ph * 0.6} ${gx + amp * 0.5},${py + ph}`} stroke={shade(c, -0.18)} strokeWidth={1.1} fill="none" opacity={0.55} />);
      } else {
        const gy = py + ph * off;
        els.push(<path key={`g${i}_${k}`} d={`M${px},${gy} C${px + pw * 0.3},${gy + amp} ${px + pw * 0.6},${gy - amp} ${px + pw},${gy + amp * 0.5}`} stroke={shade(c, -0.18)} strokeWidth={1.1} fill="none" opacity={0.55} />);
      }
    }
    if (r > 0.55) {
      const kx = vertical ? px + pw * (0.3 + 0.4 * rand(seed + i)) : px + pw * rand(seed + i * 3);
      const ky = vertical ? py + ph * rand(seed + i * 5) : py + ph * 0.5;
      els.push(<ellipse key={`k${i}`} cx={kx} cy={ky} rx={vertical ? 3 : 6} ry={vertical ? 6 : 3} fill={shade(c, -0.3)} opacity={0.7} />);
    }
    if (wear > 0 && rand(seed * 3 + i) < wear * 0.5) {
      els.push(<rect key={`w${i}`} x={px + (vertical ? 2 : pw * 0.2)} y={py + (vertical ? ph * 0.15 : 2)} width={vertical ? pw - 4 : pw * 0.3} height={vertical ? ph * 0.2 : ph - 4} fill={shade(c, 0.14)} opacity={0.35} />);
    }
    if (i > 0) els.push(<line key={`s${i}`} x1={vertical ? px : x} y1={vertical ? y : py} x2={vertical ? px : x + w} y2={vertical ? y + h : py} stroke={shade(color, -0.45)} strokeWidth={1.6} />);
  }
  return (
    <g>
      {els}
      {outline ? <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={2.5} /> : null}
    </g>
  );
};

/** Plaster wall with lower band, chipped patches showing brick, damp stains. */
export const PlasterWall: React.FC<{x: number; y: number; w: number; h: number; color?: string; band?: string; bandH?: number; seed?: number; damp?: number; chips?: number}> = ({x, y, w, h, color = '#efe6cf', band, bandH = 0, seed = 2, damp = 0.5, chips = 6}) => {
  const els: React.ReactNode[] = [];
  els.push(<rect key="b" x={x} y={y} width={w} height={h} fill={color} />);
  // soft tonal variation
  for (let i = 0; i < 9; i++) {
    const r1 = rand(seed * 11 + i);
    const r2 = rand(seed * 13 + i);
    els.push(<ellipse key={`v${i}`} cx={x + w * r1} cy={y + h * r2} rx={w * (0.08 + 0.12 * rand(seed + i))} ry={h * (0.06 + 0.1 * rand(seed + 2 * i))} fill={shade(color, (rand(seed * 7 + i) - 0.5) * 0.08)} opacity={0.6} />);
  }
  if (band) {
    els.push(<rect key="band" x={x} y={y + h - bandH} width={w} height={bandH} fill={band} />);
    els.push(<rect key="bandl" x={x} y={y + h - bandH - 5} width={w} height={5} fill={shade(band, -0.2)} />);
    for (let i = 0; i < 12; i++) {
      const r = rand(seed * 17 + i);
      els.push(<rect key={`bs${i}`} x={x + w * r} y={y + h - bandH + bandH * rand(seed + i * 9) * 0.7} width={10 + 30 * rand(seed + i)} height={3 + 4 * rand(seed * 2 + i)} fill={shade(band, 0.12)} opacity={0.6} />);
    }
  }
  // damp stains from the bottom / under windows
  for (let i = 0; i < Math.round(damp * 5); i++) {
    const cx = x + w * rand(seed * 23 + i);
    const sh = h * (0.12 + 0.2 * rand(seed * 29 + i));
    els.push(<path key={`d${i}`} d={`M${cx - 40},${y + h} Q${cx - 30},${y + h - sh} ${cx},${y + h - sh * 1.1} Q${cx + 35},${y + h - sh * 0.9} ${cx + 50},${y + h}Z`} fill={shade(color, -0.25)} opacity={0.18} />);
  }
  // chipped plaster revealing brick
  for (let i = 0; i < chips; i++) {
    const cx = x + 30 + (w - 60) * rand(seed * 37 + i);
    const cy = y + 30 + (h - 60) * rand(seed * 41 + i);
    const s = 8 + 12 * rand(seed * 43 + i); // m1: smaller, quieter chips (no floating 'leaves')
    const pts: Pt[] = Array.from({length: 7}).map((_, k) => {
      const a = (k / 7) * Math.PI * 2;
      const rr = s * (0.6 + 0.5 * rand(seed * 47 + i * 7 + k));
      return [cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr * 0.8] as Pt;
    });
    els.push(<path key={`c${i}`} d={smoothClosed(pts, 0.6)} fill="#b98a72" stroke={shade(color, -0.22)} strokeWidth={1.2} opacity={0.6} />);
    if (s > 14) els.push(<path key={`cl${i}`} d={`M${cx - s},${cy} L${cx + s},${cy} M${cx - s * 0.4},${cy - s * 0.6} L${cx - s * 0.4},${cy} M${cx + s * 0.5},${cy} L${cx + s * 0.5},${cy + s * 0.6}`} stroke="#8a4a33" strokeWidth={1.4} opacity={0.8} />);
  }
  return <g>{els}</g>;
};

/** Exposed brick wall. */
export const BrickWall: React.FC<{x: number; y: number; w: number; h: number; color?: string; seed?: number; bh?: number; soot?: number}> = ({x, y, w, h, color = '#a65a3e', seed = 3, bh = 18, soot = 0}) => {
  const els: React.ReactNode[] = [];
  els.push(<rect key="m" x={x} y={y} width={w} height={h} fill="#8d7a68" />);
  const bw = bh * 2.6;
  const rows = Math.ceil(h / bh);
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * bw * 0.5;
    for (let cx = x - off; cx < x + w; cx += bw) {
      const rr = rand(seed * 101 + r * 37 + Math.round(cx));
      const bx = Math.max(x, cx + 1.5);
      const bxe = Math.min(x + w, cx + bw - 1.5);
      if (bxe - bx < 3) continue;
      els.push(<rect key={`${r}_${cx.toFixed(0)}`} x={bx} y={y + r * bh + 1.5} width={bxe - bx} height={Math.min(bh - 3, y + h - (y + r * bh + 1.5))} fill={shade(color, (rr - 0.5) * 0.25)} />);
    }
  }
  if (soot > 0) els.push(<rect key="soot" x={x} y={y} width={w} height={h * 0.6} fill="url(#sootGrad)" opacity={soot} />);
  return <g>{els}</g>;
};

/** Corrugated tin sheet (vertical ridges), with rust patches. */
export const CorrugatedTin: React.FC<{x: number; y: number; w: number; h: number; color?: string; ridge?: number; seed?: number; rust?: number; horizontal?: boolean}> = ({x, y, w, h, color = '#8d9497', ridge = 14, seed = 4, rust = 0.4, horizontal = false}) => {
  const els: React.ReactNode[] = [];
  els.push(<rect key="b" x={x} y={y} width={w} height={h} fill={color} />);
  const n = Math.ceil((horizontal ? h : w) / ridge);
  for (let i = 0; i < n; i++) {
    const p = (horizontal ? y : x) + i * ridge;
    if (horizontal) {
      els.push(<rect key={`l${i}`} x={x} y={p} width={w} height={ridge * 0.35} fill={shade(color, 0.18)} opacity={0.8} />);
      els.push(<rect key={`d${i}`} x={x} y={p + ridge * 0.6} width={w} height={ridge * 0.3} fill={shade(color, -0.2)} opacity={0.8} />);
    } else {
      els.push(<rect key={`l${i}`} x={p} y={y} width={ridge * 0.35} height={h} fill={shade(color, 0.18)} opacity={0.8} />);
      els.push(<rect key={`d${i}`} x={p + ridge * 0.6} y={y} width={ridge * 0.3} height={h} fill={shade(color, -0.2)} opacity={0.8} />);
    }
  }
  for (let i = 0; i < Math.round(rust * 8); i++) {
    const cx = x + w * rand(seed * 53 + i);
    const cy = y + h * rand(seed * 59 + i);
    const s = 10 + 40 * rand(seed * 61 + i);
    els.push(<ellipse key={`r${i}`} cx={cx} cy={cy} rx={s} ry={s * 0.6} fill="#9a5a32" opacity={0.28 + 0.2 * rand(seed + i)} />);
    els.push(<path key={`rs${i}`} d={`M${cx},${cy} l${2 - 4 * rand(seed + i)},${s * 1.6}`} stroke="#8a4c2a" strokeWidth={3} opacity={0.3} />);
  }
  return <g>{els}</g>;
};

/** Concrete / packed-earth floor with speckle, cracks and water marks. */
export const Floor: React.FC<{x: number; y: number; w: number; h: number; color?: string; seed?: number; cracks?: number; wet?: number}> = ({x, y, w, h, color = '#a8a094', seed = 5, cracks = 4, wet = 0.3}) => {
  const els: React.ReactNode[] = [];
  els.push(<rect key="b" x={x} y={y} width={w} height={h} fill={color} />);
  for (let i = 0; i < 160; i++) {
    els.push(<circle key={`s${i}`} cx={x + w * rand(seed * 71 + i)} cy={y + h * rand(seed * 73 + i)} r={0.8 + 1.8 * rand(seed + i)} fill={shade(color, rand(seed * 3 + i) > 0.5 ? -0.25 : 0.2)} opacity={0.5} />);
  }
  for (let i = 0; i < cracks; i++) {
    const sx = x + w * rand(seed * 79 + i);
    const sy = y + h * rand(seed * 83 + i);
    let d = `M${sx},${sy}`;
    let cx = sx;
    let cy = sy;
    for (let k = 0; k < 5; k++) {
      cx += 20 + 30 * rand(seed + i * 11 + k);
      cy += (rand(seed * 2 + i * 13 + k) - 0.5) * 24;
      d += ` L${cx},${cy}`;
    }
    els.push(<path key={`c${i}`} d={d} stroke={shade(color, -0.35)} strokeWidth={1.4} fill="none" opacity={0.7} />);
  }
  for (let i = 0; i < Math.round(wet * 6); i++) {
    els.push(<ellipse key={`w${i}`} cx={x + w * rand(seed * 89 + i)} cy={y + h * rand(seed * 97 + i)} rx={30 + 60 * rand(seed + i)} ry={8 + 14 * rand(seed * 5 + i)} fill={shade(color, -0.18)} opacity={0.35} />);
  }
  return <g>{els}</g>;
};

/** Tree: trunk + layered canopy blobs. */
export const Tree: React.FC<{x: number; y: number; s?: number; seed?: number; color?: string; kind?: 'round' | 'palm' | 'mango'; tint?: number}> = ({x, y, s = 1, seed = 6, color = '#4f7d43', kind = 'round', tint = 0}) => {
  const c = shade(color, tint);
  if (kind === 'palm') {
    const leaves = Array.from({length: 9}).map((_, i) => {
      const a = -Math.PI / 2 + (i - 4) * 0.42 + (rand(seed + i) - 0.5) * 0.2;
      const L = 150 + 40 * rand(seed * 3 + i);
      const ex = Math.cos(a) * L;
      const ey = Math.sin(a) * L * 0.6 + 60;
      return <path key={i} d={`M0,0 Q${ex * 0.5},${ey * 0.2 - 50} ${ex},${ey} Q${ex * 0.45},${ey * 0.3 - 20} 0,0Z`} fill={shade(c, (rand(seed + i * 5) - 0.5) * 0.2)} stroke={INK} strokeWidth={2} />;
    });
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-10,0 Q-30,-200 -6,-420 L10,-420 Q-10,-200 12,0Z" fill="#7d6a52" stroke={INK} strokeWidth={2.5} />
        {[...Array(10)].map((_, i) => (
          <path key={i} d={`M${-12 - i * 1.2},${-40 - i * 38} l${22 + i * 1.5},-4`} stroke="#5f503d" strokeWidth={2} />
        ))}
        <g transform="translate(0 -420)">{leaves}</g>
      </g>
    );
  }
  const blobs = Array.from({length: kind === 'mango' ? 14 : 10}).map((_, i) => {
    const a = rand(seed * 7 + i) * Math.PI * 2;
    const r = 60 + 70 * rand(seed * 11 + i);
    return {cx: Math.cos(a) * r * 1.3, cy: -320 + Math.sin(a) * r * 0.8, r: 70 + 50 * rand(seed * 13 + i)};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-22,0 Q-14,-150 -26,-260 L-60,-320 M-22,0" fill="none" />
      <path d="M-24,0 Q-16,-140 -30,-250 Q-10,-240 -4,-300 Q4,-240 20,-260 Q14,-140 26,0Z" fill="#6b5442" stroke={INK} strokeWidth={2.5} />
      {blobs.map((b, i) => (
        <circle key={`o${i}`} cx={b.cx} cy={b.cy} r={b.r + 3} fill={INK} />
      ))}
      {blobs.map((b, i) => (
        <circle key={`f${i}`} cx={b.cx} cy={b.cy} r={b.r} fill={shade(c, (rand(seed * 17 + i) - 0.5) * 0.18)} />
      ))}
      {blobs.map((b, i) => (
        <circle key={`h${i}`} cx={b.cx - b.r * 0.25} cy={b.cy - b.r * 0.3} r={b.r * 0.5} fill={shade(c, 0.15)} opacity={0.5} />
      ))}
      {blobs.slice(0, 5).map((b, i) => (
        <circle key={`s${i}`} cx={b.cx + b.r * 0.2} cy={b.cy + b.r * 0.35} r={b.r * 0.55} fill={shade(c, -0.22)} opacity={0.45} />
      ))}
    </g>
  );
};

/** Iron window grille in a frame. */
export const GrilleWindow: React.FC<{x: number; y: number; w: number; h: number; frame?: string; bars?: number; outside?: React.ReactNode; shutterOpen?: boolean; id: string}> = ({x, y, w, h, frame = '#3f6f6a', bars = 7, outside, shutterOpen = true, id}) => (
  <g>
    <clipPath id={id}>
      <rect x={x} y={y} width={w} height={h} />
    </clipPath>
    <rect x={x} y={y} width={w} height={h} fill="#cfe3e8" />
    <g clipPath={`url(#${id})`}>{outside}</g>
    {Array.from({length: bars}).map((_, i) => (
      <rect key={i} x={x + ((i + 1) * w) / (bars + 1) - 3} y={y} width={6} height={h} fill="#2d2b2a" />
    ))}
    <rect x={x} y={y + h * 0.5 - 3} width={w} height={6} fill="#2d2b2a" />
    <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill="none" stroke={frame} strokeWidth={20} />
    <rect x={x - 20} y={y - 20} width={w + 40} height={h + 40} fill="none" stroke={INK} strokeWidth={2.5} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={2} />
    {shutterOpen ? (
      <g>
        <rect x={x - 20 - w * 0.32} y={y - 20} width={w * 0.32} height={h + 40} fill={frame} stroke={INK} strokeWidth={2.5} />
        <rect x={x + w + 20} y={y - 20} width={w * 0.32} height={h + 40} fill={frame} stroke={INK} strokeWidth={2.5} />
        {[0.25, 0.5, 0.75].map((k) => (
          <g key={k}>
            <line x1={x - 20 - w * 0.32 + 8} y1={y - 20 + (h + 40) * k} x2={x - 28} y2={y - 20 + (h + 40) * k} stroke={shade(frame, -0.25)} strokeWidth={3} />
            <line x1={x + w + 28} y1={y - 20 + (h + 40) * k} x2={x + w + 20 + w * 0.32 - 8} y2={y - 20 + (h + 40) * k} stroke={shade(frame, -0.25)} strokeWidth={3} />
          </g>
        ))}
      </g>
    ) : null}
    <rect x={x - 30} y={y + h + 20} width={w + 60} height={14} fill="#d8cfbc" stroke={INK} strokeWidth={2} />
  </g>
);

/** Sky with time-of-day gradient. Requires unique id. */
export const SKY: Record<string, [string, string]> = {
  day: ['#a9cfe6', '#e9f1ee'],
  morning: ['#9cc6e0', '#f3ead2'],
  dawn4: ['#0c1630', '#1e2f55'],
  dawn: ['#3d4f7a', '#f0b27a'],
  rain: ['#6f7c88', '#a9b2b8'],
  afternoon: ['#9ec2da', '#f6dfb4'],
  night: ['#0a1124', '#1b2846'],
};
export const Sky: React.FC<{x: number; y: number; w: number; h: number; tod: string; id: string}> = ({x, y, w, h, tod, id}) => {
  const [a, b] = SKY[tod] ?? SKY.day;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      {tod === 'dawn4' || tod === 'night'
        ? Array.from({length: 40}).map((_, i) => <circle key={i} cx={x + w * rand(i * 3.1)} cy={y + h * 0.7 * rand(i * 5.7)} r={1 + rand(i) * 1.4} fill="#ffffff" opacity={0.35 + 0.4 * rand(i * 2)} />)
        : null}
      {tod === 'day' || tod === 'morning' || tod === 'afternoon'
        ? [0.15, 0.5, 0.8].map((k, i) => (
            <g key={i} opacity={0.85}>
              <ellipse cx={x + w * k} cy={y + h * (0.18 + 0.1 * i)} rx={150} ry={34} fill="#ffffff" />
              <ellipse cx={x + w * k + 70} cy={y + h * (0.18 + 0.1 * i) - 20} rx={90} ry={34} fill="#ffffff" />
            </g>
          ))
        : null}
      {tod === 'rain'
        ? [0.1, 0.45, 0.75].map((k, i) => <ellipse key={i} cx={x + w * k} cy={y + h * (0.15 + 0.08 * i)} rx={360} ry={70} fill="#5e6a75" opacity={0.6} />)
        : null}
    </g>
  );
};

/** Animated rain overlay; frame drives positions deterministically. */
export const Rain: React.FC<{w: number; h: number; frame: number; density?: number; x?: number; y?: number; opacity?: number}> = ({w, h, frame, density = 220, x = 0, y = 0, opacity = 0.55}) => (
  <g opacity={opacity}>
    {Array.from({length: density}).map((_, i) => {
      const sx = x + w * rand(i * 1.37);
      const speed = 38 + 18 * rand(i * 2.1);
      const sy = y + ((rand(i * 3.3) * h + frame * speed) % (h + 80)) - 40;
      const len = 26 + 22 * rand(i * 4.7);
      return <line key={i} x1={sx} y1={sy} x2={sx - len * 0.18} y2={sy + len} stroke="#e4eef5" strokeWidth={1.6} strokeLinecap="round" />;
    })}
  </g>
);

/** Puddle with expanding ripples (frame-driven). */
export const Puddle: React.FC<{cx: number; cy: number; rx: number; ry: number; frame: number; seed?: number; sky?: string}> = ({cx, cy, rx, ry, frame, seed = 1, sky = '#8b98a3'}) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={sky} opacity={0.85} />
    <ellipse cx={cx - rx * 0.2} cy={cy - ry * 0.25} rx={rx * 0.5} ry={ry * 0.3} fill="#c5d0d8" opacity={0.5} />
    {Array.from({length: 4}).map((_, i) => {
      const t = ((frame + i * 11 + seed * 7) % 44) / 44;
      const px = cx + (rand(seed * 5 + i + Math.floor((frame + i * 11) / 44)) - 0.5) * rx * 1.2;
      const py = cy + (rand(seed * 9 + i + Math.floor((frame + i * 11) / 44)) - 0.5) * ry * 0.8;
      return <ellipse key={i} cx={px} cy={py} rx={4 + t * rx * 0.35} ry={(4 + t * rx * 0.35) * (ry / rx)} fill="none" stroke="#eef4f7" strokeWidth={1.6} opacity={1 - t} />;
    })}
  </g>
);

/** Bengali sign board. */
export const SignBoard: React.FC<{x: number; y: number; w: number; h: number; text: string; bg?: string; fg?: string; size?: number; sub?: string}> = ({x, y, w, h, text, bg = '#1f5e3a', fg = '#fbf3df', size = 44, sub}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={6} fill={bg} stroke={INK} strokeWidth={3} />
    <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx={4} fill="none" stroke={shade(bg, 0.3)} strokeWidth={2} />
    <text x={x + w / 2} y={y + h / 2 + size * 0.36 - (sub ? size * 0.3 : 0)} fontFamily="Hind Siliguri" fontWeight={700} fontSize={size} textAnchor="middle" fill={fg}>
      {text}
    </text>
    {sub ? (
      <text x={x + w / 2} y={y + h / 2 + size * 0.75} fontFamily="Hind Siliguri" fontWeight={500} fontSize={size * 0.45} textAnchor="middle" fill={fg} opacity={0.85}>
        {sub}
      </text>
    ) : null}
  </g>
);

export const TextureDefs: React.FC = () => (
  <defs>
    <linearGradient id="sootGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1d1715" stopOpacity="0.9" />
      <stop offset="1" stopColor="#1d1715" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="amberGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffb257" stopOpacity="0.85" />
      <stop offset="0.5" stopColor="#ff8a2a" stopOpacity="0.3" />
      <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="bulbGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff2c4" stopOpacity="0.9" />
      <stop offset="0.4" stopColor="#ffd77a" stopOpacity="0.35" />
      <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
    </radialGradient>
  </defs>
);
