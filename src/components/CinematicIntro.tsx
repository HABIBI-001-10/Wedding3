import React, { useState } from 'react';
import { weddingConfig } from '../config/weddingConfig';
import { useWind } from '../context/WindContext';
import './CinematicIntro.css';

interface CinematicIntroProps {
  onComplete: () => void;
  onEnableAudio: () => void;
}

/**
 * Luxury Ivory Stationery & Crimson Wax-Seal Opening:
 * - No gloomy waiting screens; presents a tactile pearl-ivory invitation with antique gold borders.
 * - Clicking "Open Invitation" gently breaks the crimson wax seal, awakens wind & optional strings,
 *   sends 3D rose petals sweeping across the screen, and parts the paper to reveal the sunlit world.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  onEnableAudio,
}) => {
  const { reducedMotion, setCurtainDensity, setScrollMetrics } = useWind();
  const [stage, setStage] = useState<'sealed' | 'opening' | 'done'>('sealed');

  const triggerOpening = (withAudio: boolean) => {
    if (stage !== 'sealed') return;
    if (withAudio) {
      onEnableAudio();
    }

    if (reducedMotion) {
      setStage('done');
      onComplete();
      return;
    }

    setStage('opening');
    // Summon a graceful gust of 3D crimson rose petals as the paper opens
    setScrollMetrics(26, 0);
    setCurtainDensity(0.85);

    window.setTimeout(() => {
      setCurtainDensity(0);
    }, 900);

    window.setTimeout(() => {
      setStage('done');
      onComplete();
    }, 1350);
  };

  if (stage === 'done') return null;

  const { couple, event, story } = weddingConfig;

  return (
    <div
      className={`seal-intro ${stage === 'opening' ? 'is-opening' : ''}`}
      role="region"
      aria-label="Wedding invitation seal"
    >
      {/* Left & Right Pearl-Ivory Stationery Leaves that part gently in the wind */}
      <div className="seal-intro__leaf seal-intro__leaf--left" aria-hidden="true" />
      <div className="seal-intro__leaf seal-intro__leaf--right" aria-hidden="true" />

      <div className="seal-intro__card">
        <div className="seal-intro__inner-border" aria-hidden="true" />

        {/* Delicate botanical rose crest */}
        <svg
          className="seal-intro__crest"
          viewBox="0 0 80 44"
          width="72"
          height="40"
          aria-hidden="true"
        >
          <path
            d="M8 22 H28 M52 22 H72"
            stroke="#C5A059"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <circle cx="40" cy="22" r="10" fill="none" stroke="#C5A059" strokeWidth="0.9" />
          <path
            d="M40 16 C43 16 46 19 46 22 C46 26 40 30 40 30 C40 30 34 26 34 22 C34 19 37 16 40 16 Z"
            fill="#A52A3A"
            opacity="0.88"
          />
        </svg>

        <p className="seal-intro__kicker">{weddingConfig.conceptName}</p>

        <h2 className="seal-intro__names">
          <span>{couple.groomFirstName}</span>
          <span className="seal-intro__amp" aria-hidden="true">
            &amp;
          </span>
          <span>{couple.brideFirstName}</span>
        </h2>

        <p className="seal-intro__verse">{story.introLines[0]} {story.introLines[1]}</p>

        <p className="seal-intro__date">{event.displayDate}</p>

        {/* Interactive Crimson Wax Seal Button */}
        <div className="seal-intro__actions">
          <button
            type="button"
            className="wax-seal-btn"
            onClick={() => triggerOpening(true)}
            aria-label="Open wedding invitation with music"
          >
            <span className="wax-seal-btn__emblem" aria-hidden="true">
              <span className="wax-seal-btn__monogram">
                {couple.groomMonogram}·{couple.brideMonogram}
              </span>
            </span>
            <span className="wax-seal-btn__label">Open Invitation</span>
          </button>

          <button
            type="button"
            className="seal-intro__quiet-btn"
            onClick={() => triggerOpening(false)}
          >
            Enter Quietly (Mute Sound)
          </button>
        </div>
      </div>
    </div>
  );
};
