import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { AudioController } from './AudioController';
import './NavigationRibbon.css';

const links = [
  ['chapter-one', 'Our story'],
  ['chapter-three', 'Invitation'],
  ['chapter-four', 'Details'],
  ['chapter-five', 'Gallery'],
];

function Crest() {
  const { groomMonogram, brideMonogram } = weddingConfig.couple;
  return (
    <svg className="crest" viewBox="0 0 96 76" aria-hidden="true">
      <defs>
        <g id="laurel">
          <path
            d="M55 71C19 63 4 43 18 13M22 55Q12 47 10 37M32 62Q20 58 12 55"
            fill="none"
            stroke="currentColor"
            strokeWidth=".95"
          />
          <path d="M17 17Q16 8 26 4Q25 12 17 17M14 26Q9 24 11 13Q15 19 14 26M14 32Q14 24 22 20Q20 28 14 32M15 41Q8 39 6 27Q13 32 15 41M18 48Q16 39 21 34Q22 42 18 48M21 53Q10 52 5 43Q16 46 21 53M28 58Q22 53 25 46Q30 50 28 58M33 62Q23 63 14 56Q24 55 33 62M40 66Q31 63 31 56Q38 58 40 66M44 67Q35 72 26 66Q34 64 44 67" />
        </g>
      </defs>
      <use href="#laurel" />
      <use href="#laurel" transform="translate(96 0) scale(-1 1)" />
      <text x="47.5" y="47" textAnchor="middle" fontSize="32">
        {groomMonogram}
        <tspan fontSize="19" fontStyle="italic">
          &amp;
        </tspan>
        {brideMonogram}
      </text>
    </svg>
  );
}

export function NavigationRibbon() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <header
      ref={header}
      className={`nav-ribbon ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) setOpen(false);
      }}
    >
      <a className="nav-ribbon__brand" href="#main-story" aria-label="Back to the beginning">
        <Crest />
      </a>
      <button
        ref={toggle}
        className="nav-ribbon__menu"
        type="button"
        aria-expanded={open}
        aria-controls="chapter-links"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav id="chapter-links" aria-label="Invitation chapters">
        {links.map(([id, title]) => (
          <a key={id} href={`#${id}`}>
            {title}
          </a>
        ))}
      </nav>
      <div className="nav-ribbon__actions">
        <AudioController />
        <a className="nav-ribbon__rsvp" href="#chapter-six">
          RSVP
        </a>
      </div>
    </header>
  );
}
