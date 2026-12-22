import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useWind } from '../context/WindContext';
import { buildRosePetalTextures } from '../utils/roseTextures';

type DepthLayer = 'far' | 'mid' | 'near' | 'pollen';

interface PetalData {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  phase: number;
  variant: number;
  layer: DepthLayer;
  /** 0..1 threshold at which particle activates; ambient particles <= 0.3, gust-curtain up to 1.0 */
  activationThreshold: number;
}

/**
 * Multi-Layer Photorealistic Rose Petal & Sunlight Pollen Wind Engine.
 * - Uses botanical veined crimson rose-petal CanvasTextures with golden sunlit translucency
 *   and soft-focus foreground bokeh petals for realistic camera depth of field.
 * - Adapts smoothly to ambient breeze, scroll velocity, reverse scrolling, and section
 *   transition petal curtains (concealing & revealing scenes brightly without solid overlays).
 */
export const PetalParticles: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { windRef, reducedMotion } = useWind();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const isMobile = window.innerWidth < 768;
    const farCount = isMobile ? 20 : 42;
    const midCount = isMobile ? 42 : 98;
    const nearCount = isMobile ? 16 : 36;
    const pollenCount = isMobile ? 22 : 48;
    const totalCount = farCount + midCount + nearCount + pollenCount;

    const textures = buildRosePetalTextures();

    let disposed = false;
    let rafId = 0;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
    } catch {
      renderer = null;
    }

    if (renderer) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.pointerEvents = 'none';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
      camera.position.z = 16;

      // Sculpted organic curved 3D rose petal geometry
      const petalGeo = new THREE.PlaneGeometry(0.46, 0.52, 5, 5);
      const posAttr = petalGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const py = posAttr.getY(i);
        // Natural petal cup & subtle edge curl
        const cup = (px * px) * 1.45 - (py * py) * 0.55;
        const ripple = Math.sin(px * 9.0 + py * 4.0) * 0.025;
        posAttr.setZ(i, cup + ripple);
      }
      petalGeo.computeVertexNormals();

      // 4 crisp botanical petal InstancedMeshes (one per veined variant)
      const crispVariantCount = textures.crispPetals.length;
      const crispMeshes = textures.crispPetals.map((tex) => {
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.04,
          opacity: 0.94,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        return new THREE.InstancedMesh(petalGeo, mat, farCount + midCount);
      });

      // Soft-focus large foreground lens-bokeh petals
      const nearMat = new THREE.MeshBasicMaterial({
        map: textures.bokehPetal,
        transparent: true,
        alphaTest: 0.02,
        opacity: 0.86,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const nearMesh = new THREE.InstancedMesh(petalGeo, nearMat, nearCount);

      // Sunlit golden pollen motes
      const pollenGeo = new THREE.PlaneGeometry(0.14, 0.14);
      const pollenMat = new THREE.MeshBasicMaterial({
        map: textures.pollenGlow,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pollenMesh = new THREE.InstancedMesh(pollenGeo, pollenMat, pollenCount);

      crispMeshes.forEach((m) => scene.add(m));
      scene.add(nearMesh);
      scene.add(pollenMesh);

      const spreadX = (width / height) * 14;
      const spreadY = 10;

      const particles: PetalData[] = [];

      const pushParticles = (count: number, layer: DepthLayer) => {
        for (let i = 0; i < count; i++) {
          const isAmbient = i < Math.ceil(count * 0.28);
          const zRange =
            layer === 'far'
              ? -7.5 + Math.random() * 4.5
              : layer === 'mid'
              ? -1.5 + Math.random() * 6.0
              : layer === 'near'
              ? 6.2 + Math.random() * 5.0
              : -2.0 + Math.random() * 8.0;

          particles.push({
            x: (Math.random() - 0.5) * spreadX * 2.2,
            y: (Math.random() - 0.5) * spreadY * 2.1,
            z: zRange,
            vx:
              layer === 'near'
                ? 1.85 + Math.random() * 1.4
                : layer === 'mid'
                ? 1.05 + Math.random() * 0.9
                : layer === 'far'
                ? 0.55 + Math.random() * 0.45
                : 0.45 + Math.random() * 0.45,
            vy:
              layer === 'pollen'
                ? (Math.random() - 0.42) * 0.35
                : -0.28 - Math.random() * 0.42,
            rx: Math.random() * Math.PI * 2,
            ry: Math.random() * Math.PI * 2,
            rz: Math.random() * Math.PI * 2,
            vrx: (Math.random() - 0.5) * 1.9,
            vry: (Math.random() - 0.5) * 2.2,
            vrz: (Math.random() - 0.5) * 1.5,
            scale:
              layer === 'near'
                ? 1.65 + Math.random() * 1.55
                : layer === 'mid'
                ? 0.72 + Math.random() * 0.75
                : layer === 'far'
                ? 0.48 + Math.random() * 0.35
                : 0.75 + Math.random() * 0.9,
            phase: Math.random() * Math.PI * 2,
            variant: i % crispVariantCount,
            layer,
            // Ambient particles always present; transition-curtain petals phase in smoothly as gust strengthens
            activationThreshold: isAmbient ? 0 : 0.12 + Math.random() * 0.78,
          });
        }
      };

      pushParticles(farCount, 'far');
      pushParticles(midCount, 'mid');
      pushParticles(nearCount, 'near');
      pushParticles(pollenCount, 'pollen');

      const dummy = new THREE.Object3D();
      let lastTime = performance.now();

      const onResize = () => {
        if (!renderer) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize, { passive: true });

      const animate = (now: number) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) * 0.001, 0.05);
        lastTime = now;

        if (!document.hidden && renderer) {
          const { intensity, gust, direction, curtainDensity, scrollBoost } = windRef.current;
          const time = now * 0.001;
          const boundX = ((window.innerWidth / window.innerHeight) * 14) + 5;
          const boundY = 10.5;

          const activeLevel = Math.min(1, curtainDensity * 0.92 + scrollBoost * 0.42);

          const crispIndices = new Array(crispVariantCount).fill(0);
          let nearIdx = 0;
          let pollenIdx = 0;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const depthFactor = 1 + (p.z + 4) * 0.11;
            const flutter = Math.sin(time * 2.1 + p.phase) * 0.55;
            const swirlLift = curtainDensity * Math.sin(time * 1.4 + p.phase * 1.7) * 1.45;

            const speedBoost = 1 + curtainDensity * 2.1 + scrollBoost * 0.85;
            p.x += (p.vx * direction * intensity * speedBoost + gust * 0.72) * depthFactor * dt;
            p.y += (p.vy + flutter * 0.52 + swirlLift + gust * 0.24) * depthFactor * dt;

            p.rx += p.vrx * (0.75 + intensity * 0.65) * dt;
            p.ry += p.vry * (0.75 + intensity * 0.65) * dt;
            p.rz += p.vrz * (0.75 + intensity * 0.4) * dt;

            if (p.x > boundX) p.x = -boundX;
            if (p.x < -boundX) p.x = boundX;
            if (p.y < -boundY) {
              p.y = boundY;
              p.x = (Math.random() - 0.5) * boundX * 1.9;
            }
            if (p.y > boundY) {
              p.y = -boundY;
              p.x = (Math.random() - 0.5) * boundX * 1.9;
            }

            // Smooth visibility ramp based on wind / curtain state
            const activeFade =
              p.activationThreshold === 0
                ? 1
                : Math.max(0, Math.min(1, (activeLevel - p.activationThreshold) * 3.5));

            if (activeFade <= 0.02) continue;

            const effectiveScale = p.scale * activeFade * (1 + curtainDensity * 0.24);
            dummy.position.set(p.x, p.y, p.z);

            if (p.layer === 'pollen') {
              dummy.rotation.set(0, 0, 0);
              dummy.scale.setScalar(effectiveScale);
              dummy.updateMatrix();
              pollenMesh.setMatrixAt(pollenIdx++, dummy.matrix);
            } else if (p.layer === 'near') {
              dummy.rotation.set(p.rx * 0.55, p.ry * 0.55, p.rz);
              dummy.scale.setScalar(effectiveScale);
              dummy.updateMatrix();
              nearMesh.setMatrixAt(nearIdx++, dummy.matrix);
            } else {
              dummy.rotation.set(p.rx, p.ry, p.rz);
              dummy.scale.setScalar(effectiveScale);
              dummy.updateMatrix();
              const mesh = crispMeshes[p.variant];
              mesh.setMatrixAt(crispIndices[p.variant]++, dummy.matrix);
            }
          }

          crispMeshes.forEach((m, idx) => {
            m.count = crispIndices[idx];
            m.instanceMatrix.needsUpdate = true;
          });
          nearMesh.count = nearIdx;
          nearMesh.instanceMatrix.needsUpdate = true;
          pollenMesh.count = pollenIdx;
          pollenMesh.instanceMatrix.needsUpdate = true;

          renderer.render(scene, camera);
        }

        rafId = requestAnimationFrame(animate);
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        petalGeo.dispose();
        pollenGeo.dispose();
        nearMat.dispose();
        pollenMat.dispose();
        crispMeshes.forEach((m) => (m.material as THREE.Material).dispose());
        textures.crispPetals.forEach((t) => t.dispose());
        textures.bokehPetal.dispose();
        textures.pollenGlow.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    // 2D Canvas Fallback using exact same photorealistic veined petal bitmaps
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize2d = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize2d();
    window.addEventListener('resize', resize2d, { passive: true });

    const fallbackItems = Array.from({ length: Math.round(totalCount * 0.55) }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: 35 + Math.random() * 65,
      vy: 14 + Math.random() * 24,
      size: i % 5 === 0 ? 44 + Math.random() * 28 : 16 + Math.random() * 16,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.2,
      variant: i % textures.petalBitmaps.length,
      threshold: i < 24 ? 0 : 0.1 + Math.random() * 0.78,
    }));

    let last = performance.now();
    const tick2d = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;
      if (!document.hidden) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const { intensity, gust, direction, curtainDensity, scrollBoost } = windRef.current;
        const activeLevel = Math.min(1, curtainDensity * 0.92 + scrollBoost * 0.42);
        ctx.clearRect(0, 0, w, h);

        for (const item of fallbackItems) {
          item.x += (item.vx * direction * intensity * (1 + curtainDensity * 1.6) + gust * 28) * dt;
          item.y += (item.vy + Math.sin(now * 0.002 + item.rot) * 18) * dt;
          item.rot += item.vrot * dt;

          if (item.x > w + 60) item.x = -60;
          if (item.x < -60) item.x = w + 60;
          if (item.y > h + 60) {
            item.y = -60;
            item.x = Math.random() * w;
          }

          const fade =
            item.threshold === 0
              ? 0.9
              : Math.max(0, Math.min(0.95, (activeLevel - item.threshold) * 3.5));
          if (fade <= 0.02) continue;

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(item.x, item.y);
          ctx.rotate(item.rot);
          const bmp = textures.petalBitmaps[item.variant];
          ctx.drawImage(bmp, -item.size * 0.5, -item.size * 0.5, item.size, item.size);
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(tick2d);
    };
    rafId = requestAnimationFrame(tick2d);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize2d);
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [windRef, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 62,
        overflow: 'hidden',
      }}
    />
  );
};
