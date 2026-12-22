import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { weddingConfig } from '../config/weddingConfig';
import { useWind } from '../context/WindContext';
import { ResponsivePicture } from './ResponsivePicture';
import './FinalScene.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Final Chapter — Forever:
 * Bright sunlit meadow of crimson poppies overlooking a distant medieval castle
 * with the couple walking hand-in-hand beneath a luminous golden morning sky.
 */
export const FinalScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const skyVeilRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useWind();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (skyVeilRef.current) {
        gsap.fromTo(
          skyVeilRef.current,
          { opacity: 0.72 },
          {
            opacity: 0.28,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'center center',
              scrub: 1.1,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.final-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 1.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const { couple, event, story } = weddingConfig;

  return (
    <footer ref={sectionRef} className="final-scene" aria-labelledby="final-forever-heading">
      <div className="final-scene__backdrop" aria-hidden="true">
        <ResponsivePicture
          srcBase="final-poppies"
          alt="Bride in flowing antique ivory gown and groom in forest green cloak walking hand-in-hand through a sunlit meadow of crimson poppies toward a distant medieval castle beneath a bright blue sky"
          className="final-scene__img"
          width={1344}
          height={756}
        />
      </div>

      <div ref={skyVeilRef} className="final-scene__sunwash" aria-hidden="true" />
      <div className="final-scene__edge-blend" aria-hidden="true" />

      <div className="final-scene__content">
        <p id="final-forever-heading" className="final-scene__line final-reveal">
          {story.finalChapter.lines[0]}
        </p>
        <p className="final-scene__line final-scene__line--second final-reveal">
          {story.finalChapter.lines[1]}
        </p>

        <div className="vow-rule vow-rule--dark final-reveal" aria-hidden="true">
          <span className="hero-scene__diamond" />
        </div>

        <p className="final-scene__names final-reveal">
          {couple.groomFirstName} &amp; {couple.brideFirstName}
        </p>
        <p className="final-scene__date final-reveal">{event.displayDate}</p>
        <p className="final-scene__closing final-reveal">{story.finalChapter.closingLine}</p>

        <p className="final-scene__colophon">
          {weddingConfig.conceptName} · Bespoke Invitation
        </p>
      </div>
    </footer>
  );
};
