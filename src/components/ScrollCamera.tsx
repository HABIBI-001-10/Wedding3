import { useLayoutEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useWind } from '../context/WindContext';
import { clamp, smooth } from '../utils/windNoise';

gsap.registerPlugin(ScrollTrigger);

export function ScrollCamera() {
  const { reducedMotion, setScrollMetrics, windRef } = useWind();
  useLayoutEffect(() => {
    if (reducedMotion) return;
    const origin = document.querySelector<HTMLElement>('.opening')!;
    const stage = origin.querySelector<HTMLElement>('.opening__stage')!;
    const hero = origin.querySelector<HTMLElement>('.hero-scene')!;
    const plate = origin.querySelector<HTMLElement>('.hero-scene__plate-wrap')!;
    const view = origin.querySelector<HTMLElement>('.opening__view')!;
    const story = origin.querySelector<HTMLElement>('.opening__story')!;
    const bands = Array.from(
      document.querySelectorAll<HTMLElement>('[data-wind-transition],.chapter-two,.chapter-three')
    );
    const end = document.querySelector<HTMLElement>('.final-scene')!;
    const wind = windRef.current;
    let travel = 1,
      footer = 0,
      height = 0;
    let centers: number[] = [];
    let last = -1;
    function render() {
      const y = window.scrollY;
      const t = clamp(y / travel, 0, 1);
      if (last !== t) {
        // A diagonal front, travelling with the leading petals. Only the two
        // landscapes overlap. There is no full-screen colour or opacity tween.
        const edge = (t - 0.5) * 275 + 50;
        hero.style.maskImage =
          t <= 0.27 || t >= 0.73
            ? ''
            : `linear-gradient(72deg, transparent ${edge - 10}%, black ${edge + 10}%)`;
        hero.style.visibility = t >= 0.73 ? 'hidden' : '';
        hero.inert = t > 0.38;
        story.style.visibility = t < 0.3 ? 'hidden' : '';
        plate.style.transform = `scale(${1 + 0.095 * smooth(0.01, 0.74, t)})`;
        view.style.transform = `scale(${1 + 0.085 * (1 - smooth(0.25, 1, t))})`;
        story.style.transform = `translateY(${(1 - smooth(0.5, 1, t)) * 34}px)`;
        last = t;
      }
      wind.travel = t;
      wind.scrollProgress = clamp(y / Math.max(1, document.documentElement.scrollHeight - height), 0, 1);
      wind.garden = Math.max(1 - smooth(0.05, 0.46, t), smooth(footer - height * 0.36, footer, y));
      let phase = t;
      if (t >= 1) {
        let best = 1;
        for (const center of centers) {
          const offset = (y + height * 0.5 - center) / (height * 0.92);
          if (Math.abs(offset) < best) {
            best = Math.abs(offset);
            phase = clamp(0.5 + offset, 0, 1);
          }
        }
      }
      wind.sweep = phase;
      wind.curtainDensity = Math.sin(Math.PI * phase) ** 2;
    }
    function measure() {
      const y = window.scrollY;
      height = window.innerHeight;
      travel = Math.max(1, origin.offsetHeight - stage.offsetHeight);
      centers = bands.map(
        (el) =>
          el.getBoundingClientRect().top +
          y +
          (el.hasAttribute('data-wind-transition') ? el.offsetHeight / 2 : 0)
      );
      footer = end.getBoundingClientRect().top + y;
      render();
    }
    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      autoRaf: true,
      prevent: (node) => node.matches('textarea, select, dialog'),
    });
    lenis.on('scroll', (e) => {
      setScrollMetrics(e.velocity, e.progress);
      render();
      ScrollTrigger.update();
    });
    // Native fragment navigation would jump ahead of the petal sweep.
    // Leave modified clicks and links to other pages to the browser.
    function navigate(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, {
        immediate: link.classList.contains('skip-link'),
        duration: target.id === 'chapter-one' ? 1.65 : 1.15,
        easing: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
        onComplete: () => {
          if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
          if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        },
      });
    }
    document.addEventListener('click', navigate);
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(stage);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', render, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', render);
      document.removeEventListener('click', navigate);
      lenis.destroy();
      hero.inert = false;
      for (const node of [hero, plate, view, story]) node.removeAttribute('style');
    };
  }, [reducedMotion, setScrollMetrics, windRef]);
  return null;
}
