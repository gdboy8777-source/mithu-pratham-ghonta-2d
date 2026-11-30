import React from 'react';

export type Cam = {x: number; y: number; zoom: number};

/** Metres → world units. Characters are placed in sets with scale CHAR_SCALE (4 local units per cm × 0.62). */
export const M = 248;
export const CHAR_SCALE = 0.62;

/**
 * A parallax layer. Sets are authored so that all layers line up at the set's default camera (`base`).
 * When the shot camera moves/zooms away from `base`, layers with depth < 1 move less (background),
 * depth > 1 move more (foreground).
 */
export const Layer: React.FC<{cam: Cam; base: Cam; depth: number; children: React.ReactNode; opacity?: number}> = ({cam, base, depth, children, opacity}) => {
  const ex = base.x + (cam.x - base.x) * depth;
  const ey = base.y + (cam.y - base.y) * depth;
  const z = base.zoom + (cam.zoom - base.zoom) * depth;
  return (
    <g transform={`translate(960 540) scale(${z}) translate(${-ex} ${-ey})`} opacity={opacity}>
      {children}
    </g>
  );
};

export const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, zoom: a.zoom + (b.zoom - a.zoom) * t});

export type SetProps = {
  cam?: Cam;
  tod?: string;
  frame?: number;
  actors?: React.ReactNode; // drawn in the action plane (depth 1), between set midground and foreground
  actorsBack?: React.ReactNode; // drawn behind midground furniture (e.g. people behind a counter)
  fg?: React.ReactNode; // extra foreground overlays
  hideFg?: boolean;
  only?: 'bg' | 'mg' | 'fg'; // layer breakdown rendering
  uid?: string; // suffix for SVG ids when several sets share one document
};
