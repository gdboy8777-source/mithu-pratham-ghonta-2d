import React from 'react';

/** Time-of-day colour grade applied over a whole frame (characters included) so lighting stays consistent. */
export const GRADES: Record<string, {mul?: string; mulOp?: number; add?: string; addOp?: number}> = {
  morning: {add: '#fff4dc', addOp: 0.06},
  day: {},
  afternoon: {mul: '#ffe2b8', mulOp: 0.25, add: '#ffd9a0', addOp: 0.05},
  dawn4: {mul: '#26386e', mulOp: 0.78},
  dawn: {mul: '#7d86b8', mulOp: 0.45, add: '#ffb27a', addOp: 0.08},
  rain: {mul: '#9fb0c0', mulOp: 0.5},
  night: {mul: '#2c3d70', mulOp: 0.72},
  neutral: {mul: '#f2efe8', mulOp: 0.15},
};

export const Grade: React.FC<{tod: string; glows?: {x: number; y: number; r: number; color?: string; strength?: number}[]}> = ({tod, glows = []}) => {
  const g = GRADES[tod] ?? {};
  return (
    <g pointerEvents="none">
      {g.mul ? <rect x={0} y={0} width={1920} height={1080} fill={g.mul} opacity={g.mulOp} style={{mixBlendMode: 'multiply'}} /> : null}
      {g.add ? <rect x={0} y={0} width={1920} height={1080} fill={g.add} opacity={g.addOp} style={{mixBlendMode: 'screen'}} /> : null}
      {glows.map((gl, i) => (
        <circle key={i} cx={gl.x} cy={gl.y} r={gl.r} fill={gl.color === 'bulb' ? 'url(#bulbGlow)' : 'url(#amberGlow)'} opacity={gl.strength ?? 1} style={{mixBlendMode: 'screen'}} />
      ))}
    </g>
  );
};

/** Converts a world point to screen point for the given camera at depth 1 (for placing glows). */
export const toScreen = (cam: {x: number; y: number; zoom: number}, wx: number, wy: number) => ({x: 960 + (wx - cam.x) * cam.zoom, y: 540 + (wy - cam.y) * cam.zoom, s: cam.zoom});
