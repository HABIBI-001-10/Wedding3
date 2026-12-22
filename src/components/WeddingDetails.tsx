import React from 'react';
import { CalendarPlus, MapPin } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { WeddingCountdown } from './WeddingCountdown';
import './WeddingDetails.css';

function buildIcsContent(): string {
  const { dateISO, ceremonyTime24, durationHours, timezone, calendarTitle, calendarDescription, venueName, venueAddress } =
    weddingConfig.event;

  const cleanDate = dateISO.replace(/-/g, '');
  const cleanTime = ceremonyTime24.replace(/:/g, '');
  const startHour = Number(ceremonyTime24.slice(0, 2));
  const endHour = String((startHour + durationHours) % 24).padStart(2, '0');
  const endTime = `${endHour}${ceremonyTime24.slice(3, 5)}${ceremonyTime24.slice(6, 8)}`;

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Eternal Vow//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:eternal-vow-${cleanDate}@theeternalvow.local`,
    `SUMMARY:${escapeText(calendarTitle)}`,
    `DTSTART;TZID=${timezone}:${cleanDate}T${cleanTime}`,
    `DTEND;TZID=${timezone}:${cleanDate}T${endTime}`,
    `LOCATION:${escapeText(`${venueName}, ${venueAddress}`)}`,
    `DESCRIPTION:${escapeText(calendarDescription)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Chapter IV — The Wedding:
 * Antique parchment folio with engraved architectural borders, crystal-clear
 * ceremony & reception details, Google Maps link, Calendar (.ics) export, and countdown.
 */
export const WeddingDetails: React.FC = () => {
  const { event, couple, story } = weddingConfig;

  const handleDownloadCalendar = () => {
    const ics = buildIcsContent();
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'the-eternal-vow-wedding.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="chapter-four" className="chapter-four" aria-labelledby="chapter-four-title">
      <div className="chapter-four__stone-backdrop" aria-hidden="true" />

      <div className="chapter-four__container">
        <article className="parchment-folio wedding-folio">
          <header className="wedding-folio__header">
            <p className="wedding-folio__eyebrow">{story.chapterFour.eyebrow}</p>
            <h2 id="chapter-four-title" className="wedding-folio__title">
              {story.chapterFour.title}
            </h2>
            <div className="vow-rule vow-rule--dark" aria-hidden="true">
              <span className="wedding-folio__seal-dot" />
            </div>
            <p className="wedding-folio__names">
              {couple.groomFirstName} &amp; {couple.brideFirstName}
            </p>
          </header>

          <dl className="wedding-folio__details">
            <div className="wedding-folio__row">
              <dt>Date</dt>
              <dd>{event.displayDate}</dd>
            </div>
            <div className="wedding-folio__row">
              <dt>Ceremony</dt>
              <dd>{event.ceremonyTimeDisplay}</dd>
            </div>
            <div className="wedding-folio__row">
              <dt>Venue</dt>
              <dd>
                <strong className="wedding-folio__venue">{event.venueName}</strong>
                <span className="wedding-folio__address">{event.venueAddress}</span>
              </dd>
            </div>
            <div className="wedding-folio__row">
              <dt>Reception</dt>
              <dd>{event.receptionDetails}</dd>
            </div>
            <div className="wedding-folio__row">
              <dt>Attire</dt>
              <dd>{event.dressCode}</dd>
            </div>
          </dl>

          <div className="wedding-folio__actions">
            <a
              href={event.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="vow-button vow-button--parchment"
            >
              <MapPin size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>Open in Google Maps</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadCalendar}
              className="vow-button vow-button--ghost-dark"
            >
              <CalendarPlus size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>Add to Calendar</span>
            </button>
          </div>

          <WeddingCountdown />

          <p className="wedding-folio__signature font-script" aria-hidden="true">
            {couple.signatureLine}
          </p>
        </article>
      </div>
    </section>
  );
};
