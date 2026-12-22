export interface WindState {
  direction: number;
  intensity: number;
  scrollBoost: number;
  gust: number;
  scrollProgress: number;
  curtainDensity: number;
  /** Progress within the nearest gust, scrubbed in both directions. */
  sweep: number;
  travel: number;
  garden: number;
  reducedMotion: boolean;
}

export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function sampleWindNoise(timeSeconds: number, phaseOffset = 0): number {
  const t = timeSeconds + phaseOffset;
  const low = Math.sin(t * 0.43) * 0.52;
  const mid = Math.sin(t * 1.13 + 1.7) * 0.31;
  const high = Math.sin(t * 2.71 + 4.2) * 0.17;
  return low + mid + high;
}

export function lerp(start: number, end: number, alpha: number): number {
  return start + (end - start) * alpha;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
