import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { weddingConfig } from '../config/weddingConfig';
import { useWind } from '../context/WindContext';
import { ParallaxLandscape } from './ParallaxLandscape';
import { ResponsivePicture } from './ResponsivePicture';
import './CoupleStory.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapters I, II, and III:
 * - Alternating full-width sunlit photorealistic landscapes with airy Pearl Ivory
 *   editorial typography, delicate gold borders, and zero SaaS card clutter.
 */
export const CoupleStory: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathLeftRef = useRef<SVGPathElement>(null);
  const pathRightRef = useRef<SVGPathElement>(null);
  const archFrameRef = useRef<HTMLDivElement>(null);
  const invitationRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useWind();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.story-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              end: 'top 45%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      [pathLeftRef.current, pathRightRef.current].forEach((p) => {
        if (!p) return;
        const length = p.getTotalLength();
        gsap.set(p, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(p, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.chapter-two',
            start: 'top 72%',
            end: 'bottom 65%',
            scrub: 1,
          },
        });
      });

      if (archFrameRef.current && invitationRef.current) {
        gsap.fromTo(
          archFrameRef.current,
          { scale: 1.1 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.chapter-three',
              start: 'top bottom',
              end: 'center center',
              scrub: 1.15,
            },
          }
        );

        gsap.fromTo(
          invitationRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 1.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: invitationRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  const { chapterOne, chapterTwo, chapterThree } = weddingConfig.story;
  const { couple } = weddingConfig;

  return (
    <div ref={rootRef} className="couple-story">
      {/* CHAPTER I — THE BEGINNING (Airy Pearl Ivory Editorial + Sunlit Countryside Band) */}
      <section id="chapter-one" className="chapter-one" aria-labelledby="chapter-one-title">
        <ParallaxLandscape
          srcBase="chapter1-countryside"
          alt="Bright sunlit medieval European countryside with lush green hills, swaying wild grass, and morning sunlight"
          tint="golden"
          className="chapter-one__vista"
        >
          <header className="chapter-one__header story-reveal">
            <p className="chapter-eyebrow">{chapterOne.eyebrow}</p>
            <h2 id="chapter-one-title" className="chapter-heading">
              {chapterOne.title}
            </h2>
            <blockquote className="chapter-one__quote">“{chapterOne.quote}”</blockquote>
          </header>
        </ParallaxLandscape>

        {/* Intimate Pearl Ivory Portrait Composition with Generous Breathing Room */}
        <div className="chapter-one__editorial">
          <div className="editorial-portraits">
            <article className="editorial-portrait editorial-portrait--bride story-reveal">
              <figure className="editorial-portrait__frame">
                <ResponsivePicture
                  srcBase="portrait-bride"
                  alt={`${couple.brideFullName} — demonstration editorial portrait in luminous antique ivory gown`}
                  className="editorial-portrait__img"
                  width={864}
                  height={1152}
                />
              </figure>
              <div className="editorial-portrait__copy">
                <p className="editorial-portrait__role">{couple.brideTitle}</p>
                <h3 className="editorial-portrait__name">{couple.brideFullName}</h3>
                <p className="editorial-portrait__note">{chapterOne.brideNote}</p>
              </div>
            </article>

            <article className="editorial-portrait editorial-portrait--groom story-reveal">
              <figure className="editorial-portrait__frame">
                <ResponsivePicture
                  srcBase="portrait-groom"
                  alt={`${couple.groomFullName} — demonstration editorial portrait in forest green tunic and champagne gold mantle in sunlit meadow`}
                  className="editorial-portrait__img"
                  width={864}
                  height={1152}
                />
              </figure>
              <div className="editorial-portrait__copy">
                <p className="editorial-portrait__role">{couple.groomTitle}</p>
                <h3 className="editorial-portrait__name">{couple.groomFullName}</h3>
                <p className="editorial-portrait__note">{chapterOne.groomNote}</p>
              </div>
            </article>
          </div>

          {couple.isDemoData && (
            <p className="editorial-demo-note story-reveal">{chapterOne.demoCaption}</p>
          )}
        </div>
      </section>

      {/* CHAPTER II — WHEN DESTINY MET LOVE */}
      <section id="chapter-two" className="chapter-two" aria-labelledby="chapter-two-title">
        <ParallaxLandscape
          srcBase="chapter2-garden"
          alt="Sunlit medieval walled garden with limestone paths winding through vibrant wildflowers toward an ancient stone arch"
          tint="garden"
          className="chapter-two__landscape"
        >
          <div className="chapter-two__inner">
            <header className="chapter-two__header story-reveal">
              <p className="chapter-eyebrow">{chapterTwo.eyebrow}</p>
              <h2 id="chapter-two-title" className="chapter-heading">
                {chapterTwo.title}
              </h2>
            </header>

            <div className="converging-stage">
              <svg
                className="converging-paths-svg"
                viewBox="0 0 600 460"
                fill="none"
                aria-hidden="true"
              >
                <path
                  ref={pathLeftRef}
                  d="M80,35 C135,160 220,235 300,335 C300,385 300,425 300,455"
                  stroke="rgba(197, 160, 89, 0.85)"
                  strokeWidth="1.4"
                />
                <path
                  ref={pathRightRef}
                  d="M520,35 C465,160 380,235 300,335 C300,385 300,425 300,455"
                  stroke="rgba(165, 42, 58, 0.65)"
                  strokeWidth="1.4"
                />
                <circle cx="300" cy="335" r="5" fill="#A52A3A" />
              </svg>

              <div className="chapter-two__verses">
                {chapterTwo.paragraphs.map((line, index) => (
                  <p
                    key={line}
                    className={`chapter-two__verse story-reveal chapter-two__verse--${index + 1}`}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </ParallaxLandscape>

        {/* Integrated Open Editorial Milestone Hairline (not boxed cards) */}
        <div className="chapter-two__milestones-band">
          <ol className="environmental-timeline" aria-label="Shared milestones">
            {chapterTwo.milestones.map((m) => (
              <li key={m.id} className="environmental-timeline__item story-reveal">
                <div className="environmental-timeline__marker" aria-hidden="true" />
                <span className="environmental-timeline__era">{m.era}</span>
                <p className="environmental-timeline__date">{m.dateLabel}</p>
                <h3 className="environmental-timeline__title">{m.title}</h3>
                <p className="environmental-timeline__desc">{m.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CHAPTER III — THE PROMISE */}
      <section id="chapter-three" className="chapter-three" aria-labelledby="chapter-three-title">
        <div ref={archFrameRef} className="chapter-three__backdrop" aria-hidden="true">
          <ResponsivePicture
            srcBase="chapter3-courtyard"
            alt="Sun-drenched medieval limestone castle courtyard draped with climbing crimson roses and flowing ivory linen curtains beneath a clear blue sky"
            className="chapter-three__img"
            width={1344}
            height={756}
          />
        </div>

        {/* Flowing Ivory Curtains Responding to Wind */}
        <div className="courtyard-curtain courtyard-curtain--left" aria-hidden="true" />
        <div className="courtyard-curtain courtyard-curtain--right" aria-hidden="true" />
        <div className="courtyard-sunbeams" aria-hidden="true" />

        <div ref={invitationRef} className="chapter-three__invitation parchment-folio">
          <p className="chapter-eyebrow">{chapterThree.eyebrow}</p>
          <h2 id="chapter-three-title" className="chapter-heading chapter-three__title">
            {chapterThree.title}
          </h2>

          <div className="vow-rule vow-rule--dark" aria-hidden="true">
            <span className="hero-scene__diamond" />
          </div>

          <p className="chapter-three__lead">{chapterThree.invitationLead}</p>

          <p className="chapter-three__names">
            <span>{couple.groomFullName}</span>
            <span className="chapter-three__and" aria-hidden="true">
              &amp;
            </span>
            <span>{couple.brideFullName}</span>
          </p>

          <p className="chapter-three__sub">{chapterThree.invitationBody}</p>
        </div>
      </section>
    </div>
  );
};
