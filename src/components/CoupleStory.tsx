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
      <section className="chapter-one" aria-label="The couple">
        <p className="story-dedication">{weddingConfig.story.introLines.join(' ')}</p>
        <div className="chapter-one__editorial">
          <div className="editorial-portraits">
            <article className="editorial-portrait editorial-portrait--bride story-reveal">
              <figure className="editorial-portrait__frame">
                <ResponsivePicture
                  srcBase="portrait-bride"
                  alt={`${couple.brideFullName} in luminous antique ivory gown`}
                  className="editorial-portrait__img"
                  lazy
                  sizes="(max-width: 860px) 90vw, 38vw"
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
                  alt={`${couple.groomFullName} in forest green tunic and champagne gold mantle in sunlit meadow`}
                  className="editorial-portrait__img"
                  lazy
                  sizes="(max-width: 860px) 90vw, 38vw"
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
          <a className="chapter-three__link" href="#chapter-four">
            View wedding details ↓
          </a>
        </div>
      </section>
    </div>
  );
};
