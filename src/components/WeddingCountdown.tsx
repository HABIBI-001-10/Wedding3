import React, { useEffect, useState } from 'react';
import type { Temporal as TemporalNamespace } from 'temporal-polyfill';
import { weddingConfig } from '../config/weddingConfig';
import './WeddingCountdown.css';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

type TemporalLike = typeof TemporalNamespace;

/**
 * Loads Temporal (native or temporal-polyfill) and computes exact
 * IANA timezone-aware differential per Modern Web Guidance.
 */
async function ensureTemporal(): Promise<TemporalLike> {
  const g = globalThis as unknown as { Temporal?: TemporalLike };
  if (typeof g.Temporal !== 'undefined') {
    return g.Temporal;
  }
  const poly = await import('temporal-polyfill');
  g.Temporal = poly.Temporal;
  return poly.Temporal;
}

function computeCountdown(
  T: TemporalLike,
  dateISO: string,
  time24: string,
  timezone: string
): CountdownParts {
  const now = T.Now.zonedDateTimeISO(timezone);
  const target = T.PlainDate.from(dateISO)
    .toPlainDateTime(time24)
    .toZonedDateTime(timezone, { disambiguation: 'compatible' });

  const diff = now.until(target, {
    largestUnit: 'day',
    smallestUnit: 'second',
  });

  if (diff.sign <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  return {
    days: diff.days,
    hours: diff.hours,
    minutes: diff.minutes,
    seconds: diff.seconds,
    isPast: false,
  };
}

export const WeddingCountdown: React.FC = () => {
  const { dateISO, ceremonyTime24, timezone } = weddingConfig.event;
  const [parts, setParts] = useState<CountdownParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let timer = 0;

    ensureTemporal().then((T) => {
      if (!active) return;
      const update = () => {
        setParts(computeCountdown(T, dateISO, ceremonyTime24, timezone));
        setReady(true);
      };
      update();
      timer = window.setInterval(update, 1000);
    });

    return () => {
      active = false;
      if (timer) window.clearInterval(timer);
    };
  }, [dateISO, ceremonyTime24, timezone]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="wedding-countdown" aria-label={weddingConfig.story.chapterFour.countdownHeading}>
      <p className="wedding-countdown__label">
        {parts.isPast
          ? 'The Vow Has Begun'
          : weddingConfig.story.chapterFour.countdownHeading}
      </p>

      {!parts.isPast && (
        <dl className="wedding-countdown__grid" aria-live="off">
          <div className="wedding-countdown__unit">
            <dt className="wedding-countdown__term">Days</dt>
            <dd className="wedding-countdown__value">{ready ? parts.days : '—'}</dd>
          </div>
          <div className="wedding-countdown__unit">
            <dt className="wedding-countdown__term">Hours</dt>
            <dd className="wedding-countdown__value">{ready ? pad(parts.hours) : '—'}</dd>
          </div>
          <div className="wedding-countdown__unit">
            <dt className="wedding-countdown__term">Minutes</dt>
            <dd className="wedding-countdown__value">{ready ? pad(parts.minutes) : '—'}</dd>
          </div>
          <div className="wedding-countdown__unit">
            <dt className="wedding-countdown__term">Seconds</dt>
            <dd className="wedding-countdown__value">{ready ? pad(parts.seconds) : '—'}</dd>
          </div>
        </dl>
      )}

      <p className="wedding-countdown__tz">Time Zone · {timezone}</p>
    </div>
  );
};
