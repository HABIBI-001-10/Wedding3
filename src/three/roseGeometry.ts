import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Sculpts a single organically curved rose petal mesh with cupped cross-section,
 * reflexed outer lip, and clean UVs mapped to the veined petal texture.
 */
export function createSinglePetalGeometry(
  width = 0.22,
  height = 0.26,
  cupDepth = 0.048,
  curlOut = 0.045,
  segW = 4,
  segH = 5
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  // Shift pivot to base of petal (claw)
  geo.translate(0, height * 0.5, 0);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = y / height; // 0 at base, 1 at rim
    const u = x / (width * 0.5); // -1 .. 1

    // Taper base narrowly into natural teardrop petal silhouette
    const widthProfile = Math.sin(Math.pow(v, 0.55) * Math.PI * 0.88) + 0.14 * (1 - v);
    const nx = x * Math.min(1.15, widthProfile);

    // Lateral cup + upward outward curl at rim
    const cup = (1 - u * u) * cupDepth * Math.sin(v * Math.PI);
    const reflex = Math.pow(Math.max(0, v - 0.55), 1.8) * curlOut * (1 + Math.abs(u) * 0.35);

    pos.setX(i, nx);
    pos.setZ(i, cup - reflex);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a complete multi-whorl 3D crimson rose blossom using golden-angle (137.508 deg)
 * phyllotaxis spiral: tight inner bud core, cupped middle petals, and reflexed outer petals.
 */
export function createRoseBloomGeometry(isBud = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const goldenAngle = 2.399963229728653; // ~137.5 deg in radians
  const petalCount = isBud ? 7 : 15;

  for (let i = 0; i < petalCount; i++) {
    const t = i / (petalCount - 1); // 0 inner -> 1 outer
    const width = isBud ? 0.11 + t * 0.05 : 0.10 + t * 0.16;
    const height = isBud ? 0.19 + t * 0.04 : 0.18 + t * 0.11;
    const cup = isBud ? 0.055 : 0.052 - t * 0.012;
    const curl = isBud ? 0.008 : 0.012 + Math.pow(t, 1.5) * 0.085;

    const petal = createSinglePetalGeometry(width, height, cup, curl, 3, 4);

    // Tilt outward progressively from tight bud center to open outer whorl
    const tilt = isBud ? 0.18 + t * 0.28 : 0.22 + Math.pow(t, 0.85) * 0.92;
    petal.rotateX(tilt);
    petal.translate(0, 0, isBud ? 0.02 + t * 0.032 : 0.016 + t * 0.068);
    petal.rotateY(i * goldenAngle);
    petal.translate(0, 0.68 - t * 0.022, 0);

    parts.push(petal);
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.computeVertexNormals();
  return merged;
}

/**
 * Builds the stem, green calyx sepals, thorns, and compound veined leaves for each rose.
 */
export function createRoseStemAndFoliageGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Slightly arched organic stem from ground (y=0) up to receptacle (y=0.68)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.018, 0.24, 0.012),
    new THREE.Vector3(-0.014, 0.48, -0.01),
    new THREE.Vector3(0, 0.68, 0),
  ]);
  const stem = new THREE.TubeGeometry(curve, 8, 0.015, 6, false);
  parts.push(stem);

  // Calyx receptacle cup
  const calyx = new THREE.CylinderGeometry(0.042, 0.018, 0.055, 7);
  calyx.translate(0, 0.67, 0);
  parts.push(calyx);

  // 5 green sepal tips beneath outer petals
  for (let s = 0; s < 5; s++) {
    const sepal = new THREE.ConeGeometry(0.018, 0.085, 4);
    sepal.rotateX(1.15);
    sepal.translate(0, 0.67, 0.042);
    sepal.rotateY((s / 5) * Math.PI * 2);
    parts.push(sepal);
  }

  // 3 compound leaf clusters along the stem
  const leafHeights = [0.22, 0.38, 0.51];
  const leafAngles = [0.4, 2.5, 4.7];
  leafHeights.forEach((ly, idx) => {
    const leafGeo = new THREE.PlaneGeometry(0.14, 0.22, 2, 3);
    leafGeo.translate(0, 0.11, 0);
    const lp = leafGeo.attributes.position;
    for (let k = 0; k < lp.count; k++) {
      const lx = lp.getX(k);
      const y = lp.getY(k);
      const v = y / 0.22;
      const shape = Math.sin(v * Math.PI) * 1.15;
      lp.setX(k, lx * shape);
      lp.setZ(k, -Math.pow(v, 1.6) * 0.04);
    }
    leafGeo.computeVertexNormals();
    leafGeo.rotateX(1.05);
    leafGeo.rotateY(leafAngles[idx]);
    leafGeo.translate(0, ly, 0);
    parts.push(leafGeo);
  });

  // 3 subtle thorns along stem
  [0.16, 0.31, 0.45].forEach((ty, idx) => {
    const thorn = new THREE.ConeGeometry(0.008, 0.032, 4);
    thorn.rotateX(1.3);
    thorn.rotateY(idx * 2.1);
    thorn.translate(0, ty, 0);
    parts.push(thorn);
  });

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  merged.computeVertexNormals();
  return merged;
}

/**
 * Builds an instanced tapered curved grass blade cluster (3 blades per tuft) for meadow richness.
 */
export function createGrassTuftGeometry(): THREE.BufferGeometry {
  const blades: THREE.BufferGeometry[] = [];
  const offsets = [
    { x: 0, z: 0, ry: 0.2, h: 0.56, bend: 0.09 },
    { x: 0.05, z: -0.04, ry: 2.3, h: 0.44, bend: 0.07 },
    { x: -0.04, z: 0.04, ry: 4.1, h: 0.49, bend: 0.08 },
  ];

  for (const b of offsets) {
    const geo = new THREE.PlaneGeometry(0.045, b.h, 1, 4);
    geo.translate(0, b.h * 0.5, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = y / b.h;
      pos.setX(i, pos.getX(i) * (1 - t * 0.88));
      pos.setZ(i, Math.pow(t, 1.8) * b.bend);
    }
    geo.rotateY(b.ry);
    geo.translate(b.x, 0, b.z);
    geo.computeVertexNormals();
    blades.push(geo);
  }

  const merged = mergeGeometries(blades, false);
  blades.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}
