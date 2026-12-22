import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { clamp, lerp, sampleWindNoise, type WindState } from '../utils/windNoise';

interface WindContextValue {
  windRef: React.MutableRefObject<WindState>;
  reducedMotion: boolean;
  setScrollMetrics: (velocity: number, progress: number) => void;
  setCurtainDensity: (density: number) => void;
}

const initialWindState: WindState = {
  direction: 1,
  intensity: 0.3,
  baseIntensity: 0.3,
  scrollBoost: 0,
  gust: 0,
  scrollVelocity: 0,
  scrollProgress: 0,
  curtainDensity: 0,
  reducedMotion: false,
};

const WindContext = createContext<WindContextValue | null>(null);

export const WindProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const windRef = useRef<WindState>({ ...initialWindState });
  const targetCurtainRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(mq.matches);
      windRef.current.reducedMotion = mq.matches;
    };
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const state = windRef.current;

      if (state.reducedMotion) {
        state.intensity = 0.06;
        state.gust = 0;
        state.scrollBoost = 0;
        state.curtainDensity = 0;
        document.documentElement.style.setProperty('--wind-gust', '0');
        document.documentElement.style.setProperty('--wind-intensity', '0.06');
        document.documentElement.style.setProperty('--wind-curtain', '0');
        return;
      }

      const gust = sampleWindNoise(elapsed);
      state.gust = gust;

      // Smoothly decay scroll boost back toward gentle ambient breeze when visitor stops scrolling
      state.scrollBoost = lerp(state.scrollBoost, 0, 0.042);
      state.scrollVelocity = lerp(state.scrollVelocity, 0, 0.075);
      state.curtainDensity = lerp(state.curtainDensity, targetCurtainRef.current, 0.14);

      const targetIntensity = clamp(
        state.baseIntensity +
          Math.abs(gust) * 0.22 +
          state.scrollBoost +
          state.curtainDensity * 1.1,
        0.22,
        2.35
      );
      state.intensity = lerp(state.intensity, targetIntensity, 0.08);

      document.documentElement.style.setProperty('--wind-gust', gust.toFixed(4));
      document.documentElement.style.setProperty('--wind-intensity', state.intensity.toFixed(4));
      document.documentElement.style.setProperty('--wind-curtain', state.curtainDensity.toFixed(4));

      rafId = requestAnimationFrame(tick);
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    } else {
      windRef.current.reducedMotion = true;
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const setScrollMetrics = useCallback((velocity: number, progress: number) => {
    const state = windRef.current;
    state.scrollProgress = clamp(progress, 0, 1);
    state.scrollVelocity = velocity;
    if (Math.abs(velocity) > 0.25) {
      state.direction = velocity > 0 ? 1 : -1;
    }
    const speed = Math.abs(velocity);
    const boostTarget = clamp(speed * 0.036, 0, 1.45);
    state.scrollBoost = Math.max(state.scrollBoost, boostTarget);
  }, []);

  const setCurtainDensity = useCallback((density: number) => {
    targetCurtainRef.current = clamp(density, 0, 1);
  }, []);

  return (
    <WindContext.Provider value={{ windRef, reducedMotion, setScrollMetrics, setCurtainDensity }}>
      {children}
    </WindContext.Provider>
  );
};

export function useWind(): WindContextValue {
  const ctx = useContext(WindContext);
  if (!ctx) {
    throw new Error('useWind must be used within a WindProvider');
  }
  return ctx;
}
