import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_BN, INK, PAPER} from './tokens';
import {ensureFonts} from './fonts';

export const Sheet: React.FC<{title: string; subtitle?: string; code: string; children: React.ReactNode; footer?: string; pack?: string}> = ({title, subtitle, code, children, footer, pack = 'Character design pack'}) => {
  ensureFonts();
  return (
    <AbsoluteFill style={{background: PAPER, fontFamily: FONT_BN}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={PAPER} />
            <circle cx="1" cy="1" r="0.6" fill="rgba(80,60,40,0.06)" />
            <circle cx="4" cy="3.5" r="0.5" fill="rgba(80,60,40,0.05)" />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#grain)" />
        <rect x={0} y={0} width={1920} height={92} fill="#2f2326" />
        <text x={40} y={58} fontFamily={FONT_BN} fontSize={38} fontWeight={700} fill="#f6efe2">
          {title}
        </text>
        {subtitle ? (
          <text x={1880} y={56} fontFamily={FONT_BN} fontSize={24} fontWeight={500} fill="#d9c9a8" textAnchor="end">
            {subtitle}
          </text>
        ) : null}
        <text x={40} y={1062} fontFamily={FONT_BN} fontSize={18} fill="#7a6a5e">
          {`প্রথম ঘণ্টা — ${pack} · ${code} · code-built SVG, no generative or photo assets`}
        </text>
        {footer ? (
          <text x={1880} y={1062} fontFamily={FONT_BN} fontSize={18} fill="#7a6a5e" textAnchor="end">
            {footer}
          </text>
        ) : null}
        {children}
      </svg>
    </AbsoluteFill>
  );
};

export const Label: React.FC<{x: number; y: number; text: string; size?: number; weight?: number; color?: string; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, text, size = 24, weight = 500, color = INK, anchor = 'middle'}) => (
  <text x={x} y={y} fontFamily={FONT_BN} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor}>
    {text}
  </text>
);

export const Swatch: React.FC<{x: number; y: number; color: string; name: string}> = ({x, y, color, name}) => (
  <g>
    <rect x={x} y={y} width={46} height={46} rx={8} fill={color} stroke={INK} strokeWidth={2.5} />
    <text x={x + 58} y={y + 22} fontFamily={FONT_BN} fontSize={18} fill={INK}>
      {name}
    </text>
    <text x={x + 58} y={y + 42} fontFamily="monospace" fontSize={14} fill="#7a6a5e">
      {color}
    </text>
  </g>
);
