import React, { useEffect, useState } from 'react';
import { weddingConfig } from '../config/weddingConfig';
import './NavigationRibbon.css';

interface NavigationRibbonProps {
  visible: boolean;
}

const NAV_LINKS = [
  { href: '#chapter-one', label: 'Story' },
  { href: '#chapter-three', label: 'Invitation' },
  { href: '#chapter-four', label: 'Details' },
  { href: '#chapter-five', label: 'Memories' },
  { href: '#chapter-six', label: 'RSVP', accent: true },
];

/**
 * Unobtrusive luxury editorial top bar that fades in softly once the visitor
 * scrolls past the hero sky, keeping wedding details & RSVP one click away.
 */
export const NavigationRibbon: React.FC<NavigationRibbonProps> = ({ visible }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 120);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <header className={`nav-ribbon ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-ribbon__inner">
        <a href="#main-story" className="nav-ribbon__brand">
          {weddingConfig.couple.groomMonogram} &amp; {weddingConfig.couple.brideMonogram}
        </a>

        <nav aria-label="Primary sections" className="nav-ribbon__nav">
          <ul className="nav-ribbon__list">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`nav-ribbon__link ${item.accent ? 'is-accent' : ''}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
};
