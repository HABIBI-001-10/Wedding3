export function qualityProfile() {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const compact = innerWidth < 760 || memory < 4 || navigator.hardwareConcurrency < 5;
  return {
    compact,
    dprCap: compact ? 1.35 : 1.75,
    petals: compact ? 76 : 144,
    grasses: compact ? 14 : 34,
  };
}
export type QualityProfile = ReturnType<typeof qualityProfile>;
