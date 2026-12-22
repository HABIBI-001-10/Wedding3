import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { useWind } from '../context/WindContext';
import './AudioController.css';

interface AudioControllerProps {
  externalEnableSignal?: number;
}

/**
 * Procedural Medieval Chamber & Wind Soundtrack (Web Audio API).
 * Starts completely silent; awakens only on explicit visitor action.
 * Synthesizes gentle lute/harp arpeggios, warm string drone, delicate piano overtones,
 * and a soft wind-reactive breeze filtered through pink noise.
 */
export const AudioController: React.FC<AudioControllerProps> = ({ externalEnableSignal = 0 }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const { windRef } = useWind();

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const windFilterRef = useRef<BiquadFilterNode | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  const schedulerTimerRef = useRef<number | null>(null);
  const windRafRef = useRef<number | null>(null);
  const stepIndexRef = useRef(0);

  const stopEngine = useCallback(() => {
    if (schedulerTimerRef.current !== null) {
      window.clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    if (windRafRef.current !== null) {
      cancelAnimationFrame(windRafRef.current);
      windRafRef.current = null;
    }
    if (ctxRef.current && masterGainRef.current) {
      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setTargetAtTime(0.0001, now, 0.35);
      const oldCtx = ctxRef.current;
      window.setTimeout(() => {
        if (oldCtx.state !== 'closed') {
          oldCtx.close().catch(() => {});
        }
      }, 950);
    }
    ctxRef.current = null;
    masterGainRef.current = null;
    windFilterRef.current = null;
    windGainRef.current = null;
    setIsPlaying(false);
  }, []);

  const startEngine = useCallback(async () => {
    if (ctxRef.current) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(weddingConfig.audio.masterVolume, ctx.currentTime + 2.4);
    master.connect(ctx.destination);

    // Subtle warm delay/reverb tail for medieval stone-hall space
    const delayL = ctx.createDelay(1.0);
    const delayR = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.36;
    delayR.delayTime.value = 0.51;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 1800;

    delayL.connect(reverbFilter);
    reverbFilter.connect(feedback);
    feedback.connect(delayR);
    delayR.connect(delayL);
    reverbFilter.connect(master);

    // 1. Gentle wind ambience (filtered pink noise)
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 1.6;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.16;

    noiseSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    noiseSource.start();

    // 2. Warm sustained medieval strings drone (D2 + A2 + F3 gentle pad)
    const droneFreqs = [73.42, 110.0, 146.83];
    droneFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.08 : 0.045;
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 420;
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(master);
      osc.start();
    });

    // 3. Delicate lute/harp & soft piano arpeggio in D Dorian (evoking the reference audio)
    // Progression: Dm -> C -> BbMaj7 -> A7sus4
    const pattern = [
      146.83, 220.0, 261.63, 349.23, 329.63, 220.0,
      130.81, 196.0, 261.63, 329.63, 293.66, 196.0,
      116.54, 174.61, 220.0, 293.66, 261.63, 174.61,
      110.0, 164.81, 220.0, 293.66, 261.63, 220.0,
    ];

    const pluckNote = (freq: number, isAccent: boolean) => {
      if (!ctxRef.current) return;
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const noteFilter = ctx.createBiquadFilter();
      noteFilter.type = 'lowpass';
      noteFilter.frequency.setValueAtTime(isAccent ? 1850 : 1250, now);
      noteFilter.frequency.exponentialRampToValueAtTime(420, now + 2.4);

      const noteGain = ctx.createGain();
      const peak = isAccent ? 0.14 : 0.085;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + 0.028);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0.22;

      osc1.connect(noteFilter);
      osc2.connect(harmonicGain);
      harmonicGain.connect(noteFilter);
      noteFilter.connect(noteGain);
      noteGain.connect(master);
      noteGain.connect(delayL);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 3.3);
      osc2.stop(now + 3.3);
    };

    stepIndexRef.current = 0;
    pluckNote(pattern[0], true);
    schedulerTimerRef.current = window.setInterval(() => {
      stepIndexRef.current = (stepIndexRef.current + 1) % pattern.length;
      const idx = stepIndexRef.current;
      pluckNote(pattern[idx], idx % 6 === 0);
    }, 680);

    // Modulate wind sound softly from WindContext
    const updateWindSound = () => {
      if (!ctxRef.current || !windFilterRef.current || !windGainRef.current) return;
      const intensity = windRef.current.intensity;
      const targetFreq = 260 + intensity * 290;
      const targetGain = 0.1 + intensity * 0.11;
      const t = ctxRef.current.currentTime;
      windFilterRef.current.frequency.setTargetAtTime(targetFreq, t, 0.2);
      windGainRef.current.gain.setTargetAtTime(targetGain, t, 0.2);
      windRafRef.current = requestAnimationFrame(updateWindSound);
    };

    ctxRef.current = ctx;
    masterGainRef.current = master;
    windFilterRef.current = windFilter;
    windGainRef.current = windGain;
    setIsPlaying(true);
    windRafRef.current = requestAnimationFrame(updateWindSound);
  }, [windRef]);

  useEffect(() => {
    if (externalEnableSignal > 0 && !isPlaying) {
      startEngine();
    }
  }, [externalEnableSignal, isPlaying, startEngine]);

  useEffect(() => {
    return () => {
      stopEngine();
    };
  }, [stopEngine]);

  const toggleAudio = () => {
    if (isPlaying) {
      stopEngine();
    } else {
      startEngine();
    }
  };

  return (
    <div className="audio-dock">
      <button
        type="button"
        className="audio-toggle"
        onClick={toggleAudio}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? weddingConfig.audio.labelMute : weddingConfig.audio.labelPlay}
      >
        <span className={`audio-indicator ${isPlaying ? 'is-active' : ''}`} aria-hidden="true">
          {isPlaying ? <Volume2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
        </span>
        <span className="audio-label">
          {isPlaying ? weddingConfig.audio.labelMute : weddingConfig.audio.labelPlay}
        </span>
      </button>
    </div>
  );
};
