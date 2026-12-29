import { useCallback, useEffect, useRef, useState } from 'react';
import { portalJourneyState } from '../scene/PortalJourney3D';
import { useSiteContent } from '../data/siteContent';
import { LogoME } from './icons';
import '../styles/clients.css';

const RENDER_SLOTS = [-3, -2, -1, 0, 1, 2, 3] as const;

export function ClientsSection() {
  const { clients } = useSiteContent();
  const list = clients.items;
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const hAccumRef = useRef(0);
  const hCooldownRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const selectIndex = useCallback(
    (next: number) => {
      if (list.length === 0) return;
      const wrapped = ((next % list.length) + list.length) % list.length;
      setActiveIdx(wrapped);
    },
    [list.length]
  );

  const step = useCallback(
    (delta: number) => {
      if (list.length === 0) return;
      setActiveIdx((cur) => ((cur + delta) % list.length + list.length) % list.length);
    },
    [list.length]
  );

  // Horizontal scroll (trackpad left/right or Shift+Wheel) + horizontal touch swipe + Left/Right arrows
  // rotate the 3D brand cards; vertical scroll passes straight through to advance to the next station!
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const horizDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1
          ? e.deltaX
          : e.shiftKey && Math.abs(e.deltaY) > 0
            ? e.deltaY
            : 0;
      if (horizDelta === 0) return;

      // Consume horizontal scroll so only the brand carousel moves
      e.preventDefault();
      e.stopPropagation();

      const now = performance.now();
      if (now < hCooldownRef.current) return;
      hAccumRef.current += horizDelta;
      if (Math.abs(hAccumRef.current) >= 42) {
        step(hAccumRef.current > 0 ? 1 : -1);
        hAccumRef.current = 0;
        hCooldownRef.current = now + 260;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      const t = e.changedTouches[0];
      if (!start || !t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        step(dx < 0 ? 1 : -1);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (!portalJourneyState.live.clients) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, [step]);

  // Show 7 clean pagination dots mapped cleanly across the brand deck
  const dotCount = 7;
  const activeDot = Math.round((activeIdx / Math.max(1, list.length - 1)) * (dotCount - 1));

  return (
    <section
      ref={sectionRef}
      id="clients"
      className="exp-station clients-sec clients-ed"
      aria-label="Clients and Partners"
    >
      {/* Subtle Architectural Curved Backdrop & Glossy Floor Plane */}
      <div className="clients-ed__bg" aria-hidden="true">
        <svg className="clients-ed__arc" viewBox="0 0 1600 900" fill="none" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="cl-orb" cx="76%" cy="34%" r="48%">
              <stop offset="0%" stopColor="#1b2b3e" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#0b121c" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#04070c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cl-rim-warm" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff8a24" stopOpacity="0" />
              <stop offset="55%" stopColor="#ff8a24" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffb866" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="cl-rim-cool" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8ab8d8" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#487094" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#04070c" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="1180" cy="340" r="460" fill="url(#cl-orb)" stroke="url(#cl-rim-cool)" strokeWidth="1.2" />
          <path d="M -80 540 C 320 260, 1180 280, 1680 490" stroke="url(#cl-rim-warm)" strokeWidth="1.4" />
          <path d="M 960 900 C 1220 710, 1440 540, 1680 390" stroke="url(#cl-rim-warm)" strokeWidth="1.2" />
        </svg>
        <div className="clients-ed__floor" />
        <div className="clients-ed__floor-line" />
      </div>

      <div className="clients-ed__shell">
        {/* ROW 1: Editorial Top Navbar */}
        <header className="clients-ed__navbar">
          <div className="clients-ed__nav-left">
            <a className="clients-ed__logo" href="#top" aria-label="Mahmoud Essa — home">
              <LogoME />
            </a>
            <nav className="clients-ed__nav" aria-label="Primary">
              <a href="#top">Home</a>
              <a href="#projects">Projects</a>
              <a href="#about">About</a>
              <a href="#experience">Experience</a>
              <a href="#contact">Contact</a>
            </nav>
          </div>

          <a className="clients-ed__work-btn" href="#projects">
            <i className="clients-ed__diamond" aria-hidden="true" />
            <span>Explore My Work</span>
            <svg viewBox="0 0 16 12" fill="none" aria-hidden="true">
              <path d="M1 6h13.5M9.5 1.5 14.5 6l-5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </header>

        {/* ROW 2: Title & Subtitle  |  Smoked-Glass Stats Capsule */}
        <div className="clients-ed__hero">
          <div className="clients-ed__head">
            <div className="clients-ed__eyebrow">
              <span>{clients.eyebrow}</span>
              <i className="clients-ed__eyebrow-rule" aria-hidden="true" />
            </div>
            <h2 className="clients-ed__title">
              {clients.titleLead} <span>{clients.titleAccent}</span>
            </h2>
            <p className="clients-ed__sub">
              {clients.subtitleLine1}
              <br />
              {clients.subtitleLine2}
            </p>
          </div>

          <div className="clients-ed__stats" aria-label="Client partnership metrics">
            <div className="clients-ed__stat">
              <svg viewBox="0 0 28 24" fill="none" aria-hidden="true">
                <path
                  d="M2.5 11.5 7.2 6.8a2.5 2.5 0 0 1 3.5 0l1.3 1.3a2.2 2.2 0 0 0 3.1 0l1.7-1.7a2.5 2.5 0 0 1 3.5 0l4.2 4.2M7 14.5l4.8 4.4a2.2 2.2 0 0 0 3 0l6.2-5.9M9.5 17l-2.3 2.1M19.5 14.5l2.2 2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <strong>{clients.brandsCount}</strong>
                <span>Brands</span>
              </div>
            </div>
            <span className="clients-ed__stat-sep" aria-hidden="true" />
            <div className="clients-ed__stat">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M14.5 9.5 9.5 14.5M19.8 4.2c-4.2.2-7.8 2-10.3 5.2L6 9.8 3.8 12l3.4 1.6L9 15.4l1.6 3.4 2.2-2.2.4-3.5c3.2-2.5 5-6.1 5.2-10.3Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="15" cy="9" r="1.2" fill="currentColor" />
              </svg>
              <div>
                <strong>{clients.activationsCount}</strong>
                <span>Activations</span>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3: 5-Card 3D Perspective Brushed-Metal & Smoked-Glass Brand Stage */}
        <div className="clients-ed__stage-wrap">
          <button
            type="button"
            className="clients-ed__edge-arrow clients-ed__edge-arrow--prev"
            onClick={() => step(-1)}
            aria-label="Previous brand"
          >
            <svg viewBox="0 0 12 20" fill="none" aria-hidden="true">
              <path d="M10 2 2 10l8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="clients-ed__stage">
            {list.length > 0 && RENDER_SLOTS.map((offset) => {
              const idx = ((activeIdx + offset) % list.length + list.length) % list.length;
              const brand = list[idx];
              const isCenter = offset === 0;
              const slotClass =
                offset === 0
                  ? 'slot-0'
                  : offset === -1
                    ? 'slot-m1'
                    : offset === 1
                      ? 'slot-p1'
                      : offset === -2
                        ? 'slot-m2'
                        : offset === 2
                          ? 'slot-p2'
                          : offset === -3
                            ? 'slot-m3'
                            : 'slot-p3';

              return (
                <div
                  key={brand.id}
                  className={`clients-ed__slot ${slotClass}`}
                >
                  <button
                    type="button"
                    className={`clients-ed__card ${isCenter ? 'is-center' : ''}`}
                    onClick={() => (isCenter ? step(1) : selectIndex(idx))}
                    aria-label={`${brand.name} — ${brand.sector}`}
                  >
                    <span className="clients-ed__card-rim" aria-hidden="true" />
                    <span className="clients-ed__card-sheen" aria-hidden="true" />

                    <div className={`clients-ed__logo-box clients-ed__logo-box--${brand.surface}`}>
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="clients-ed__brand-img"
                        loading="lazy"
                        draggable={false}
                      />
                    </div>

                    <div className="clients-ed__card-foot">
                      <span className="clients-ed__card-name">
                        <i className="clients-ed__diamond" aria-hidden="true" />
                        <span>{brand.name}</span>
                      </span>
                      <span className="clients-ed__card-go" aria-hidden="true">
                        <svg viewBox="0 0 14 12" fill="none">
                          <path d="M1.5 6h10.5M8 2l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </div>
                  </button>

                  {/* Soft Realistic Floor Reflection directly aligned beneath each card */}
                  <div className={`clients-ed__refl ${isCenter ? 'is-center' : ''}`} aria-hidden="true">
                    <img src={brand.logo} alt="" loading="lazy" />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="clients-ed__edge-arrow clients-ed__edge-arrow--next"
            onClick={() => step(1)}
            aria-label="Next brand"
          >
            <svg viewBox="0 0 12 20" fill="none" aria-hidden="true">
              <path d="M2 2l8 8-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* ROW 4: Editorial Footer (Trust Note | Carousel Controls & Dots | Contact CTA) */}
        <footer className="clients-ed__footer">
          <div className="clients-ed__trust">
            <span className="clients-ed__shield" aria-hidden="true">
              <svg viewBox="0 0 22 24" fill="none">
                <path d="M11 2 3 5.5v6c0 5.1 3.4 9.6 8 10.9 4.6-1.3 8-5.8 8-10.9v-6L11 2Z" stroke="#ff8a24" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M7.5 11.8 10 14.3l4.8-5" stroke="#ff8a24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <p>
              {clients.trustLine1}
              <br />
              {clients.trustLine2}
            </p>
          </div>

          <div className="clients-ed__pager">
            <button type="button" className="clients-ed__pager-btn" onClick={() => step(-1)} aria-label="Previous client">
              <svg viewBox="0 0 10 14" fill="none" aria-hidden="true">
                <path d="M7.5 2 2.5 7l5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="clients-ed__dots" role="tablist" aria-label="Client slides">
              {Array.from({ length: dotCount }).map((_, dIdx) => {
                const targetIdx = Math.round((dIdx / (dotCount - 1)) * Math.max(0, list.length - 1));
                return (
                  <button
                    key={dIdx}
                    type="button"
                    role="tab"
                    aria-selected={activeDot === dIdx}
                    aria-label={`View client group ${dIdx + 1}`}
                    className={`clients-ed__dot ${activeDot === dIdx ? 'is-active' : ''}`}
                    onClick={() => selectIndex(targetIdx)}
                  />
                );
              })}
            </div>

            <button type="button" className="clients-ed__pager-btn" onClick={() => step(1)} aria-label="Next client">
              <svg viewBox="0 0 10 14" fill="none" aria-hidden="true">
                <path d="M2.5 2 7.5 7l-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <a className="clients-ed__cta" href="#contact">
            <span>{clients.footerCta}</span>
            <svg viewBox="0 0 16 12" fill="none" aria-hidden="true">
              <path d="M1 6h13.5M9.5 1.5 14.5 6l-5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </footer>
      </div>
    </section>
  );
}
