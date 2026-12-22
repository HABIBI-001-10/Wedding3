import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { seeded, smooth } from '../utils/windNoise';

const { sin, cos, PI, abs, pow } = Math;
const vec = new THREE.Vector3();
const colour = new THREE.Color();

// UV patches share a root at v=0. The lip curves independently across the
// width, so a petal has a silhouette even without a texture or an alpha cutout.
function patch(nx: number, ny: number, shape: (u: number, v: number) => void) {
  const mesh = new THREE.PlaneGeometry(1, 1, nx, ny);
  const { position, uv } = mesh.attributes;
  const rgb = new THREE.BufferAttribute(new Float32Array(position.count * 3), 3);
  for (let k = 0; k < position.count; k++) {
    shape(uv.getX(k) * 2 - 1, uv.getY(k));
    position.setXYZ(k, vec.x, vec.y, vec.z);
    rgb.setXYZ(k, colour.r, colour.g, colour.b);
  }
  mesh.setAttribute('color', rgb);
  mesh.computeVertexNormals();
  return mesh;
}

function join(parts: THREE.BufferGeometry[]) {
  const geometry = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return geometry;
}

export function petalGeometry() {
  return patch(22, 20, (u, v) => {
    const width = 0.01 + 0.075 * sin(PI * pow(v, 0.93) * 0.83);
    const edge = smooth(0.67, 1, v);
    const y = (v - 0.5) * 0.17 + edge * (0.005 * sin(6 * u) - 0.032 * u * u - 0.008 * cos(5 * u));
    const z = 0.034 * (u * u - 0.7) * sin(PI * v) + edge * (0.016 + 0.012 * u) + 0.008 * u * v;
    vec.set(u * width, y, z);
    colour.setRGB(0.69, 1.32, 1.1).multiplyScalar(0.8 + 0.23 * v + 0.07 * sin(8 * u + v) + 0.2 * edge);
  });
}

export function bloomGeometry(variant: number, simple: boolean) {
  const random = seeded(311 + variant * 23);
  const openness = [0.98, 0.74, 0.36][variant];
  const petals: THREE.BufferGeometry[] = [];
  const count = [35, 29, 17][variant];
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / count;
    const angle = i * 2.399963 + random() * 0.21;
    const rim = 0.003 + 0.177 * t * openness;
    const spread = 1.88 - t * 0.9 + 0.28 * random();
    const reach = 0.158 + random() * 0.039 - 0.094 * t * t * openness;
    const bend = random() * 0.014;
    const tilt = random() - 0.5;
    const hue = new THREE.Color(0.57 + random() * 0.18, 1.45 + random() * 0.5, 1.32);
    petals.push(
      patch(simple ? 9 : 16, simple ? 7 : 12, (u, v) => {
        const lip = smooth(0.7, 1, v);
        const edge = 1 - 0.25 * u * u - 0.025 * cos(u * 6);
        const wrap = angle + u * spread * (0.33 + 0.67 * sin(v * 2.08)) + 0.55 * (1 - v);
        const roll = 0.035 * t * openness * lip * (1.0 + sin(4 * u + angle) * 0.35);
        const radius =
          rim * (0.16 + 0.84 * v + 0.18 * sin(PI * v) + u * 0.135) + roll + bend * sin(v * PI);
        const ruffle =
          lip * (0.004 * sin(7 * u + angle) + 0.002 * sin(14 * u + 5 * angle) + 0.016 * tilt * u);
        const height = reach * v * edge + 0.02 * sin(v * PI) - roll * 0.36 + ruffle;
        vec.set(sin(wrap) * radius, height, cos(wrap) * radius);
        colour
          .copy(hue)
          .multiplyScalar((0.31 + 0.42 * v * v + 0.36 * lip + 0.12 * u) * (0.48 + 0.52 * t));
      })
    );
  }
  const bloom = join(petals);
  // Present a three-quarter view of the whorls instead of the base of the bud.
  bloom.rotateX(0.85 + openness * 0.36);
  bloom.rotateY(variant === 1 ? 0.34 : -0.15);
  return bloom;
}

export function foliageGeometry(variant: number) {
  const parts: THREE.BufferGeometry[] = [];
  const curve = (v: number) => 0.033 * sin(PI * v) * (variant === 1 ? -1 : 1);
  parts.push(
    patch(9, 16, (u, v) => {
      const r = 0.008 + 0.004 * (1 - v) + 0.021 * smooth(0.92, 1, v);
      vec.set(curve(v) + cos(u * PI) * r, (v - 1) * 0.83, sin(u * PI) * r);
      colour.set('#66703a').multiplyScalar(0.84 + 0.14 * cos(u * PI * 3));
    })
  );
  for (let i = 0; i < 10; i++) {
    const sepal = i < 5;
    const start = sepal ? 0.982 : 0.9 - (i - 5) * 0.12;
    const size = sepal ? 0.095 : 0.215 + 0.033 * cos(i);
    const leaf = patch(6, 20, (u, v) => {
      const teeth = 1 + 0.048 * cos(20 * PI * v);
      const blade = (0.009 + sin(PI * pow(v, 0.85))) * size * (sepal ? 0.16 : 0.31);
      vec.set(
        u * blade * teeth,
        v * size,
        size * (0.1 * abs(u) * sin(PI * v) - 0.26 * v * v + u * v * 0.11)
      );
      colour
        .set(sepal ? '#55612a' : '#53642a')
        .multiplyScalar(0.75 + 0.52 * v + (abs(u) < 0.03 ? 0.35 : 0));
    });
    leaf.rotateX(sepal ? 1.72 : 1.55 + 0.45 * sin(i));
    leaf.rotateY(i * (sepal ? (2 * PI) / 5 : 2.4) + variant);
    leaf.translate(curve(start), (start - 1) * 0.83, 0);
    parts.push(leaf);
  }
  for (let i = 0; i < 3; i++) {
    const h = 0.42 + i * 0.18;
    const thorn = patch(6, 4, (u, v) => {
      const r = 0.009 * (1 - v);
      vec.set(cos(u * PI) * r, sin(u * PI) * r - 0.018 * v * v, 0.007 + 0.025 * v);
      colour.set('#82422d');
    });
    thorn.rotateY(i * 2.4);
    thorn.translate(curve(h), (h - 1) * 0.83, 0);
    parts.push(thorn);
  }
  return join(parts);
}

export function grassGeometry() {
  const random = seeded(148);
  return join(
    Array.from({ length: 12 }, () => {
      const x = (random() - 0.5) * 0.33,
        z = random() * 0.17;
      const height = 0.21 + random() * 0.48,
        bend = (random() - 0.5) * 0.4;
      return patch(2, 8, (u, v) => {
        vec.set(
          x + bend * v * v + u * 0.009 * (1 - v * 0.98),
          v * height,
          z + 0.085 * sin(v * PI) + 0.004 * abs(u)
        );
        colour.set('#878039').multiplyScalar(0.32 + 1.44 * v + 0.16 * u);
      });
    })
  );
}
