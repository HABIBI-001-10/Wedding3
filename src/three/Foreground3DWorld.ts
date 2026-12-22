import * as THREE from 'three';
import { bloomGeometry, foliageGeometry, grassGeometry, petalGeometry } from './roseGeometry';
import { applyWind, windUniforms } from './windShaders';
import { relief } from '../utils/roseTextures';
import { clamp, seeded, smooth, type WindState } from '../utils/windNoise';
import type { QualityProfile } from './qualityTier';

const { sin, cos, PI } = Math;
const focal = Math.tan((42 * PI) / 360);
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export class Foreground3DWorld {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(42, 1, 0.035, 40);
  private readonly path = new THREE.CatmullRomCurve3([
    v3(0, 0, 6.2),
    v3(0.05, 0.025, 5.87),
    v3(0.12, 0.08, 5.24),
    v3(-0.05, 0.13, 4.94),
    v3(-0.12, 0.15, 4.78),
  ]);
  private readonly focus = v3(0, 0, 0);
  private readonly landing = v3(0, 0, 6.2);
  private readonly garden = new THREE.Group();
  private readonly plants: THREE.InstancedMesh[] = [];
  private readonly blades: THREE.InstancedMesh;
  private readonly petals: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly uniforms = windUniforms();
  private readonly colourMap = new THREE.TextureLoader().load(
    import.meta.env.BASE_URL + 'images/petal.webp'
  );
  private readonly petalMap = relief(false);
  private readonly leafMap = relief(true);
  private readonly samples: { a: number; b: number; c: number; d: number; phase: number }[];
  private aspect = 1;
  private particleBudget = 1;
  private elapsed = 0;
  private curtain = 0;

  constructor(private readonly profile: QualityProfile) {
    const random = seeded(974);
    this.scene.add(new THREE.HemisphereLight(0xfff5eb, 0x89704e, 1.46));
    const sun = new THREE.DirectionalLight(0xffebc5, 2.68);
    sun.position.set(-4, 5, 1.8);
    const edge = new THREE.DirectionalLight(0xffdcc4, 1.72);
    edge.position.set(-2, 3, -4);
    this.scene.add(sun, edge, this.garden);

    const surface = (map: THREE.Texture, roughness: number, bumpScale: number) =>
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness,
        metalness: 0,
        side: THREE.DoubleSide,
        bumpMap: profile.compact ? null : map,
        bumpScale,
      });
    this.colourMap.colorSpace = THREE.SRGBColorSpace;
    this.colourMap.anisotropy = 4;
    const rose = () => {
      const velvet = surface(this.petalMap, 0.76, 0.002);
      velvet.map = this.colourMap;
      // Scatter the light from behind through the thinner petal lips.
      velvet.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `
          #include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
          float lip = smoothstep(.45, 1., vMapUv.y);
          for (int i=0; i<NUM_DIR_LIGHTS; ++i) {
            float facing = max(0., dot(-normal, directionalLights[i].direction));
            reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[i].color *
              vec3(1.,.52,.31) * facing * (.065+.11*lip);
          }
          #endif
        `
        );
      };
      return velvet;
    };
    const silk = rose();
    const foliage = surface(this.leafMap, 0.75, 0.002);
    const grass = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.89,
    });
    applyWind(silk, this.uniforms);
    applyWind(foliage, this.uniforms);
    applyWind(grass, this.uniforms, true);

    for (let kind = 0; kind < 3; kind++) {
      const flowers = new THREE.InstancedMesh(bloomGeometry(kind, profile.compact), silk, 4);
      const leaves = new THREE.InstancedMesh(foliageGeometry(kind), foliage, 4);
      this.plants.push(flowers, leaves);
      this.garden.add(flowers, leaves);
    }
    this.blades = new THREE.InstancedMesh(grassGeometry(), grass, profile.grasses);
    this.garden.add(this.blades);
    this.petals = new THREE.InstancedMesh(petalGeometry(), rose(), profile.petals);
    this.petals.frustumCulled = false;
    this.petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.petals);
    this.samples = Array.from({ length: profile.petals }, (_, i) => {
      this.petals.setColorAt(
        i,
        new THREE.Color(1, 0.74 + random() * 0.5, 0.62 + random() * 0.55).multiplyScalar(
          0.68 + random() * 0.48
        )
      );
      return { a: random(), b: random(), c: random(), d: random(), phase: random() * PI * 2 };
    });
  }

  resize(width: number, height: number) {
    this.aspect = width / height;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    const narrow = this.aspect < 1;
    const random = seeded(521);
    const pose = this.dummy;
    // Project the flower heads into the two banks of the meadow at rest.
    // Positions remain fixed in world space as the lens travels forward.
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const kind = Math.floor(i / 4);
      const depth = 4.05 + random() * 1.64;
      const x = 0.99 - (i % 4 > 1 ? 0.145 : 0) - kind * 0.046 + 0.064 * (random() - 0.5);
      const y = 0.85 + random() * 0.18 + (narrow ? 0.035 : 0);
      pose.position.set(side * x * depth * focal * this.aspect, -y * depth * focal, 6.2 - depth);
      pose.rotation.set(random() * 0.46 - 0.17, -side * (random() * 0.59), (random() - 0.5) * 0.7);
      pose.scale.setScalar((narrow ? 0.46 : 0.91) * (0.64 + 0.41 * random()));
      pose.updateMatrix();
      const idx = i % 4;
      this.plants[kind * 2].setMatrixAt(idx, pose.matrix);
      this.plants[kind * 2 + 1].setMatrixAt(idx, pose.matrix);
      this.plants[kind * 2].setColorAt(
        idx,
        new THREE.Color(1, 0.6 + 0.35 * random(), 0.55 + 0.36 * random())
      );
    }
    for (let i = 0; i < this.profile.grasses; i++) {
      const d = 4.1 + random() * 1.65;
      pose.position.set(
        (i % 2 ? -1 : 1) * (0.68 + random() * 0.35) * d * focal * this.aspect,
        -1.09 * d * focal,
        6.2 - d
      );
      pose.rotation.set(0, random() * PI, (random() - 0.5) * 0.64);
      pose.scale.setScalar((narrow ? 0.46 : 0.68) * (0.46 + random() * 0.51));
      pose.updateMatrix();
      this.blades.setMatrixAt(i, pose.matrix);
    }
    for (const mesh of [...this.plants, this.blades]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }

  setBudget(value: number) {
    this.particleBudget = value;
  }

  update(dt: number, wind: WindState) {
    const t = (this.elapsed += dt);
    const u = this.uniforms;
    u.breezeTime.value = t;
    u.breezeForce.value = wind.intensity;
    u.breezeSide.value = wind.direction;
    const travel = wind.travel;
    this.path.getPoint(travel, this.camera.position);
    this.camera.position.z -= 0.34 * Math.sin(Math.PI * wind.scrollProgress);
    // Settle back on the last meadow without rewinding during chapter changes.
    this.camera.position.lerp(this.landing, smooth(0.89, 1, wind.scrollProgress));
    this.camera.fov = 42 - 2.5 * smooth(0, 1, travel) - 1.3 * wind.curtainDensity;
    this.camera.updateProjectionMatrix();
    this.focus.set(0.06 * sin(travel * PI * 2), 0.11 * travel, -1.2 * travel);
    this.camera.lookAt(this.focus);
    this.garden.position.y = -(1 - wind.garden) * 1.25;
    this.garden.visible = wind.garden > 0.005;
    // Inertia only affects how quickly a gust subsides, never which
    // landscape is revealed when the reader reverses the scroll.
    const energy = smooth(0.01, 0.22, wind.scrollBoost);
    this.curtain += (energy - this.curtain) * (1 - Math.exp(-dt * (energy > this.curtain ? 16 : 2.6)));
    const amplitude =
      wind.curtainDensity * (travel < 1 ? 0.3 + 0.7 * this.curtain : 0.64 * this.curtain);
    const p = wind.sweep;
    const pose = this.dummy;
    const idle = this.aspect < 1 ? 5 : 10;
    const amount = Math.floor(this.samples.length * this.particleBudget);
    const scale = Math.min(1, Math.sqrt(this.aspect));
    let count = 0;
    for (let i = 0; i < amount; i++) {
      const { a, b, c, d, phase } = this.samples[i];
      const wave = sin(phase + t * 1.5);
      let size: number;
      let spin: number;
      if (i < idle) {
        // Ambient paths re-enter outside the frustum, never over the names.
        const f = (a + t * (0.032 + b * 0.035)) % 1;
        const depth = 2.1 + c * 3.4;
        const nx = -0.94 + 1.96 * d + 0.14 * wave + 0.48 * f;
        const ny = 1.3 - 2.6 * f + 0.09 * cos(t + phase);
        const margin =
          this.aspect < 1
            ? Math.max(Math.abs(nx) - 0.75, -ny - 0.02)
            : Math.max(nx + 0.13, -nx - 0.96, -ny - 0.5);
        pose.position.set(
          nx * depth * focal * this.aspect,
          ny * depth * focal,
          this.camera.position.z - depth
        );
        spin = phase + t * (0.9 + c);
        size = scale * (0.33 + 0.41 * b) * smooth(0, 0.15, margin);
      } else {
        if (amplitude < 0.001) break;
        // Project each petal onto the moving wind front. The nearest ones
        // pass the lens at the junction between the two photographs.
        const q = clamp((p - 0.5) * 1.65 + 0.5 + (a - 0.5) * 0.24, 0, 1);
        const rise = sin(q * PI);
        const near = i % 6 === 0;
        const target = near ? 0.59 + c * 0.45 : 1.07 + 3.6 * c;
        const depth = target + (1 - rise) * 2.3;
        const ny = b * 2.46 - 1.23 + (q - 0.5) * 0.82 + 0.14 * sin(q * 7 + phase) + wave * 0.045;
        const nx =
          (p - 0.5) * 5.5 -
          (ny * 0.3) / this.aspect +
          (a - 0.5) * 1.52 +
          sin(phase + q * 9) * 0.11 +
          0.035 * wave;
        pose.position.set(
          nx * depth * focal * this.aspect,
          ny * depth * focal,
          this.camera.position.z - depth
        );
        spin = phase + q * (4 + 6 * d) + 0.3 * wave;
        size = (0.47 + 0.81 * d) * scale * amplitude;
        if (near) size *= 0.83;
      }
      pose.rotation.set(0.9 * sin(spin) + 0.42 * wave, spin * (0.48 + a), spin + b * PI);
      pose.scale.setScalar(size);
      pose.updateMatrix();
      this.petals.setMatrixAt(count++, pose.matrix);
    }
    this.petals.count = count;
    this.petals.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    const materials = new Set<THREE.Material>();
    this.scene.traverse((node) => {
      if (!(node instanceof THREE.InstancedMesh)) return;
      node.geometry.dispose();
      node.dispose();
      materials.add(node.material as THREE.Material);
    });
    materials.forEach((m) => m.dispose());
    this.colourMap.dispose();
    this.petalMap.dispose();
    this.leafMap.dispose();
    this.scene.clear();
  }
}
