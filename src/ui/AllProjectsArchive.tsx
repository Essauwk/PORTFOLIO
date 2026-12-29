import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects';
import { useSiteContent } from '../data/siteContent';
import { IconArrow, IconChevronLeft, IconUnity } from './icons';
import '../styles/all-projects.css';

interface AllProjectsArchiveProps {
  initialCategory?: ProjectCategory;
  onClose: () => void;
  onContinueJourney: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function AllProjectsArchive({
  initialCategory = 'All',
  onClose,
  onContinueJourney,
  onSelectProject,
}: AllProjectsArchiveProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const overFillRef = useRef<HTMLSpanElement>(null);
  const closingRef = useRef(false);
  const overscrollRef = useRef(0);
  const decayTimerRef = useRef<number | null>(null);

  const { projects: allProjects } = useSiteContent();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>(initialCategory);
  const [query, setQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: allProjects.length };
    for (const cat of PROJECT_CATEGORIES) {
      if (cat === 'All') continue;
      map[cat] = allProjects.filter((p) => p.categories.includes(cat)).length;
    }
    return map;
  }, [allProjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProjects.filter((p) => {
      const catOk = activeCategory === 'All' || p.categories.includes(activeCategory);
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.engine.toLowerCase().includes(q) ||
        p.clientOrEvent.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query, allProjects]);

  // Zero-Fade Opening Animation: Rising Architectural Curtain + Laser Horizon Sweep + Staggered Card Reveal
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    const sweep = sweepRef.current;
    if (!sheet || !sweep) return;

    const masks = sheet.querySelectorAll<HTMLElement>('[data-ap-mask]');
    const cards = sheet.querySelectorAll<HTMLElement>('[data-ap-card]');

    gsap.set(sheet, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(sweep, { y: '100vh', scaleX: 0.4, visibility: 'visible' });
    gsap.set(masks, { yPercent: 115 });
    gsap.set(cards, { clipPath: 'inset(0% 0% 100% 0%)', y: 26 });

    const tl = gsap.timeline();
    tl.to(sweep, {
      y: '-6vh',
      scaleX: 1,
      duration: 0.62,
      ease: 'expo.inOut',
      onComplete: () => {
        if (sweep) sweep.style.visibility = 'hidden';
      },
    })
      .to(
        sheet,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.62,
          ease: 'expo.inOut',
          clearProps: 'clipPath',
        },
        0
      )
      .to(
        masks,
        {
          yPercent: 0,
          duration: 0.56,
          stagger: 0.05,
          ease: 'power4.out',
          clearProps: 'transform',
        },
        0.28
      )
      .to(
        cards,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          duration: 0.48,
          stagger: { amount: 0.34, from: 'start' },
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
        },
        0.34
      );

    return () => {
      tl.kill();
    };
  }, []);

  // Zero-Fade Closing Animation: Clean Architectural Curtain Retract
  const retractAndRun = useCallback((afterClose: () => void) => {
    if (closingRef.current) return;
    closingRef.current = true;

    const sheet = sheetRef.current;
    const sweep = sweepRef.current;
    if (!sheet || !sweep) {
      closingRef.current = false;
      afterClose();
      return;
    }

    gsap.set(sweep, { y: '-4vh', scaleX: 1, visibility: 'visible' });
    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        afterClose();
      },
    });
    tl.to(
      sweep,
      {
        y: '102vh',
        duration: 0.46,
        ease: 'expo.inOut',
      },
      0
    ).to(
      sheet,
      {
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 0.46,
        ease: 'expo.inOut',
      },
      0
    );
  }, []);

  const handleClose = useCallback(() => {
    retractAndRun(onClose);
  }, [retractAndRun, onClose]);

  const handleContinueJourney = useCallback(() => {
    if (closingRef.current) return;
    // Start gliding the 3D camera toward VR immediately while the 2D curtain retracts
    window.dispatchEvent(new CustomEvent('portfolio-continue-vr'));
    retractAndRun(onContinueJourney);
  }, [retractAndRun, onContinueJourney]);

  // Seamless overscroll-past-bottom continuation: keep scrolling at the end of the 2D archive
  // to continue straight into the VR 3D journey without returning to the 3D gallery.
  const handleArchiveWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (closingRef.current || document.querySelector('.pd-overlay')) return;
      const el = sheetRef.current;
      if (!el) return;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 6;
      if (atBottom && e.deltaY > 0) {
        overscrollRef.current = Math.min(360, overscrollRef.current + e.deltaY);
        const frac = overscrollRef.current / 360;
        if (overFillRef.current) {
          overFillRef.current.style.transform = `scaleX(${frac.toFixed(3)})`;
        }
        if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);
        if (overscrollRef.current >= 360) {
          overscrollRef.current = 0;
          handleContinueJourney();
          return;
        }
        decayTimerRef.current = window.setTimeout(() => {
          overscrollRef.current = 0;
          if (overFillRef.current) overFillRef.current.style.transform = 'scaleX(0)';
        }, 550);
      } else if (e.deltaY < 0 && overscrollRef.current > 0) {
        overscrollRef.current = 0;
        if (overFillRef.current) overFillRef.current.style.transform = 'scaleX(0)';
      }
    },
    [handleContinueJourney]
  );

  useEffect(() => {
    return () => {
      if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Only close archive on Escape if a ProjectDetail overlay isn't open on top
      if (e.key === 'Escape' && !document.querySelector('.pd-overlay')) {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleClose]);

  // Subtle card reveal when switching category filter
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll<HTMLElement>('[data-ap-card]');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { y: 18, scale: 0.98 },
      { y: 0, scale: 1, duration: 0.36, stagger: { amount: 0.22 }, ease: 'power3.out', clearProps: 'transform' }
    );
  }, [activeCategory]);

  return createPortal(
    <div
      className="proj-journey-overlay ap-overlay"
      data-native-scroll="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ap-title"
    >
      {/* Rising Laser Horizon Sweep Bar */}
      <div ref={sweepRef} className="ap-sweep" aria-hidden="true" />

      {/* Main Scrollable 2D Archive Sheet */}
      <div
        ref={sheetRef}
        className="ap-sheet"
        data-native-scroll="true"
        onWheel={handleArchiveWheel}
      >
        {/* Sticky Command Topbar */}
        <header className="ap-topbar">
          <button type="button" className="ap-back" onClick={handleClose}>
            <IconChevronLeft />
            <span>Back to 3D Gallery</span>
          </button>

          <div className="ap-topbar__center">
            <span className="ap-topbar__badge">COMPLETE ARCHIVE</span>
            <strong className="ap-topbar__count">
              {String(filtered.length).padStart(2, '0')} / {allProjects.length}
            </strong>
          </div>

          <div className="ap-topbar__right">
            <label className="ap-search">
              <input
                type="search"
                aria-label="Search projects"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, Unity, VR..."
              />
            </label>
            <span className="ap-esc">ESC</span>
          </div>
        </header>

        <div className="ap-container">
          {/* Editorial Header */}
          <section className="ap-header">
            <div className="ap-eyebrow">
              <i className="ap-eyebrow__dot" />
              <span>FULL PRODUCTION INDEX · 2023 — 2025</span>
            </div>
            <h1 id="ap-title" className="ap-title">
              <span className="ap-mask-line">
                <span data-ap-mask>
                  All <strong>Projects</strong>
                </span>
              </span>
            </h1>
            <p className="ap-sub">
              Every interactive game, VR/AR experience, RealSense installation, and software
              system engineered for live exhibitions and clients. Click any project to inspect
              its full case study &amp; video showcase.
            </p>

            {/* Category Filter Pills with Live Counts */}
            <nav className="ap-filters" aria-label="Filter archive by category">
              {PROJECT_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`ap-filter ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(cat)}
                  >
                    <span>{cat}</span>
                    <em className="ap-filter__count">{categoryCounts[cat] ?? 0}</em>
                  </button>
                );
              })}
            </nav>
          </section>

          {/* Clean 2D 3-Column Project Grid */}
          <div ref={gridRef} className="ap-grid">
            {filtered.map((proj) => (
              <article
                key={proj.id}
                className="ap-card"
                data-ap-card
                onClick={() => onSelectProject(proj)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(proj);
                  }
                }}
              >
                <div className="ap-card__media">
                  <img src={proj.image} alt={proj.title} loading="lazy" draggable={false} />
                  <div className="ap-card__scrim" aria-hidden="true" />
                  <span className="ap-card__num">{proj.num}</span>
                  <span className="ap-card__engine">
                    <IconUnity className="ap-card__icon" />
                    {proj.engine}
                  </span>
                </div>

                <div className="ap-card__body">
                  <div className="ap-card__head">
                    <h3 className="ap-card__title">{proj.title}</h3>
                    <span className="ap-card__arrow" aria-hidden="true">
                      <IconArrow />
                    </span>
                  </div>
                  <p className="ap-card__sub">{proj.subtitle}</p>
                  <div className="ap-card__cats">
                    {proj.categories
                      .filter((c) => c !== 'All')
                      .slice(0, 3)
                      .map((c) => (
                        <span key={c} className="ap-card__cat">
                          {c}
                        </span>
                      ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="ap-empty">
              <p>No projects match &ldquo;{query}&rdquo; in {activeCategory}.</p>
              <button
                type="button"
                className="ap-back"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* End-of-Archive Seamless Continuation straight into VR Journey */}
          <footer className="ap-continue">
            <div className="ap-continue__left">
              <span className="ap-continue__eyebrow">
                END OF ARCHIVE · KEEP SCROLLING DOWN TO CONTINUE
              </span>
              <h2 className="ap-continue__title">
                Continue Journey to <span>VR Experience</span>
              </h2>
              <div className="ap-continue__track" aria-hidden="true">
                <span ref={overFillRef} className="ap-continue__fill" />
              </div>
            </div>

            <button
              type="button"
              className="ap-continue__btn"
              onClick={handleContinueJourney}
            >
              <span>Continue to VR</span>
              <IconArrow />
            </button>
          </footer>
        </div>
      </div>
    </div>,
    document.body
  );
}
