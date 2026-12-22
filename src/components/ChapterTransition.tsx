import React from 'react';
import './ChapterTransition.css';

interface ChapterTransitionProps {
  verse?: string;
}

/**
 * Wind-Driven Rose Petal Transition Zone between sunlit chapters.
 * Registers with ScrollCamera via [data-wind-transition] so passing petals
 * lift, swirl across the camera lens, and disperse to reveal the next preloaded scene.
 */
export const ChapterTransition: React.FC<ChapterTransitionProps> = ({ verse }) => {
  return (
    <div
      className="chapter-transition"
      data-wind-transition
      aria-hidden={verse ? undefined : true}
    >
      <div className="chapter-transition__sunwash" aria-hidden="true" />
      <div className="chapter-transition__breeze-ribbon" aria-hidden="true" />
      {verse ? <p className="chapter-transition__verse">{verse}</p> : null}
    </div>
  );
};
