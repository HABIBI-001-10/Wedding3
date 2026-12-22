import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useWind } from '../context/WindContext';
import { detectQualityProfile } from '../three/qualityTier';
import { Foreground3DWorld } from '../three/Foreground3DWorld';

interface WorldCanvas3DProps {
  onFallbackNeeded: () => void;
}

/**
 * Transparent Three.js 3D Foreground & Rose-Petal Wind Transition Canvas.
 * Composites genuine 3D crimson roses, swaying foliage, sunlit pollen, and
 * multi-depth 3D swirling rose petals seamlessly over our bright photorealistic scenes.
 */
export const WorldCanvas3D: React.FC<WorldCanvas3DProps> = ({ onFallbackNeeded }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { windRef, reducedMotion } = useWind();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const profile = detectQualityProfile(reducedMotion);
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: profile.tier !== 'low',
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      onFallbackNeeded();
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.dprCap));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    if (profile.shadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    let world: Foreground3DWorld | null = null;
    try {
      world = new Foreground3DWorld(profile);
      world.resize(width, height);
    } catch {
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      onFallbackNeeded();
      return;
    }

    const onResize = () => {
      if (!renderer || !world) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.dprCap));
      renderer.setSize(w, h);
      world.resize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let disposed = false;
    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const tick = (now: number) => {
      if (disposed || !renderer || !world) return;
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      if (!document.hidden) {
        const elapsed = (now - startTime) * 0.001;
        world.update(elapsed, dt, windRef.current);
        renderer.render(world.scene, world.camera);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      world?.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [windRef, reducedMotion, onFallbackNeeded]);

  return (
    <div
      ref={containerRef}
      className="world-canvas-3d"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 62,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    />
  );
};
