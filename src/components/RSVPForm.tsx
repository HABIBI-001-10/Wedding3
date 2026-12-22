import React, { useEffect, useId, useRef, useState } from 'react';
import { weddingConfig } from '../config/weddingConfig';
import { ParallaxLandscape } from './ParallaxLandscape';
import './RSVPForm.css';

interface StoredRsvpEntry {
  id: string;
  guestName: string;
  attendance: 'attending' | 'declining';
  guestCount: number;
  message: string;
  savedAtISO: string;
}

function readStoredEntries(): StoredRsvpEntry[] {
  try {
    const raw = localStorage.getItem(weddingConfig.rsvp.localStorageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Chapter VI — Be Our Guest (Frontend Demonstration RSVP Ledger):
 * Sunlit medieval rose cloister with accessible Pearl Ivory form.
 * Implements post-interaction validation, accessible announcements, and localStorage ledger.
 */
export const RSVPForm: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);
  const formHeadingId = useId();
  const nameErrorId = useId();
  const guestCountHintId = useId();

  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<'attending' | 'declining'>('attending');
  const [guestCount, setGuestCount] = useState('2');
  const [message, setMessage] = useState('');

  const [nameTouched, setNameTouched] = useState(false);
  const [nameError, setNameError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [entries, setEntries] = useState<StoredRsvpEntry[]>(() => readStoredEntries());
  const [justSubmitted, setJustSubmitted] = useState<StoredRsvpEntry | null>(null);

  useEffect(() => {
    if (attendance === 'declining') {
      setGuestCount('1');
    }
  }, [attendance]);

  const validateName = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Error: Please enter your full name for the guest ledger.';
    }
    if (trimmed.length < 2) {
      return 'Error: Please enter at least two characters for your name.';
    }
    return '';
  };

  const handleNameBlur = () => {
    setNameTouched(true);
    const err = validateName(guestName);
    setNameError(err);
    if (err && announcerRef.current) {
      announcerRef.current.textContent = err;
    }
  };

  const handleNameInput = (value: string) => {
    setGuestName(value);
    if (nameTouched && nameError) {
      const err = validateName(value);
      setNameError(err);
      if (!err && announcerRef.current) {
        announcerRef.current.textContent = '';
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNameTouched(true);

    const err = validateName(guestName);
    setNameError(err);

    if (err) {
      if (announcerRef.current) {
        announcerRef.current.textContent = err;
      }
      nameRef.current?.focus();
      return;
    }

    const entry: StoredRsvpEntry = {
      id: `${Date.now()}`,
      guestName: guestName.trim(),
      attendance,
      guestCount: attendance === 'attending' ? Number(guestCount) : 0,
      message: message.trim(),
      savedAtISO: new Date().toISOString(),
    };

    setStorageError('');
    setJustSubmitted(null);
    const nextEntries = [entry, ...entries];
    try {
      localStorage.setItem(weddingConfig.rsvp.localStorageKey, JSON.stringify(nextEntries));
    } catch {
      if (announcerRef.current)
        announcerRef.current.textContent = 'Unable to save your RSVP in this browser.';
      setStorageError(
        'This browser could not save the response. Please enable local storage and try again.'
      );
      return;
    }

    setEntries(nextEntries);
    setJustSubmitted(entry);
    setGuestName('');
    setMessage('');
    setNameTouched(false);
    setNameError('');

    if (announcerRef.current) {
      announcerRef.current.textContent =
        'Your demonstration RSVP entry has been recorded locally in this browser.';
    }
  };

  const handleClearDemoLedger = () => {
    try {
      localStorage.removeItem(weddingConfig.rsvp.localStorageKey);
    } catch {
      setStorageError('This browser could not clear the saved responses.');
      return;
    }
    setStorageError('');
    setEntries([]);
    setJustSubmitted(null);
    if (announcerRef.current) {
      announcerRef.current.textContent = 'Local demonstration entries cleared.';
    }
  };

  return (
    <section id="chapter-six" className="chapter-six" aria-labelledby={formHeadingId}>
      <ParallaxLandscape
        srcBase="chapter6-hall"
        alt="Sun-drenched medieval cream limestone cloister with oak banquet table, ivory linen, and crimson roses opening onto a bright sunlit garden"
        tint="cloister"
        className="chapter-six__landscape"
      >
        <div className="chapter-six__inner">
          <div className="parchment-folio rsvp-folio">
            <header className="rsvp-folio__header">
              <p className="wedding-folio__eyebrow">{weddingConfig.story.chapterSix.eyebrow}</p>
              <h2 id={formHeadingId} className="wedding-folio__title">
                {weddingConfig.story.chapterSix.title}
              </h2>
              <p className="rsvp-folio__subtitle">{weddingConfig.story.chapterSix.subtitle}</p>
            </header>

            <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

            <form
              ref={formRef}
              className="rsvp-form"
              onSubmit={handleSubmit}
              aria-labelledby={formHeadingId}
              noValidate
            >
              <div className="rsvp-field">
                <label htmlFor="rsvp-guest-name" className="rsvp-label">
                  Guest Name <span aria-hidden="true">*</span>
                </label>
                <span id="rsvp-name-hint" className="rsvp-hint">
                  Enter your full name or household title as you wish it inscribed.
                </span>
                <input
                  ref={nameRef}
                  id="rsvp-guest-name"
                  name="guestName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  enterKeyHint="next"
                  value={guestName}
                  onChange={(e) => handleNameInput(e.target.value)}
                  onBlur={handleNameBlur}
                  aria-invalid={nameError ? 'true' : 'false'}
                  aria-describedby={nameError ? `rsvp-name-hint ${nameErrorId}` : 'rsvp-name-hint'}
                  className={`rsvp-input ${nameError ? 'is-invalid' : ''}`}
                />
                {nameError && (
                  <p id={nameErrorId} className="rsvp-error">
                    {nameError}
                  </p>
                )}
              </div>

              <fieldset className="rsvp-fieldset">
                <legend className="rsvp-legend">
                  Attendance Confirmation <span aria-hidden="true">*</span>
                </legend>
                <div className="rsvp-radio-group">
                  <div className="rsvp-radio-option">
                    <input
                      id="rsvp-attend-yes"
                      name="attendance"
                      type="radio"
                      value="attending"
                      checked={attendance === 'attending'}
                      onChange={() => setAttendance('attending')}
                      className="rsvp-radio-input"
                    />
                    <label htmlFor="rsvp-attend-yes" className="rsvp-radio-label">
                      Joyfully Accepts
                    </label>
                  </div>

                  <div className="rsvp-radio-option">
                    <input
                      id="rsvp-attend-no"
                      name="attendance"
                      type="radio"
                      value="declining"
                      checked={attendance === 'declining'}
                      onChange={() => setAttendance('declining')}
                      className="rsvp-radio-input"
                    />
                    <label htmlFor="rsvp-attend-no" className="rsvp-radio-label">
                      Regretfully Declines
                    </label>
                  </div>
                </div>
              </fieldset>

              <div className="rsvp-field">
                <label htmlFor="rsvp-guest-count" className="rsvp-label">
                  Number of Guests
                </label>
                <span id={guestCountHintId} className="rsvp-hint">
                  {attendance === 'attending'
                    ? `Select total companions in your party (1–${weddingConfig.rsvp.maxGuests}).`
                    : 'Not attending — party count set to zero.'}
                </span>
                <select
                  id="rsvp-guest-count"
                  name="guestCount"
                  value={attendance === 'attending' ? guestCount : '0'}
                  disabled={attendance === 'declining'}
                  onChange={(e) => setGuestCount(e.target.value)}
                  aria-describedby={guestCountHintId}
                  className="rsvp-select"
                >
                  {attendance === 'declining' ? (
                    <option value="0">0 Guests</option>
                  ) : (
                    Array.from({ length: weddingConfig.rsvp.maxGuests }, (_, i) => i + 1).map(
                      (count) => (
                        <option key={count} value={String(count)}>
                          {count} {count === 1 ? 'Guest' : 'Guests'}
                        </option>
                      )
                    )
                  )}
                </select>
              </div>

              <div className="rsvp-field">
                <label htmlFor="rsvp-message" className="rsvp-label">
                  Blessing or Personal Note (Optional)
                </label>
                <textarea
                  id="rsvp-message"
                  name="message"
                  rows={4}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="rsvp-textarea"
                />
              </div>

              <p className="rsvp-demo-notice">{weddingConfig.rsvp.demoNotice}</p>

              {storageError && (
                <p className="rsvp-error" role="alert">
                  {storageError}
                </p>
              )}
              <div className="rsvp-actions">
                <button type="submit" className="vow-button vow-button--parchment">
                  Submit RSVP
                </button>
              </div>
            </form>

            {justSubmitted && (
              <div className="rsvp-confirmation" role="status">
                <h3 className="rsvp-confirmation__title">{weddingConfig.rsvp.confirmationHeading}</h3>
                <p className="rsvp-confirmation__body">
                  {weddingConfig.rsvp.confirmationNote} Recorded for{' '}
                  <strong>{justSubmitted.guestName}</strong> (
                  {justSubmitted.attendance === 'attending'
                    ? `Attending · ${justSubmitted.guestCount} ${
                        justSubmitted.guestCount === 1 ? 'guest' : 'guests'
                      }`
                    : 'Regretfully Declining'}
                  ).
                </p>
              </div>
            )}

            {entries.length > 0 && (
              <div className="rsvp-ledger">
                <div className="rsvp-ledger__head">
                  <h3 className="rsvp-ledger__title">Local Browser Ledger ({entries.length})</h3>
                  <button type="button" onClick={handleClearDemoLedger} className="rsvp-ledger__clear">
                    Clear Demo Entries
                  </button>
                </div>
                <ul className="rsvp-ledger__list">
                  {entries.slice(0, 4).map((item) => (
                    <li key={item.id} className="rsvp-ledger__item">
                      <span>
                        <strong>{item.guestName}</strong> —{' '}
                        {item.attendance === 'attending'
                          ? `Attending (${item.guestCount})`
                          : 'Declining'}
                      </span>
                      {item.message && <em className="rsvp-ledger__note">“{item.message}”</em>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </ParallaxLandscape>
    </section>
  );
};
