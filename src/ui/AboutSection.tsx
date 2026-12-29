import { useEffect, useMemo, useRef, useState } from 'react';
import { IconDownload, LogoME } from './icons';
import { portalJourneyState } from '../scene/PortalJourney3D';
import { useSiteContent } from '../data/siteContent';
import '../styles/about.css';

// Words that receive the solid cyan accent once illuminated
const CYAN_WORDS = new Set(['Unity,', 'C#,', 'VR/AR,', '68+']);

export function AboutSection() {
  const { about } = useSiteContent();
  const [progress, setProgress] = useState(0);
  const lastPRef = useRef(-1);
  const shellRef = useRef<HTMLDivElement>(null);

  const bioWords = useMemo(() => about.bio.trim().split(/\s+/), [about.bio]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = portalJourneyState.aboutProgress;
      if (Math.abs(p - lastPRef.current) > 0.002) {
        lastPRef.current = p;
        setProgress(p);
      }
      // On mobile, smoothly glide the About Me container from top (Bio) to bottom (last milestone + Footer) in sync with scroll
      const shell = shellRef.current;
      if (shell && window.innerWidth <= 768) {
        const maxS = Math.max(0, shell.scrollHeight - shell.clientHeight);
        const sp = Math.max(0, Math.min(1, (p - 0.06) / 0.72));
        shell.scrollTop = sp * maxS;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const milestones = about.milestones;
  const count = Math.max(1, milestones.length);
  const checkpoints = milestones.map((_, i) => (count === 1 ? 0.05 : 0.05 + (i / (count - 1)) * 0.84));

  // Determine the currently active milestone index (0..count-1 as scroll advances)
  let activeIdx = 0;
  for (let i = 0; i < checkpoints.length; i++) {
    if (progress >= checkpoints[i]) activeIdx = i;
  }

  // Rail illumination fill mapped smoothly across [0.04..0.94]
  const railFill = Math.max(0.06, Math.min(1, (progress + 0.04) / 0.96));
  // Word-by-word illumination count synchronized with scroll progress (starts with first 3 words lit)
  const litWords = Math.round(3 + Math.min(1, progress * 1.12) * Math.max(0, bioWords.length - 3));

  return (
    <section
      id="about"
      className="exp-station about-sec about-ed"
      aria-label="About Mahmoud Essa and Career Timeline"
    >
      {/* Subtle Architectural Curved Backdrop (Zero AI particles, zero excessive neon) */}
      <div className="about-ed__bg" aria-hidden="true">
        <svg className="about-ed__arcs" viewBox="0 0 1600 900" fill="none" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ab-arc-c" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1ce6ff" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#1ce6ff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#03060b" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ab-arc-r" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1ce6ff" stopOpacity="0.24" />
              <stop offset="55%" stopColor="#52a8d8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#ff8a24" stopOpacity="0.82" />
            </linearGradient>
          </defs>
          <path d="M -80 180 C 80 340, 80 560, -80 720" stroke="url(#ab-arc-c)" strokeWidth="2.2" />
          <path d="M -40 830 C 120 780, 260 800, 390 920" stroke="url(#ab-arc-c)" strokeWidth="1.8" />
          <path d="M 1020 -40 C 1180 150, 1420 200, 1660 80" stroke="url(#ab-arc-r)" strokeWidth="2" />
        </svg>
      </div>

      <div ref={shellRef} className="about-ed__shell">
        {/* ROW 1: Editorial Navbar + Download CV Pill */}
        <header className="about-ed__navbar">
          <div className="about-ed__nav-left">
            <a className="about-ed__logo" href="#top" aria-label="Mahmoud Essa — home">
              <LogoME />
            </a>
            <span className="about-ed__divider" aria-hidden="true" />
            <nav className="about-ed__nav" aria-label="Primary">
              <a href="#top" className="about-ed__nav-link">Home</a>
              <a href="#skills" className="about-ed__nav-link">Skills</a>
              <a href="#projects" className="about-ed__nav-link">Projects</a>
              <span className="about-ed__nav-link about-ed__nav-link--active">About</span>
              <a href="#experience" className="about-ed__nav-link">Experience</a>
              <a href="#contact" className="about-ed__nav-link">Contact</a>
            </nav>
          </div>

          <a className="about-ed__cv-btn" href={about.cvUrl} download>
            <i className="about-ed__cv-dot" aria-hidden="true" />
            <span>Download CV</span>
            <IconDownload />
          </a>
        </header>

        {/* ROW 2: 2-Column Editorial Bio (Left) + Illuminated Vertical Career Rail (Right) */}
        <div className="about-ed__main">
          {/* LEFT COLUMN */}
          <div className="about-ed__left">
            <div className="about-ed__head">
              <span className="about-ed__ghost" aria-hidden="true">ABOUT</span>
              <div className="about-ed__eyebrow">
                <span>{about.eyebrow}</span>
                <span className="about-ed__eyebrow-line" aria-hidden="true" />
              </div>
              <h2 className="about-ed__title">
                {about.titleLead} <span>{about.titleAccent}</span>
              </h2>
            </div>

            {/* Word-by-word scroll illumination */}
            <p className="about-ed__bio">
              {bioWords.map((word, wi) => {
                const isLit = wi < litWords;
                const isCyan = CYAN_WORDS.has(word);
                return (
                  <span
                    key={`${wi}-${word}`}
                    className={`about-ed__word ${isLit ? 'is-lit' : ''} ${isCyan && isLit ? 'about-ed__cyan' : ''}`}
                  >
                    {word}{' '}
                  </span>
                );
              })}
            </p>

            {/* 3-Column Academic & Engineering Achievements Capsule */}
            <div className="about-ed__stats">
              <div className="about-ed__stat">
                <svg className="about-ed__stat-ic about-ed__stat-ic--c" viewBox="0 0 24 22" fill="none" aria-hidden="true">
                  <path d="M12 3 2 8l10 5 10-5-10-5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M6 10.5V16c0 1.8 2.7 3.2 6 3.2s6-1.4 6-3.2v-5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <strong>{about.stat1Title}</strong>
                <span>{about.stat1Sub}</span>
              </div>

              <span className="about-ed__stat-sep" aria-hidden="true" />

              <div className="about-ed__stat">
                <svg className="about-ed__stat-ic about-ed__stat-ic--c" viewBox="0 0 22 20" fill="none" aria-hidden="true">
                  <rect x="2.5" y="6" width="17" height="11.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M7.5 6V4.2A1.7 1.7 0 0 1 9.2 2.5h3.6a1.7 1.7 0 0 1 1.7 1.7V6" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <strong>{about.stat2Title}</strong>
                <span>{about.stat2Sub}</span>
              </div>

              <span className="about-ed__stat-sep" aria-hidden="true" />

              <div className="about-ed__stat">
                <svg className="about-ed__stat-ic about-ed__stat-ic--a" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                  <path d="M11 2.5 13.6 7.8l5.9.9-4.3 4.2 1 5.9L11 16l-5.2 2.8 1-5.9-4.3-4.2 5.9-.9L11 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
                <strong>{about.stat3Title}</strong>
                <span>{about.stat3Sub}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="about-ed__actions">
              <a className="about-ed__explore-btn" href="#projects">
                <span>Explore My Work</span>
                <svg viewBox="0 0 16 12" fill="none" aria-hidden="true">
                  <path d="M1 6h13.5M9.5 1.5 14.5 6l-5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a className="about-ed__contact-link" href="#contact">
                Contact Me
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: Vertical Illuminated Railway Timeline + 5 Career Cards */}
          <div className="about-ed__right">
            <div className="about-ed__journey-label">
              <span className="about-ed__j-line" aria-hidden="true" />
              <span>{about.journeyLabel}</span>
              <span className="about-ed__j-line about-ed__j-line--r" aria-hidden="true" />
            </div>

            <div className="about-ed__timeline">
              {/* Architectural Vertical Rail (Dimmed Base Track + Scroll-Lit Energy Rail) */}
              <div className="about-ed__rail" aria-hidden="true">
                <span className="about-ed__rail-base" />
                <span
                  className="about-ed__rail-lit"
                  style={{ transform: `scaleY(${railFill.toFixed(4)})` }}
                />
              </div>

              <div className="about-ed__cards">
                {milestones.map((m, idx) => {
                  const reached = progress >= checkpoints[idx] || idx === 0;
                  const isActive = idx === activeIdx;
                  const stateClass = isActive
                    ? 'is-active'
                    : reached
                      ? 'is-visited'
                      : 'is-dim';

                  return (
                    <div
                      key={m.id}
                      className={`about-ed__row about-ed__row--${m.accent} ${stateClass}`}
                    >
                      {/* Glowing Checkpoint Node on the Vertical Rail */}
                      <span className="about-ed__node" aria-hidden="true">
                        <i className="about-ed__node-core" />
                      </span>

                      {/* Smoked-Glass Career Milestone Card */}
                      <article className="about-ed__card">
                        <div className="about-ed__card-logo">
                          <img src={m.logo} alt={m.org} loading="lazy" draggable={false} />
                        </div>

                        <div className="about-ed__card-body">
                          <div className="about-ed__card-top">
                            <h3 className="about-ed__card-role">{m.role}</h3>
                            <span className="about-ed__card-date">
                              <span>{m.date}</span>
                              <i className="about-ed__card-dot" aria-hidden="true" />
                            </span>
                          </div>
                          <div
                            className="about-ed__card-org"
                            style={m.orgTint && reached ? { color: m.orgTint } : undefined}
                          >
                            {m.org}
                          </div>
                          <p className="about-ed__card-desc">{m.desc}</p>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3: Editorial Footer */}
        <footer className="about-ed__footer">
          <div className="about-ed__connect">
            <span className="about-ed__connect-label">Let&apos;s Connect</span>
            <div className="about-ed__socials">
              <a href="https://www.linkedin.com/in/mahmoud-essa" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                in
              </a>
              <a href="https://github.com/Essauwk" target="_blank" rel="noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                  <path d="M9 1.5a7.5 7.5 0 0 0-2.37 14.62c.38.07.52-.16.52-.36v-1.28c-2.1.46-2.54-1.01-2.54-1.01-.34-.88-.84-1.11-.84-1.11-.69-.47.05-.46.05-.46.76.05 1.16.78 1.16.78.68 1.16 1.77.82 2.2.63.07-.49.26-.82.48-1.01-1.68-.19-3.44-.84-3.44-3.73 0-.82.3-1.5.78-2.03-.08-.19-.34-.96.07-2 0 0 .64-.2 2.08.78a7.2 7.2 0 0 1 3.78 0c1.44-.98 2.08-.78 2.08-.78.41 1.04.15 1.81.07 2 .49.53.78 1.21.78 2.03 0 2.9-1.77 3.54-3.45 3.73.27.24.51.7.51 1.42v2.1c0 .2.14.44.52.36A7.5 7.5 0 0 0 9 1.5Z" />
                </svg>
              </a>
              <a href="https://www.behance.net/essama10" target="_blank" rel="noreferrer" aria-label="Behance">
                Bē
              </a>
              <a href="#contact" aria-label="Email">
                <svg viewBox="0 0 18 14" fill="none" aria-hidden="true">
                  <rect x="1.5" y="1.5" width="15" height="11" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M2 2.5 9 8l7-5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>

          <div className="about-ed__scroll-cue" aria-hidden="true">
            <span className="about-ed__hashes" />
            <span className="about-ed__mouse">
              <i />
            </span>
            <span>Scroll to explore</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
