/**
 * Organic multi-octave wind noise & directional physics helpers.
 * Avoids mechanical sine repetition by combining irrational frequency ratios.
 */

export interface WindState {
  /** Base horizontal direction (+1 left-to-right, -1 during reverse sweep) */
  direction: number;
  /** Instantaneous normalized intensity [0.22 .. 2.3] */
  intensity: number;
  /** Resting ambient breeze floor */
  baseIntensity: number;
  /** Smoothed scroll-velocity contribution */
  scrollBoost: number;
  /** Continuous organic gust factor [-1 .. 1] */
  gust: number;
  /** Current Lenis / scroll velocity */
  scrollVelocity: number;
  /** Normalized page scroll progress [0 .. 1] */
  scrollProgress: number;
  /** 0..1 intensity of section-transition petal curtain swirl */
  curtainDensity: number;
  /** Whether the user prefers reduced motion */
  reducedMotion: boolean;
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
