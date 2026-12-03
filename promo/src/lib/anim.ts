import {Easing, interpolate} from 'remotion';

/** The house curve: fast start, long silky settle. cubic-bezier(0.16, 1, 0.3, 1) */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
/** Symmetric premium in-out, used for camera moves that must start from rest. */
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
/** Accelerating curve for dives / exits. */
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

export type Ease = (t: number) => number;

/** Frame-driven tween, clamped on both sides. */
export const tw = (
  frame: number,
  start: number,
  end: number,
  from: number,
  to: number,
  ease: Ease = easeOut,
) =>
  interpolate(frame, [start, end], [from, to], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** 0 → 1 progress between two frames. */
export const prog = (frame: number, start: number, end: number, ease: Ease = easeOut) =>
  tw(frame, start, end, 0, 1, ease);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export type Rect = {x: number; y: number; w: number; h: number; r: number};

export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
  r: lerp(a.r, b.r, t),
});

/** Chain of keyframed rects: [[frame, rect], ...], eased between each pair. */
export const rectTrack = (frame: number, keys: [number, Rect][], ease: Ease = easeOut): Rect => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, r0] = keys[i];
    const [f1, r1] = keys[i + 1];
    if (frame <= f1) return lerpRect(r0, r1, prog(frame, f0, f1, ease));
  }
  return keys[keys.length - 1][1];
};

/** Generic numeric keyframe track. */
export const track = (frame: number, keys: [number, number][], ease: Ease = easeOut): number => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (frame <= f1) return lerp(v0, v1, prog(frame, f0, f1, ease));
  }
  return keys[keys.length - 1][1];
};

const hex = (c: string) => {
  const n = parseInt(c.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mixColor = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const m = A.map((v, i) => Math.round(lerp(v, B[i], t)));
  return `#${m.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
export const rgba = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};
export const colorTrack = (frame: number, keys: [number, string][], ease: Ease = easeInOut) => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, c0] = keys[i];
    const [f1, c1] = keys[i + 1];
    if (frame <= f1) return mixColor(c0, c1, prog(frame, f0, f1, ease));
  }
  return keys[keys.length - 1][1];
};

/** Deterministic pseudo-random in [0,1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
