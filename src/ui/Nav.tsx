import { useState } from 'react';
import { LogoME } from './icons';

const links = ['Home', 'Projects', 'About', 'Experience', 'Contact'];
const lefts = [246, 352, 467, 570, 706];

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header>
      <a className="logo" href="#top" aria-label="Mahmoud Essa — home" data-enter="nav"><LogoME /></a>
      <nav className="nav" aria-label="Primary">
        {links.map((l, i) => (
          <a key={l} href={i === 0 ? '#top' : `#${l.toLowerCase()}`} data-enter="nav" style={{ left: `calc(${lefts[i]} * var(--ux))` }}
            aria-current={i === 0 ? 'page' : undefined}>{l}</a>
        ))}
      </nav>

      {/* Mobile-only Hamburger Toggle (strictly hidden on desktop) */}
      <button
        type="button"
        className={`mob-menu-btn ${open ? 'is-open' : ''}`}
        aria-label="Toggle navigation menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>

      {open && (
        <nav className="mob-menu-drawer" aria-label="Mobile navigation">
          {links.map((l, i) => (
            <a
              key={l}
              href={i === 0 ? '#top' : `#${l.toLowerCase()}`}
              onClick={() => setOpen(false)}
            >
              {l}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
