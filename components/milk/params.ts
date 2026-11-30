// Shared constants, mutable animation parameters and crown maths for the "Milk in Motion" scene.
// The GSAP master timeline writes into a MilkParams object; the 3D components read it every frame,
// so nothing here goes through React state.

export const GLASS = { R: 0.62, wall: 0.045, base: 0.16, H: 1.9 };
export const MILK_R = GLASS.R - GLASS.wall - 0.004;
export const Y_BOTTOM = GLASS.base;
export const Y_TOP = GLASS.H - 0.02; // milk level 1 = brim
export const STREAM_TOP = 3.5;

export const CROWN_START = 9; // seconds
export const CROWN_DURATION = 4.6; // seconds of crown life (timeline seconds)
export const TOTAL = 18.6; // timeline length including final hold and drain

export type MilkParams = {
  level: number; // 0..1 fill
  head: number; // leading end of the pour stream, 0 = at the top, 1 = at the milk surface
  tail: number; // trailing end of the stream, used to cut the pour off
  crown: number; // 0..1 life of the crown splash
  cam: number; // 0..1 camera push-in
  time: number; // current timeline time in seconds
  pour: boolean; // show the stream
  particles: boolean; // show droplets
};

export const makeParams = (): MilkParams => ({ level: 0, head: 0, tail: 0, crown: 0, cam: 0, time: 0, pour: true, particles: true });

export const surfaceY = (level: number) => Y_BOTTOM + Math.max(0, Math.min(1, level)) * (Y_TOP - Y_BOTTOM);

export const STAGES = [
  { label: "Empty glass", from: 0, to: 2 },
  { label: "Pour begins", from: 2, to: 5 },
  { label: "Level rises", from: 5, to: 8 },
  { label: "Near the rim", from: 8, to: 9 },
  { label: "Crown splash", from: 9, to: 10 },
  { label: "Droplets fly", from: 10, to: 12 },
  { label: "Settling", from: 12, to: 14 },
  { label: "Final composition", from: 14, to: TOTAL },
];

export const stageAt = (t: number) => {
  for (let i = STAGES.length - 1; i >= 0; i--) if (t >= STAGES[i].from) return i;
  return 0;
};

/* ---------------- crown maths ---------------- */

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIn = (x: number) => x * x;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PEAKS = (() => {
  const r = rng(7);
  const N = 9;
  return Array.from({ length: N }, (_, i) => ({
    angle: ((i + (r() - 0.5) * 0.45) / N) * Math.PI * 2,
    height: 0.62 + r() * 0.55, // irregular peak heights
    width: 0.3 + r() * 0.13, // irregular widths (radians)
  }));
})();

export const CROWN = { r0: MILK_R * 0.8, hMax: 0.92, thick: 0.085 };

/** Rise fast, hold briefly, then collapse under gravity. */
export const heightFactor = (p: number) => easeOut(clamp(p / 0.16)) * (1 - easeIn(clamp((p - 0.42) / 0.5)));
/** The crown opens outward as it rises and closes as it falls. */
export const spreadFactor = (p: number) => easeOut(clamp(p / 0.3)) * (1 - easeIn(clamp((p - 0.5) / 0.5)));

/** Crown profile around the circle: 0..1, pointed peaks with a low sheet between them. */
export function profileAt(theta: number): number {
  let m = 0;
  for (const pk of PEAKS) {
    let d = Math.abs(((theta - pk.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    d = Math.PI - d; // circular distance
    const u = clamp(1 - d / pk.width);
    m = Math.max(m, pk.height * Math.pow(u, 1.35));
  }
  return 0.08 + 0.92 * m;
}

/** World position of a crown peak tip at crown life p. */
export function tipPosition(i: number, p: number): [number, number, number] {
  const pk = PEAKS[i % PEAKS.length];
  const hf = heightFactor(p) * CROWN.hMax * (0.08 + 0.92 * pk.height);
  const r = CROWN.r0 + spreadFactor(p) * 0.06 + hf * 0.7;
  return [Math.cos(pk.angle) * r, surfaceY(1) - 0.02 + hf, Math.sin(pk.angle) * r];
}

export const seeded = rng;
