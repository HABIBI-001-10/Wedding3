export type QualityTier = 'high' | 'medium' | 'low';

export interface QualityProfile {
  tier: QualityTier;
  dprCap: number;
  shadows: boolean;
  postProcessing: boolean;
  roseBloomCount: number;
  roseBudCount: number;
  grassCount: number;
  petalCount: number;
  terrainSegX: number;
  terrainSegZ: number;
}

export function detectQualityProfile(reducedMotion: boolean): QualityProfile {
  if (reducedMotion) {
    return {
      tier: 'low',
      dprCap: 1,
      shadows: false,
      postProcessing: false,
      roseBloomCount: 240,
      roseBudCount: 140,
      grassCount: 600,
      petalCount: 28,
      terrainSegX: 64,
      terrainSegZ: 120,
    };
  }

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const memory =
    typeof navigator !== 'undefined'
      ? (navigator as unknown as { deviceMemory?: number }).deviceMemory || 4
      : 4;

  // Check WebGL2 capability
  let hasWebGL2 = false;
  try {
    const testCanvas = document.createElement('canvas');
    hasWebGL2 = Boolean(testCanvas.getContext('webgl2'));
  } catch {
    hasWebGL2 = false;
  }

  if (!hasWebGL2 || memory <= 2 || cores <= 2) {
    return {
      tier: 'low',
      dprCap: 1.25,
      shadows: false,
      postProcessing: false,
      roseBloomCount: 320,
      roseBudCount: 180,
      grassCount: 900,
      petalCount: 80,
      terrainSegX: 72,
      terrainSegZ: 140,
    };
  }

  if (isMobile || cores < 6 || memory < 6) {
    return {
      tier: 'medium',
      dprCap: 1.5,
      shadows: false,
      postProcessing: false,
      roseBloomCount: 720,
      roseBudCount: 360,
      grassCount: 1800,
      petalCount: 150,
      terrainSegX: 96,
      terrainSegZ: 180,
    };
  }

  return {
    tier: 'high',
    dprCap: 2,
    shadows: true,
    postProcessing: true,
    roseBloomCount: 1450,
    roseBudCount: 650,
    grassCount: 3800,
    petalCount: 260,
    terrainSegX: 128,
    terrainSegZ: 240,
  };
}
