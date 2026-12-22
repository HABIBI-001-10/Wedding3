import { lazy, Suspense } from 'react';
import { weddingConfig } from './config/weddingConfig';
import { WindProvider, useWind } from './context/WindContext';
import { NavigationRibbon } from './components/NavigationRibbon';
import { ScrollCamera } from './components/ScrollCamera';
import { HeroScene } from './components/HeroScene';
import { ChapterTransition } from './components/ChapterTransition';
import { CoupleStory } from './components/CoupleStory';
import { WeddingDetails } from './components/WeddingDetails';
import { MemoryGallery } from './components/MemoryGallery';
import { RSVPForm } from './components/RSVPForm';
import { FinalScene } from './components/FinalScene';

// The invitation works independently of the optional 3D layer.
const World = lazy(() =>
  import('./components/WorldCanvas3D')
    .then((m) => ({ default: m.WorldCanvas3D }))
    .catch(() => ({ default: () => <></> }))
);

function Invitation() {
  const { reducedMotion } = useWind();
  return (
    <>
      <a href="#chapter-four" className="skip-link visually-hidden">
        Skip to wedding details
      </a>
      <NavigationRibbon />
      <ScrollCamera />
      <main id="main-story" tabIndex={-1}>
        <HeroScene />
        <CoupleStory />
        <ChapterTransition verse={weddingConfig.story.heroTagline} />
        <WeddingDetails />
        <ChapterTransition verse="Moments preserved in morning light." />
        <MemoryGallery />
        <ChapterTransition verse="By the sunlit cloister, we gather our cherished company." />
        <RSVPForm />
        <ChapterTransition />
      </main>
      <FinalScene />
      {!reducedMotion && (
        <Suspense fallback={null}>
          <World />
        </Suspense>
      )}
    </>
  );
}

export const App = () => (
  <WindProvider>
    <Invitation />
  </WindProvider>
);
export default App;
