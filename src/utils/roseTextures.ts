import * as THREE from 'three';
import { seeded } from './windNoise';

// Linear, single-channel relief for the standard material. Leaf laterals
// branch from the midrib, while petal folds radiate away from the claw.
export function relief(leaf: boolean) {
  const n = 256;
  const data = new Uint8Array(n * n);
  const random = seeded(926);
  const ridge = (x: number) => Math.pow(Math.max(0, Math.cos(x)), 14);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x / n - 0.5) * 2,
        v = y / n;
      const line = leaf
        ? 0.36 * Math.exp(-Math.abs(u) * 42) + 0.18 * ridge(45 * v - Math.abs(u) * 7)
        : 0.125 * ridge(56 * u + 3 * Math.sin(v * 4 + u * 6)) + 0.045 * Math.cos(163 * u + 8 * v);
      data[y * n + x] = 255 * (0.34 + line + random() * 0.1);
    }
  const tex = new THREE.DataTexture(data, n, n, THREE.RedFormat);
  tex.generateMipmaps = true;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}
