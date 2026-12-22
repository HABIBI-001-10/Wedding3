import * as THREE from 'three';
import type { QualityProfile } from './qualityTier';
import {
  createGrassTuftGeometry,
  createRoseBloomGeometry,
  createRoseStemAndFoliageGeometry,
  createSinglePetalGeometry,
} from './roseGeometry';
import { applyBotanicalWindShader, createSharedWindUniforms, type WindUniforms } from './windShaders';
import { buildRosePetalTextures, type RosePetalTextureSet } from '../utils/roseTextures';
import type { WindState } from '../utils/windNoise';

interface Petal3DItem {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  phase: number;
  variant: number;
  isNearBokeh: boolean;
  activationThreshold: number;
}

/**
 * Hybrid Photorealistic + 3D Foreground Wind Engine:
 * Renders transparent real-time 3D botanical crimson roses, lush swaying leaves,
 * sunlit golden pollen, and multi-depth 3D swirling rose petals directly over the
 * bright sunlit photographic environments — eliminating low-poly background geometry
 * while delivering genuine 3D parallax, PBR lighting, and signature petal transitions.
 */
export class Foreground3DWorld {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly windUniforms: WindUniforms;

  private readonly petalTextures: RosePetalTextureSet;
  private readonly foregroundGroup: THREE.Group;
  private readonly crispPetalMeshes: THREE.InstancedMesh[] = [];
  private readonly bokehPetalMesh: THREE.InstancedMesh;
  private readonly pollenMesh: THREE.InstancedMesh;
  private readonly petalItems: Petal3DItem[] = [];
  private readonly pollenPositions: THREE.Vector3[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly dummy = new THREE.Object3D();

  constructor(private readonly profile: QualityProfile) {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    this.camera.position.set(0, 1.35, 6.4);
    this.camera.lookAt(0, 1.15, 0);

    this.windUniforms = createSharedWindUniforms();

    // Warm spring morning PBR lighting for foreground roses & 3D petals
    const hemi = new THREE.HemisphereLight('#fffaf0', '#71865c', 1.55);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff2d6', 2.45);
    sun.position.set(4.5, 7.5, 5.0);
    if (profile.shadows) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.bias = -0.0004;
    }
    this.scene.add(sun);

    const rimLight = new THREE.DirectionalLight('#ffd8b8', 1.1);
    rimLight.position.set(-5.0, 3.2, -3.5);
    this.scene.add(rimLight);

    this.petalTextures = buildRosePetalTextures();
    this.disposables.push(
      ...this.petalTextures.crispPetals,
      this.petalTextures.bokehPetal,
      this.petalTextures.pollenGlow
    );

    // 1. Foreground 3D Crimson Rose Clusters & Foliage framing lower corners
    this.foregroundGroup = this.buildForegroundRoses();
    this.scene.add(this.foregroundGroup);

    // 2. Signature Multi-Depth 3D Rose Petal Transition Vortex + Pollen
    const { crispMeshes, bokehMesh, pollenMesh, items, pollenPositions } =
      this.buildPetalVortex();
    this.crispPetalMeshes = crispMeshes;
    this.bokehPetalMesh = bokehMesh;
    this.pollenMesh = pollenMesh;
    this.petalItems = items;
    this.pollenPositions = pollenPositions;
  }

  private buildForegroundRoses(): THREE.Group {
    const group = new THREE.Group();
    const bloomGeo = createRoseBloomGeometry(false);
    const budGeo = createRoseBloomGeometry(true);
    const stemGeo = createRoseStemAndFoliageGeometry();
    const grassGeo = createGrassTuftGeometry();

    const roseMat = new THREE.MeshPhysicalMaterial({
      map: this.petalTextures.crispPetals[0],
      color: '#d43642',
      roughness: 0.38,
      metalness: 0.0,
      sheen: 0.78,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color('#ffd9ca'),
      transmission: 0.18,
      thickness: 0.08,
      side: THREE.DoubleSide,
    });
    applyBotanicalWindShader(roseMat, this.windUniforms, { swayScale: 0.16, flutterAmp: 0.014 });

    const stemMat = new THREE.MeshStandardMaterial({
      color: '#5a7247',
      roughness: 0.68,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    applyBotanicalWindShader(stemMat, this.windUniforms, { swayScale: 0.16, flutterAmp: 0.005 });

    const grassMat = new THREE.MeshStandardMaterial({
      color: '#71865c',
      roughness: 0.74,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    applyBotanicalWindShader(grassMat, this.windUniforms, { swayScale: 0.24, flutterAmp: 0.01 });

    // Lower-left & lower-right framing clusters (kept compact so center viewport stays open)
    const rosePlacements = [
      // Left cluster
      { x: -3.25, y: -0.35, z: 1.8, s: 1.18, rz: -0.14, ry: 0.4, bud: false },
      { x: -2.75, y: -0.45, z: 1.4, s: 0.96, rz: -0.06, ry: 1.7, bud: false },
      { x: -3.55, y: -0.3, z: 1.1, s: 1.05, rz: -0.22, ry: 2.9, bud: true },
      // Right cluster
      { x: 3.3, y: -0.38, z: 1.75, s: 1.2, rz: 0.15, ry: 3.6, bud: false },
      { x: 2.8, y: -0.48, z: 1.35, s: 0.94, rz: 0.08, ry: 5.1, bud: false },
      { x: 3.6, y: -0.32, z: 1.05, s: 1.02, rz: 0.2, ry: 0.9, bud: true },
    ];

    const blooms = rosePlacements.filter((r) => !r.bud);
    const buds = rosePlacements.filter((r) => r.bud);

    const bloomMesh = new THREE.InstancedMesh(bloomGeo, roseMat, blooms.length);
    const budMesh = new THREE.InstancedMesh(budGeo, roseMat, buds.length);
    const stemMesh = new THREE.InstancedMesh(stemGeo, stemMat, rosePlacements.length);

    let bIdx = 0;
    let budIdx = 0;
    rosePlacements.forEach((p, idx) => {
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(0.12, p.ry, p.rz);
      this.dummy.scale.setScalar(p.s);
      this.dummy.updateMatrix();
      stemMesh.setMatrixAt(idx, this.dummy.matrix);
      if (p.bud) {
        budMesh.setMatrixAt(budIdx++, this.dummy.matrix);
      } else {
        bloomMesh.setMatrixAt(bIdx++, this.dummy.matrix);
      }
    });

    // Soft foreground meadow grass along bottom border
    const grassCount = this.profile.tier === 'low' ? 14 : 26;
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    for (let g = 0; g < grassCount; g++) {
      const side = g % 2 === 0 ? -1 : 1;
      const gx = side * (2.15 + ((g * 0.37) % 1.8));
      const gz = 0.8 + ((g * 0.29) % 1.5);
      this.dummy.position.set(gx, -0.52, gz);
      this.dummy.rotation.set(0.08, g * 1.1, side * 0.08);
      this.dummy.scale.setScalar(0.95 + (g % 3) * 0.25);
      this.dummy.updateMatrix();
      grassMesh.setMatrixAt(g, this.dummy.matrix);
    }

    bloomMesh.instanceMatrix.needsUpdate = true;
    budMesh.instanceMatrix.needsUpdate = true;
    stemMesh.instanceMatrix.needsUpdate = true;
    grassMesh.instanceMatrix.needsUpdate = true;

    group.add(stemMesh, bloomMesh, budMesh, grassMesh);
    this.disposables.push(bloomGeo, budGeo, stemGeo, grassGeo, roseMat, stemMat, grassMat);
    return group;
  }

  private buildPetalVortex(): {
    crispMeshes: THREE.InstancedMesh[];
    bokehMesh: THREE.InstancedMesh;
    pollenMesh: THREE.InstancedMesh;
    items: Petal3DItem[];
    pollenPositions: THREE.Vector3[];
  } {
    const petalGeo = createSinglePetalGeometry(0.18, 0.22, 0.038, 0.042, 3, 4);
    const pollenGeo = new THREE.PlaneGeometry(0.075, 0.075);
    this.disposables.push(petalGeo, pollenGeo);

    const totalPetals = Math.min(220, Math.max(48, this.profile.petalCount));
    const crispCount = Math.round(totalPetals * 0.78);
    const bokehCount = totalPetals - crispCount;

    const crispMeshes = this.petalTextures.crispPetals.map((tex) => {
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.04,
        roughness: 0.4,
        sheen: 0.65,
        sheenColor: new THREE.Color('#ffdecb'),
        transmission: 0.22,
        thickness: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.disposables.push(mat);
      const mesh = new THREE.InstancedMesh(petalGeo, mat, crispCount);
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      return mesh;
    });

    const bokehMat = new THREE.MeshBasicMaterial({
      map: this.petalTextures.bokehPetal,
      transparent: true,
      alphaTest: 0.02,
      opacity: 0.84,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.disposables.push(bokehMat);
    const bokehMesh = new THREE.InstancedMesh(petalGeo, bokehMat, bokehCount);
    bokehMesh.frustumCulled = false;
    this.scene.add(bokehMesh);

    const pollenCount = this.profile.tier === 'low' ? 18 : 42;
    const pollenMat = new THREE.MeshBasicMaterial({
      map: this.petalTextures.pollenGlow,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.disposables.push(pollenMat);
    const pollenMesh = new THREE.InstancedMesh(pollenGeo, pollenMat, pollenCount);
    pollenMesh.frustumCulled = false;
    this.scene.add(pollenMesh);

    const pollenPositions = Array.from({ length: pollenCount }, () =>
      new THREE.Vector3(
        (Math.random() - 0.5) * 9.5,
        -0.4 + Math.random() * 4.2,
        (Math.random() - 0.5) * 5.0
      )
    );

    const items: Petal3DItem[] = [];
    for (let i = 0; i < totalPetals; i++) {
      const isNearBokeh = i >= crispCount;
      const isAmbient = i < Math.ceil(totalPetals * 0.16);
      items.push({
        pos: new THREE.Vector3(
          (Math.random() - 0.5) * (isNearBokeh ? 6.5 : 11.5),
          -0.8 + Math.random() * 4.8,
          isNearBokeh ? 3.2 + Math.random() * 2.1 : -2.5 + Math.random() * 5.2
        ),
        vel: new THREE.Vector3(
          (isNearBokeh ? 1.8 : 1.15) + Math.random() * 0.95,
          -0.2 - Math.random() * 0.35,
          (Math.random() - 0.5) * 0.55
        ),
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 2.6,
        vry: (Math.random() - 0.5) * 2.8,
        vrz: (Math.random() - 0.5) * 1.9,
        scale: isNearBokeh ? 1.35 + Math.random() * 1.25 : 0.68 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        variant: i % crispMeshes.length,
        isNearBokeh,
        activationThreshold: isAmbient ? 0 : 0.08 + Math.random() * 0.78,
      });
    }

    return { crispMeshes, bokehMesh, pollenMesh, items, pollenPositions };
  }

  public resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    // Keep corner roses nicely framed on narrow mobile screens
    const isNarrow = width < 768;
    this.foregroundGroup.scale.setScalar(isNarrow ? 0.62 : 1.0);
    this.foregroundGroup.position.y = isNarrow ? -0.25 : 0;
  }

  public update(elapsedSeconds: number, dt: number, wind: WindState): void {
    this.windUniforms.uTime.value = elapsedSeconds;
    this.windUniforms.uWindIntensity.value = wind.intensity;
    this.windUniforms.uWindGust.value = wind.gust;
    this.windUniforms.uWindDir.value = wind.direction;
    this.windUniforms.uCurtain.value = wind.curtainDensity;

    // Subtle organic foreground camera parallax with scroll velocity (never jarring)
    const targetCamX = wind.reducedMotion ? 0 : wind.gust * 0.06;
    const targetCamY = wind.reducedMotion ? 1.35 : 1.35 + Math.sin(elapsedSeconds * 0.45) * 0.03;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, 0.06);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, 0.06);

    // Foreground rose clusters dip gently out of view during heavy scroll & re-anchor softly
    const fgSway = wind.reducedMotion ? 0 : Math.sin(wind.scrollProgress * Math.PI * 4) * 0.08;
    this.foregroundGroup.position.z = fgSway;

    // Update 3D swirling rose petals across depth layers
    const activeLevel = Math.min(1, wind.curtainDensity * 0.96 + wind.scrollBoost * 0.42);
    const crispIndices = new Array(this.crispPetalMeshes.length).fill(0);
    let bokehIdx = 0;

    for (let i = 0; i < this.petalItems.length; i++) {
      const p = this.petalItems[i];
      const swirlBoost = 1 + wind.curtainDensity * 2.5 + wind.scrollBoost * 0.85;
      const lift = wind.curtainDensity * Math.sin(elapsedSeconds * 2.1 + p.phase) * 1.45;

      p.pos.x += (p.vel.x * wind.direction * wind.intensity * swirlBoost + wind.gust * 0.65) * dt;
      p.pos.y += (p.vel.y + lift + Math.sin(elapsedSeconds * 1.8 + p.phase) * 0.32) * dt;
      p.pos.z += p.vel.z * (0.4 + wind.curtainDensity * 1.35) * dt;

      p.rx += p.vrx * (0.68 + wind.intensity * 0.65) * dt;
      p.ry += p.vry * (0.68 + wind.intensity * 0.65) * dt;
      p.rz += p.vrz * (0.68 + wind.intensity * 0.45) * dt;

      const boundX = p.isNearBokeh ? 3.8 : 6.2;
      if (p.pos.x > boundX) p.pos.x = -boundX;
      if (p.pos.x < -boundX) p.pos.x = boundX;
      if (p.pos.y < -0.9) p.pos.y = 3.8;
      if (p.pos.y > 4.0) p.pos.y = -0.8;
      if (p.pos.z > 5.4) p.pos.z = p.isNearBokeh ? 3.2 : -2.2;
      if (p.pos.z < -2.6) p.pos.z = 2.6;

      const fade =
        p.activationThreshold === 0
          ? 1
          : Math.max(0, Math.min(1, (activeLevel - p.activationThreshold) * 3.4));
      if (fade <= 0.02) continue;

      this.dummy.position.copy(p.pos);
      this.dummy.rotation.set(p.rx, p.ry, p.rz);
      this.dummy.scale.setScalar(p.scale * fade * (1 + wind.curtainDensity * 0.25));
      this.dummy.updateMatrix();

      if (p.isNearBokeh) {
        this.bokehPetalMesh.setMatrixAt(bokehIdx++, this.dummy.matrix);
      } else {
        const mesh = this.crispPetalMeshes[p.variant];
        mesh.setMatrixAt(crispIndices[p.variant]++, this.dummy.matrix);
      }
    }

    this.crispPetalMeshes.forEach((m, idx) => {
      m.count = crispIndices[idx];
      m.instanceMatrix.needsUpdate = true;
    });
    this.bokehPetalMesh.count = bokehIdx;
    this.bokehPetalMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < this.pollenPositions.length; i++) {
      const po = this.pollenPositions[i];
      po.x += (0.28 * wind.direction * wind.intensity + wind.gust * 0.18) * dt;
      po.y += Math.sin(elapsedSeconds * 1.1 + i) * 0.12 * dt;
      if (po.x > 5) po.x = -5;
      if (po.x < -5) po.x = 5;
      this.dummy.position.copy(po);
      this.dummy.quaternion.copy(this.camera.quaternion);
      this.dummy.scale.setScalar(0.75 + (i % 3) * 0.35);
      this.dummy.updateMatrix();
      this.pollenMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.pollenMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
