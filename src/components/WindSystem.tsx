import React from 'react';
import { PetalParticles } from './PetalParticles';
import './WindSystem.css';

interface WindSystemProps {
  use2DFallbackParticles?: boolean;
}

/**
 * Environmental Sunlit Wind System:
 * - Renders warm sunlit atmospheric haze & petal-curtain bloom synced to scroll transitions.
 * - Uses 2D fallback petals only when WebGL 3D world canvas is unavailable; otherwise
 *   all 3D rose petals render directly inside WorldCanvas3D's 3D world space.
 */
export const WindSystem: React.FC<WindSystemProps> = ({ use2DFallbackParticles = false }) => {
  return (
    <>
      <div className="wind-atmosphere" aria-hidden="true">
        <div className="wind-sunbeam wind-sunbeam--far" />
        <div className="wind-sunbeam wind-sunbeam--near" />
        <div className="wind-curtain-glow" />
      </div>
      {use2DFallbackParticles && <PetalParticles />}
    </>
  );
};
