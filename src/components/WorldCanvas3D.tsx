import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useWind } from '../context/WindContext';
import { qualityProfile } from '../three/qualityTier';
import { Foreground3DWorld } from '../three/Foreground3DWorld';

export function WorldCanvas3D() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { windRef } = useWind();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const profile = qualityProfile();
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: !profile.compact,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    if (!context) return;
    let renderer: THREE.WebGLRenderer | undefined;
    let world: Foreground3DWorld | undefined;
    let frame = 0,
      last = 0,
      samples = 0,
      total = 0,
      level = 0,
      fast = 0;
    const ratios = [1, 0.8, 0.62];
    function resize() {
      if (!renderer || !world) return;
      const w = canvas!.clientWidth,
        h = canvas!.clientHeight;
      if (!w || !h) return;
      const pixelCap = Math.sqrt(3200000 / (w * h));
      renderer.setPixelRatio(Math.min(devicePixelRatio, profile.dprCap, pixelCap) * ratios[level]);
      renderer.setSize(w, h, false);
      world.resize(w, h);
      world.setBudget(ratios[level]);
    }
    function stop() {
      cancelAnimationFrame(frame);
      canvas!.style.visibility = 'hidden';
    }
    function draw(now: number) {
      if (!renderer || !world) return;
      const wind = windRef.current;
      if (level === 2 && now - last < 31 && wind.scrollBoost < 0.08) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const ms = now - last;
      const dt = Math.min(ms * 0.001, 0.08);
      last = now;
      if (ms > 0 && (level !== 2 || wind.scrollBoost >= 0.08)) {
        total += Math.min(ms, 100);
        if (++samples >= 50) {
          const mean = total / samples;
          fast = mean < 17.8 ? fast + 1 : 0;
          const next = mean > 23 ? Math.min(2, level + 1) : fast >= 4 ? Math.max(0, level - 1) : level;
          if (level !== next) {
            level = next;
            resize();
            fast = 0;
          }
          total = samples = 0;
        }
      }
      world.update(dt, windRef.current);
      renderer.render(world.scene, world.camera);
      frame = requestAnimationFrame(draw);
    }
    function resume() {
      cancelAnimationFrame(frame);
      if (document.hidden || context!.isContextLost()) return;
      canvas!.style.visibility = '';
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(resize);
    try {
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.AgXToneMapping;
      renderer.toneMappingExposure = 0.92;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      world = new Foreground3DWorld(profile);
      resize();
      world.update(0, windRef.current);
      renderer.compile(world.scene, world.camera);
      observer.observe(canvas);
      document.addEventListener('visibilitychange', resume);
      canvas.addEventListener('webglcontextlost', stop);
      canvas.addEventListener('webglcontextrestored', resume);
      resume();
    } catch (error) {
      stop();
      console.warn('Using the still invitation.', error);
    }
    return () => {
      stop();
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', stop);
      canvas.removeEventListener('webglcontextrestored', resume);
      document.removeEventListener('visibilitychange', resume);
      world?.dispose();
      renderer?.dispose();
    };
  }, [windRef]);
  return (
    <canvas
      ref={ref}
      className="world-canvas-3d"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 62,
        pointerEvents: 'none',
        filter: 'blur(.75px)',
      }}
    />
  );
}
