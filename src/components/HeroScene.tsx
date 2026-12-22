import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { weddingConfig } from '../config/weddingConfig';
import { useWind } from '../context/WindContext';
import { ResponsivePicture } from './ResponsivePicture';
import './HeroScene.css';

gsap.registerPlugin(ScrollTrigger);

interface HeroSceneProps {
  introDone: boolean;
}

/**
 * Breathtaking Hybrid Hero Composition:
 * - Background & Midground: Bright sunlit medieval morning meadow with crimson poppies,
 *   glowing ivory cloak, knight holding a single crimson rose, noble white horse, and distant castle.
 * - Foreground: Genuine Three.js 3D crimson roses, swaying foliage, and swirling 3D petals
 *   rendered seamlessly in Foreground3DWorld.
 * - Looks composed and luminous even when animations are completely disabled.
 */
export const HeroScene: React.FC<HeroSceneProps> = ({ introDone }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const skyLayerRef = useRef<HTMLDivElement>(null);
  const subjectLayerRef = useRef<HTMLDivElement>(null);
  const titleGroupRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useWind();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Gentle imperceptible film push-in when resting on the hero landscape
      gsap.fromTo(
        subjectLayerRef.current,
        { scale: 1.0 },
        {
          scale: 1.055,
          duration: 20,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        }
      );

      // Subtle depth-aware scroll parallax (never fades to blank)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.15,
        },
      });

      tl.to(skyLayerRef.current, { yPercent: 8, ease: 'none' }, 0)
        .to(subjectLayerRef.current, { yPercent: 12, ease: 'none' }, 0)
        .to(titleGroupRef.current, { yPercent: 18, opacity: 0.2, ease: 'none' }, 0);
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className={`hero-scene ${introDone ? 'is-revealed' : ''}`}
      aria-labelledby="hero-couple-names"
    >
      <div ref={skyLayerRef} className="hero-scene__sunlight" aria-hidden="true" />

      <div ref={subjectLayerRef} className="hero-scene__plate-wrap">
        <ResponsivePicture
          srcBase="hero-desktop"
          mobileSrcBase="hero-mobile"
          alt="A medieval knight in polished silver armor and a flowing ivory cloak holding a single crimson rose beside a white horse in a bright sunlit meadow of crimson poppies and lush green grass, with a distant stone castle beneath a clear blue morning sky"
          className="hero-scene__plate"
          priority="high"
          width={1344}
          height={756}
        />
        <div className="hero-scene__cloak-wind" aria-hidden="true" />
      </div>

      {/* Whisper-light pearl ivory melt at very bottom edge into Chapter I */}
      <div className="hero-scene__horizon-fade" aria-hidden="true" />

      {/* Intentional Negative Space Typography in Bright Morning Sky */}
      <div ref={titleGroupRef} className="hero-scene__overlay">
        <p className="hero-scene__concept">{weddingConfig.conceptName}</p>

        <h1 id="hero-couple-names" className="hero-scene__names">
          <span className="hero-scene__name">{weddingConfig.couple.groomFirstName}</span>
          <span className="hero-scene__amp" aria-hidden="true">
            &amp;
          </span>
          <span className="hero-scene__name">{weddingConfig.couple.brideFirstName}</span>
        </h1>

        <div className="vow-rule" aria-hidden="true">
          <span className="hero-scene__diamond" />
        </div>

        <p className="hero-scene__tagline">{weddingConfig.story.heroTagline}</p>
        <p className="hero-scene__date">{weddingConfig.event.displayDate}</p>
      </div>

      {/* Purely Visual Animated Petal & Gold Hairline Cue (no text) */}
      <a
        href="#chapter-one"
        className="hero-scene__scroll-cue"
        aria-label="Scroll down to Chapter I"
      >
        <svg
          className="hero-scene__petal-cue"
          viewBox="0 0 24 24"
          width="15"
          height="15"
          aria-hidden="true"
        >
          <path
            d="M12 21C12 21 5 14.5 5 8.8C5 5.4 7.8 3 10.6 3C11.5 3 12 3.6 12 3.6C12 3.6 12.5 3 13.4 3C16.2 3 19 5.4 19 8.8C19 14.5 12 21 12 21Z"
            fill="#A52A3A"
          />
        </svg>
        <span className="hero-scene__scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
};
