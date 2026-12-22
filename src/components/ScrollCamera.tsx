import React, { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useWind } from '../context/WindContext';

gsap.registerPlugin(ScrollTrigger);

interface ScrollCameraProps {
  enabled: boolean;
}

/**
 * Coordinates Lenis smooth scrolling with GSAP ScrollTrigger, feeds scroll velocity
 * into WindContext, and computes section-transition proximity for the swirling
 * rose-petal curtain without any opaque overlays or abrupt cuts.
 */
export const ScrollCamera: React.FC<ScrollCameraProps> = ({ enabled }) => {
  const { setScrollMetrics, setCurtainDensity, reducedMotion } = useWind();

  useEffect(() => {
    if (!enabled || reducedMotion) return;

    const updateTransitionCurtain = () => {
      const transitions = document.querySelectorAll<HTMLElement>('[data-wind-transition]');
      const vh = window.innerHeight || 800;
      const center = vh * 0.5;
      const influenceRadius = vh * 0.62;
      let maxDensity = 0;

      for (const el of transitions) {
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height * 0.5;
        const dist = Math.abs(elCenter - center);
        if (dist < influenceRadius) {
          const normalized = dist / influenceRadius;
          const density = Math.pow(Math.cos(normalized * Math.PI * 0.5), 1.45);
          if (density > maxDensity) maxDensity = density;
        }
      }

      setCurtainDensity(maxDensity);
    };

    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.25,
    });

    lenis.on('scroll', (e: { velocity: number; progress: number }) => {
      ScrollTrigger.update();
      setScrollMetrics(e.velocity || 0, e.progress || 0);
      updateTransitionCurtain();
    });

    const onTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);
    updateTransitionCurtain();

    return () => {
      gsap.ticker.remove(onTicker);
      lenis.destroy();
    };
  }, [enabled, reducedMotion, setScrollMetrics, setCurtainDensity]);

  return null;
};
