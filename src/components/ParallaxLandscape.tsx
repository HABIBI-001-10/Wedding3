import React, { useEffect, useRef } from 'react';
import { ResponsivePicture } from './ResponsivePicture';
import './ParallaxLandscape.css';

interface ParallaxLandscapeProps {
  srcBase: string;
  alt: string;
  className?: string;
  children?: React.ReactNode;
  tint?: 'golden' | 'garden' | 'cloister' | 'twilight';
}

/**
 * Multi-layer bright sunlit atmospheric landscape frame using native CSS view-timeline
 * parallax with an IntersectionObserver + prefers-reduced-motion fallback.
 * Images remain radiant and un-muddied; edges melt gently into sunlit ivory.
 */
export const ParallaxLandscape: React.FC<ParallaxLandscapeProps> = ({
  srcBase,
  alt,
  className = '',
  children,
  tint = 'golden',
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const bgLayer = bgLayerRef.current;
    if (!wrapper || !bgLayer) return;

    const supportsNative = CSS.supports(
      '(animation-timeline: view()) and (animation-range: entry)'
    );
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (supportsNative || reduced) return;

    const onScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const progress = (vh - rect.top) / (vh + rect.height);
      const offset = (progress - 0.5) * 85;
      bgLayer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.08)`;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
          } else {
            window.removeEventListener('scroll', onScroll);
          }
        }
      },
      { threshold: 0 }
    );

    observer.observe(wrapper);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={wrapperRef} className={`parallax-landscape parallax-landscape--${tint} ${className}`}>
      <div ref={bgLayerRef} className="parallax-landscape__bg" aria-hidden="true">
        <ResponsivePicture
          srcBase={srcBase}
          alt={alt}
          className="parallax-landscape__img"
          lazy={false}
        />
      </div>
      <div className="parallax-landscape__atmosphere" aria-hidden="true" />
      <div className="parallax-landscape__content">{children}</div>
    </div>
  );
};
