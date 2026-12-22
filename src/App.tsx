import React, { useEffect, useState } from 'react';
import { WindProvider } from './context/WindContext';
import { WorldCanvas3D } from './components/WorldCanvas3D';
import { CinematicIntro } from './components/CinematicIntro';
import { NavigationRibbon } from './components/NavigationRibbon';
import { WindSystem } from './components/WindSystem';
import { ScrollCamera } from './components/ScrollCamera';
import { HeroScene } from './components/HeroScene';
import { ChapterTransition } from './components/ChapterTransition';
import { CoupleStory } from './components/CoupleStory';
import { WeddingDetails } from './components/WeddingDetails';
import { MemoryGallery } from './components/MemoryGallery';
import { RSVPForm } from './components/RSVPForm';
import { FinalScene } from './components/FinalScene';
import { AudioController } from './components/AudioController';
import { weddingConfig } from './config/weddingConfig';

const PRELOAD_BASES = [
  'chapter1-countryside',
  'portrait-bride',
  'portrait-groom',
  'chapter2-garden',
  'chapter3-courtyard',
  'chapter6-hall',
  'final-poppies',
  ...weddingConfig.gallery.map((g) => g.srcBase),
];

export const App: React.FC = () => {
  const [introDone, setIntroDone] = useState(false);
  const [audioEnableSignal, setAudioEnableSignal] = useState(0);
  const [webglFallback, setWebglFallback] = useState(false);

  // Preload all sunlit photographic chapter scenes on mount for seamless 3D petal transitions
  useEffect(() => {
    const suffix = window.innerWidth < 768 ? '-md.webp' : '-lg.webp';
    PRELOAD_BASES.forEach((base) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/images/${base}${suffix}`;
    });
  }, []);

  return (
    <WindProvider>
      <a href="#main-story" className="skip-link visually-hidden">
        Skip to wedding invitation
      </a>

      {/* Hybrid Real-Time 3D Foreground Roses & Rose-Petal Transition Layer */}
      {!webglFallback && (
        <WorldCanvas3D onFallbackNeeded={() => setWebglFallback(true)} />
      )}

      <div className="film-grain" aria-hidden="true" />

      {!introDone && (
        <CinematicIntro
          onComplete={() => setIntroDone(true)}
          onEnableAudio={() => setAudioEnableSignal((n) => n + 1)}
        />
      )}

      <NavigationRibbon visible={introDone} />

      <WindSystem use2DFallbackParticles={webglFallback} />
      <ScrollCamera enabled={introDone} />

      <main id="main-story" tabIndex={-1} style={{ position: 'relative', zIndex: 10 }}>
        <HeroScene introDone={introDone} />

        <ChapterTransition verse="The wind carries what the heart remembers." />

        <CoupleStory />

        <ChapterTransition verse="Beneath sunlit arches, time prepares the vow." />

        <WeddingDetails />

        <ChapterTransition verse="Moments preserved in morning light." />

        <MemoryGallery />

        <ChapterTransition verse="By the sunlit cloister, we gather our cherished company." />

        <RSVPForm />

        <ChapterTransition />
      </main>

      <FinalScene />

      <AudioController externalEnableSignal={audioEnableSignal} />
    </WindProvider>
  );
};

export default App;
