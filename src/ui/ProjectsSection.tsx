import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects';
import { useSiteContent } from '../data/siteContent';
import { IconArrow, LogoME } from './icons';
import { ProjectDetailJourney } from './ProjectDetailJourney';
import { AllProjectsArchive } from './AllProjectsArchive';
import { ProjectsGallery3D } from '../scene/ProjectsGallery3D';
import { portalJourneyState } from '../scene/PortalJourney3D';

const GALLERY_3D_LIMIT = 8;

function CategoryIcon({ cat }: { cat: ProjectCategory }) {
  switch (cat) {
    case 'All':
      return (
        <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10.5" y="2" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="2" y="10.5" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10.5" y="10.5" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'Games':
      return (
        <svg viewBox="0 0 20 18" fill="none" aria-hidden="true">
          <path d="M5.5 4.5h9a4 4 0 0 1 3.9 4.8l-.6 2.8a2.5 2.5 0 0 1-4.3 1.1L12 11.5H8l-1.5 1.7a2.5 2.5 0 0 1-4.3-1.1l-.6-2.8a4 4 0 0 1 3.9-4.8Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6.5 7v3M5 8.5h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="13.5" cy="7.8" r="0.9" fill="currentColor" />
          <circle cx="15" cy="9.3" r="0.9" fill="currentColor" />
        </svg>
      );
    case 'Interactive':
      return (
        <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M9 2 15.5 5.6v6.8L9 16 2.5 12.4V5.6L9 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M2.5 5.6 9 9.2l6.5-3.6M9 9.2V16" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'VR / AR':
      return (
        <svg viewBox="0 0 20 18" fill="none" aria-hidden="true">
          <rect x="2" y="4.5" width="16" height="9" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="7" cy="9" r="1.8" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="13" cy="9" r="1.8" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'Data':
      return (
        <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M3 15V9.5M7 15V5.5M11 15V7.5M15 15V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'Web':
      return (
        <svg viewBox="0 0 20 18" fill="none" aria-hidden="true">
          <rect x="2.5" y="3" width="15" height="10" rx="1.6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M1 15h18M7.5 6.5 5.8 8l1.7 1.5M12.5 6.5 14.2 8l-1.7 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Software':
      return (
        <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9 2v2M9 14v2M2 9h2M14 9h2M4.1 4.1l1.4 1.4M12.5 12.5l1.4 1.4M13.9 4.1l-1.4 1.4M5.5 12.5l-1.4 1.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ProjectsSection() {
  const { projects: allProjects, projectsUi } = useSiteContent();
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const manualCursor = useRef<{ override: number | null; lastScrollP: number }>({
    override: null,
    lastScrollP: 0,
  });
  const hudRef = useRef<HTMLDivElement>(null);
  const introSubbarRef = useRef<HTMLDivElement>(null);
  const topExploreRef = useRef<HTMLDivElement>(null);
  const centerExploreRef = useRef<HTMLDivElement>(null);

  // 1) Hide "Featured Projects" + filter bar once the user starts scrolling into the gallery.
  // 2) Cleanly retract the top-right button as the 8th project exits, then emerge the centered
  //    doorway CTA from depth behind the last project (never crossing over any 3D project card).
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const inGallery = portalJourneyState.inProjectsHold || portalJourneyState.live.projects;
      const p = portalJourneyState.projectsProgress;

      const sub = introSubbarRef.current;
      if (sub) {
        const t = Math.max(0, Math.min(1, (p - 0.06) / 0.1));
        const ease = t * t * (3 - 2 * t);
        const opacity = inGallery ? 1 - ease : 0;
        sub.style.opacity = opacity.toFixed(3);
        sub.style.transform = `translate3d(0, ${(-ease * 22).toFixed(1)}px, 0)`;
        sub.style.pointerEvents = opacity > 0.15 ? '' : 'none';
        sub.style.visibility = opacity > 0.01 ? 'inherit' : 'hidden';
      }

      // Top-right button retracts cleanly upward as we finish the last gallery project (p: 0.83 -> 0.87)
      const topBtn = topExploreRef.current;
      if (topBtn) {
        const hideRaw = Math.max(0, Math.min(1, (p - 0.83) / 0.04));
        const hide = hideRaw * hideRaw * (3 - 2 * hideRaw);
        const op = inGallery ? 1 - hide : 0;
        topBtn.style.opacity = op.toFixed(3);
        topBtn.style.transform = `translate3d(0, ${(-hide * 26).toFixed(1)}px, 0)`;
        topBtn.style.visibility = op > 0.01 ? 'inherit' : 'hidden';
        topBtn.style.pointerEvents = op > 0.2 ? '' : 'none';
      }

      // Center doorway CTA emerges smoothly at p: 0.86 -> 0.91 and holds centered [0.91 -> 1.0] before leaving the room
      const centerBtn = centerExploreRef.current;
      if (centerBtn) {
        const showRaw = inGallery ? Math.max(0, Math.min(1, (p - 0.86) / 0.05)) : 0;
        const show = showRaw * showRaw * (3 - 2 * showRaw);
        const sc = 0.72 + show * 0.56;
        const blur = (1 - show) * 10;
        centerBtn.style.opacity = show.toFixed(3);
        centerBtn.style.transform = `translate3d(-50%, -50%, 0) scale(${sc.toFixed(4)})`;
        centerBtn.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
        centerBtn.style.visibility = show > 0.01 ? 'inherit' : 'hidden';
        centerBtn.style.pointerEvents = show > 0.4 ? '' : 'none';
        centerBtn.classList.toggle('is-centered', show > 0.5);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const galleryLimit = Math.max(
    1,
    Math.min(allProjects.length, Number(projectsUi.galleryCount) || GALLERY_3D_LIMIT)
  );

  const filteredProjects = useMemo(() => {
    const base =
      activeCategory === 'All'
        ? allProjects
        : allProjects.filter((p) => p.categories.includes(activeCategory));
    const list = base.length > 0 ? base : allProjects;
    return list.slice(0, galleryLimit);
  }, [activeCategory, allProjects, galleryLimit]);

  const total = filteredProjects.length;
  const safeActiveIndex = total > 0 ? Math.min(total - 1, Math.max(0, activeIndex)) : 0;
  const currentProject = filteredProjects[safeActiveIndex] ?? allProjects[0];

  const handleActiveChange = useCallback((idx: number) => {
    setActiveIndex(idx);
  }, []);

  const goStep = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      const next = (safeActiveIndex + delta + total) % total;
      manualCursor.current.override = next;
      manualCursor.current.lastScrollP = portalJourneyState.projectsProgress;
      setActiveIndex(next);
    },
    [safeActiveIndex, total]
  );

  const handleCategorySelect = useCallback((cat: ProjectCategory) => {
    setActiveCategory(cat);
    manualCursor.current.override = 0;
    manualCursor.current.lastScrollP = portalJourneyState.projectsProgress;
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onSelectCat = (e: Event) => {
      const detail = (e as CustomEvent<ProjectCategory>).detail;
      if (detail && PROJECT_CATEGORIES.includes(detail)) {
        handleCategorySelect(detail);
      }
    };
    window.addEventListener('select-project-category', onSelectCat);
    return () => window.removeEventListener('select-project-category', onSelectCat);
  }, [handleCategorySelect]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedProject) {
        if (e.key === 'Escape') setSelectedProject(null);
        return;
      }
      if (archiveOpen) return;
      const sv = (window as any).__sv;
      if (!sv || (sv.pa2 ?? 0) < 0.6) return;
      if (e.key === 'ArrowRight') goStep(1);
      else if (e.key === 'ArrowLeft') goStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject, archiveOpen, goStep]);

  return (
    <section
      id="projects"
      className="projects-sec projects-sec--gallery"
      aria-label="Featured Projects 3D Gallery"
    >
      {/* Full-viewport 3D Extendable Architectural Projects Gallery */}
      <ProjectsGallery3D
        projects={filteredProjects}
        activeIndex={safeActiveIndex}
        manualCursor={manualCursor}
        onActiveChange={handleActiveChange}
        onSelectProject={setSelectedProject}
      />

      {/* Reference-Matched Futuristic Cyber-Glass Gallery HUD */}
      <div ref={hudRef} className="proj-ref-hud">
        {/* ROW 1: Hero-Style Top Navigation Bar */}
        <header className="proj-ref-navbar">
          <div className="proj-ref-navbar__left">
            <a className="proj-ref-logo" href="#top" aria-label="Mahmoud Essa — home">
              <LogoME />
            </a>
            <span className="proj-ref-divider" aria-hidden="true" />
            <nav className="proj-ref-nav" aria-label="Primary">
              <a href="#top" className="proj-ref-nav__link">Home</a>
              <a href="#projects" className="proj-ref-nav__link proj-ref-nav__link--active" aria-current="page">
                Projects
              </a>
              <a href="#about" className="proj-ref-nav__link">About</a>
              <a href="#experience" className="proj-ref-nav__link">Experience</a>
              <a href="#contact" className="proj-ref-nav__link">Contact</a>
            </nav>
          </div>
        </header>

        {/* Top-Right Architectural Aperture CTA (retracts cleanly before exit doorway) */}
        <div ref={topExploreRef} className="proj-explore-float">
          <button
            type="button"
            className="proj-aperture-btn"
            onClick={() => setArchiveOpen(true)}
          >
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--tl" aria-hidden="true" />
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--tr" aria-hidden="true" />
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--bl" aria-hidden="true" />
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--br" aria-hidden="true" />
            <span className="proj-aperture-btn__fill" aria-hidden="true" />
            <span className="proj-aperture-btn__body">
              <span className="proj-aperture-btn__text-wrap">
                <span className="proj-aperture-btn__text proj-aperture-btn__text--a">
                  {projectsUi.exploreCta}
                </span>
                <span className="proj-aperture-btn__text proj-aperture-btn__text--b" aria-hidden="true">
                  {projectsUi.exploreCta}
                </span>
              </span>
              <span className="proj-aperture-btn__arrow" aria-hidden="true">
                <svg viewBox="0 0 14 14" fill="none">
                  <path d="M3 11 11 3M4.5 3H11v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </span>
            </span>
          </button>
        </div>

        {/* Exit-Doorway Depth-Emerge CTA (appears from behind the 8th project once room clears) */}
        <div ref={centerExploreRef} className="proj-explore-center">
          <button
            type="button"
            className="proj-aperture-btn"
            onClick={() => setArchiveOpen(true)}
          >
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--tl" aria-hidden="true" />
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--tr" aria-hidden="true" />
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--bl" aria-hidden="true" />
            <span className="proj-aperture-btn__corner proj-aperture-btn__corner--br" aria-hidden="true" />
            <span className="proj-aperture-btn__fill" aria-hidden="true" />
            <span className="proj-aperture-btn__body">
              <span className="proj-aperture-btn__text-wrap">
                <span className="proj-aperture-btn__text proj-aperture-btn__text--a">
                  {projectsUi.exploreCta}
                </span>
                <span className="proj-aperture-btn__text proj-aperture-btn__text--b" aria-hidden="true">
                  {projectsUi.exploreCta}
                </span>
              </span>
              <span className="proj-aperture-btn__arrow" aria-hidden="true">
                <svg viewBox="0 0 14 14" fill="none">
                  <path d="M3 11 11 3M4.5 3H11v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </span>
            </span>
          </button>
          <span className="proj-explore-float__hint">
            FULL ARCHIVE · OR KEEP SCROLLING TO CONTINUE
          </span>
        </div>

        {/* ROW 2: "Featured Projects" + Subtitle | Chamfered Category Filter Dock (visible at start, hides on scroll) */}
        <div ref={introSubbarRef} className="proj-ref-subbar">
          <div className="proj-ref-heading">
            <h2 className="proj-ref-title">
              {projectsUi.titleLead} <span>{projectsUi.titleAccent}</span>
            </h2>
            <p className="proj-ref-sub">
              {projectsUi.subtitleLine1}
              <br />
              {projectsUi.subtitleLine2}
            </p>
          </div>

          <nav className="proj-ref-filters" aria-label="Filter projects by category">
            {PROJECT_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`proj-ref-filter ${isActive ? 'proj-ref-filter--active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => handleCategorySelect(cat)}
                >
                  <CategoryIcon cat={cat} />
                  <span>{cat}</span>
                </button>
              );
            })}
          </nav>

          {/* Mobile-only Category Dropdown (strictly hidden on desktop) */}
          <div className="proj-mob-cat">
            <button
              type="button"
              className={`proj-mob-cat__btn ${catMenuOpen ? 'is-open' : ''}`}
              aria-expanded={catMenuOpen}
              aria-label="Filter projects by category"
              onClick={() => setCatMenuOpen((v) => !v)}
            >
              <CategoryIcon cat={activeCategory} />
              <span>{activeCategory}</span>
              <svg className="proj-mob-cat__chev" viewBox="0 0 12 8" fill="none" aria-hidden="true">
                <path d="M1.5 1.5 6 6l4.5-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {catMenuOpen && (
              <div className="proj-mob-cat__menu" role="menu">
                {PROJECT_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="menuitem"
                      className={`proj-mob-cat__item ${isActive ? 'is-active' : ''}`}
                      onClick={() => {
                        handleCategorySelect(cat);
                        setCatMenuOpen(false);
                      }}
                    >
                      <CategoryIcon cat={cat} />
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ROW 3: Bottom-Left Chamfered Stats & Active Project Dock  |  Bottom-Center Scroll Indicator  |  Clean Empty Bottom-Right */}
        <footer className="proj-ref-bottom">
          <div className="proj-ref-stats">
            <div className="proj-ref-stat">
              <svg className="proj-ref-stat__ic proj-ref-stat__ic--amber" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                <path d="M4 18v-5M9 18V9M14 18v-7M19 18V4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <div>
                <div className="proj-ref-stat__label">Total Projects</div>
                <div className="proj-ref-stat__val proj-ref-stat__val--cyan">{allProjects.length}+</div>
              </div>
            </div>

            <span className="proj-ref-stat-sep" aria-hidden="true" />

            <div className="proj-ref-stat">
              <svg className="proj-ref-stat__ic proj-ref-stat__ic--amber" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                <path d="M7 4h8v5a4 4 0 0 1-8 0V4Z" stroke="currentColor" strokeWidth="1.8" />
                <path d="M7 6H4.5a2 2 0 0 0 0 4H7M15 6h2.5a2 2 0 0 1 0 4H15M11 13v4M8 17h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <div>
                <div className="proj-ref-stat__val">{projectsUi.rankedLabel}</div>
                <div className="proj-ref-stat__sub">{projectsUi.rankedSub}</div>
              </div>
            </div>

            <span className="proj-ref-stat-sep" aria-hidden="true" />

            <button
              type="button"
              className="proj-ref-view-btn"
              onClick={() => setSelectedProject(currentProject)}
            >
              <span>View {currentProject.title}</span>
              <IconArrow />
            </button>
          </div>

          <div className="proj-ref-scroll" aria-hidden="true">
            <span className="proj-ref-mouse">
              <i className="proj-ref-mouse__dot" />
            </span>
            <span className="proj-ref-scroll__txt">SCROLL DOWN</span>
            <svg className="proj-ref-scroll__chev" viewBox="0 0 16 10" fill="none">
              <path d="M2 2l6 6 6-6" stroke="#ff9830" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="proj-ref-scroll__beam" />
          </div>

          {/* Right corner intentionally clean (no View Mode panel) */}
          <div className="proj-ref-bottom-spacer" aria-hidden="true" />
        </footer>
      </div>

      {/* Full 2D All Projects Archive Page */}
      {archiveOpen && (
        <AllProjectsArchive
          initialCategory={activeCategory}
          onClose={() => setArchiveOpen(false)}
          onContinueJourney={() => setArchiveOpen(false)}
          onSelectProject={(proj) => setSelectedProject(proj)}
        />
      )}

      {/* Cinematic Architectural Project Detail Case Study */}
      {selectedProject && (() => {
        const curIdx = allProjects.findIndex((p) => p.id === selectedProject.id);
        const nextProj = allProjects[(curIdx + 1) % allProjects.length];
        return (
          <ProjectDetailJourney
            project={selectedProject}
            nextProject={nextProj}
            totalProjects={allProjects.length}
            onClose={() => setSelectedProject(null)}
            onSwitchProject={(delta) => {
              const nextIdx = (curIdx + delta + allProjects.length) % allProjects.length;
              setSelectedProject(allProjects[nextIdx]);
            }}
          />
        );
      })()}
    </section>
  );
}
