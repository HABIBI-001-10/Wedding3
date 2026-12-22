import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { clamp, lerp, sampleWindNoise, type WindState } from '../utils/windNoise';

interface WindContextValue {
  windRef: React.MutableRefObject<WindState>;
  reducedMotion: boolean;
  setScrollMetrics: (velocity: number, progress: number) => void;
}

const initial: WindState = {
  intensity: 0.22,
  scrollBoost: 0,
  gust: 0,
  scrollProgress: 0,
  direction: 1,
  curtainDensity: 0,
  sweep: 0,
  travel: 0,
  garden: 1,
  reducedMotion: false,
};
const WindContext = createContext<WindContextValue | null>(null);
const preference = '(prefers-reduced-motion: reduce)';

export const WindProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const windRef = useRef<WindState>({ ...initial });
  const [reducedMotion, setReduced] = useState(() => matchMedia(preference).matches);
  const direction = useRef(1);
  useEffect(() => {
    const mq = matchMedia(preference);
    const sync = () => setReduced(mq.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const w = windRef.current;
    if (reducedMotion) {
      Object.assign(w, initial, { reducedMotion: true, intensity: 0.1 });
      return;
    }
    w.reducedMotion = false;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      w.gust = sampleWindNoise(now * 0.001);
      w.scrollBoost *= Math.exp(-4.2 * dt);
      w.direction = lerp(w.direction, direction.current, 1 - Math.exp(-5 * dt));
      // Ease the breeze out when the reader stops in the middle of a transition.
      const pressure = w.scrollBoost * (0.54 + 0.92 * w.curtainDensity);
      w.intensity = lerp(w.intensity, 0.18 + 0.13 * Math.abs(w.gust) + pressure, 1 - Math.exp(-6 * dt));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  const setScrollMetrics = useCallback((velocity: number, progress: number) => {
    const w = windRef.current;
    w.scrollProgress = clamp(progress, 0, 1);
    if (Math.abs(velocity) > 0.25) direction.current = Math.sign(velocity);
    w.scrollBoost = Math.max(w.scrollBoost, clamp(Math.abs(velocity) * 0.047, 0, 1.25));
  }, []);
  return (
    <WindContext.Provider value={{ windRef, reducedMotion, setScrollMetrics }}>
      {children}
    </WindContext.Provider>
  );
};

export function useWind() {
  const ctx = useContext(WindContext);
  if (!ctx) throw new Error('useWind requires WindProvider');
  return ctx;
}
