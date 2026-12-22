import { ChevronDown, Mail } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { ResponsivePicture } from './ResponsivePicture';
import './HeroScene.css';

export function HeroScene() {
  const { couple, conceptName, event, story } = weddingConfig;
  const date = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(event.dateISO));

  return (
    <div className="opening">
      <div className="opening__stage">
        <section className="hero-scene" aria-labelledby="hero-couple-names">
          <div className="hero-scene__plate-wrap">
            <ResponsivePicture
              srcBase="hero-desktop"
              mobileSrcBase="hero-mobile"
              alt="A knight in an ivory cloak holds a single rose beside a white horse in a meadow overlooking the castle."
              className="hero-scene__plate"
              priority="high"
              width={1672}
              height={941}
            />
          </div>
          <div className="hero-scene__overlay">
            <p className="hero-scene__concept">{conceptName}</p>
            <h1 id="hero-couple-names" className="hero-scene__names">
              <span>{couple.groomFirstName}</span>
              <span className="hero-scene__amp">&amp;</span>
              <span>{couple.brideFirstName}</span>
            </h1>
            <time className="hero-scene__date" dateTime={event.dateISO}>
              {date}
            </time>
            <a className="open-vow" href="#chapter-one">
              <Mail size={18} strokeWidth={1.4} aria-hidden="true" />
              Open invitation
            </a>
          </div>
          <a className="hero-scene__scroll-cue" href="#chapter-one" aria-label="Scroll to our story">
            <span>{story.heroScrollCue || 'Scroll to explore'}</span>
            <ChevronDown size={20} strokeWidth={1.4} aria-hidden="true" />
          </a>
        </section>
        <section className="opening__valley" aria-labelledby="chapter-one-title">
          <ResponsivePicture
            srcBase="chapter1-countryside"
            className="opening__view"
            alt="Morning light falling across the rolling hills."
          />
          <header className="opening__story">
            <p className="chapter-eyebrow">{story.chapterOne.eyebrow}</p>
            <h2 className="chapter-heading" id="chapter-one-title">
              {story.chapterOne.title}
            </h2>
            <p>{story.chapterOne.quote}</p>
          </header>
        </section>
      </div>
      <div id="chapter-one" tabIndex={-1} aria-label="Our story" />
    </div>
  );
}
