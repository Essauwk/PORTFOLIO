import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import type { ProjectItem } from '../data/projects';
import { portalJourneyState } from '../scene/PortalJourney3D';
import { IconArrow, IconChevronLeft, IconChevronRight, IconUnity, LogoME } from './icons';
import '../styles/project-detail.css';

interface ProjectDetailJourneyProps {
  project: ProjectItem;
  nextProject?: ProjectItem;
  totalProjects: number;
  onClose: () => void;
  onSwitchProject: (delta: number) => void;
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function ProjectDetailJourney({
  project,
  nextProject,
  totalProjects,
  onClose,
  onSwitchProject,
}: ProjectDetailJourneyProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const hasEnteredRef = useRef(false);
  const closingRef = useRef(false);
  const switchDirRef = useRef<1 | -1>(1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [videoNotice, setVideoNotice] = useState(false);
  const [mobNavOpen, setMobNavOpen] = useState(false);

  // Build ordered media list respecting mediaPriority ('videos-first' | 'images-first'),
  // multiple videos (`project.videos`), multiple images (`project.images`), and legacy `video` / `image` / `gallery`.
  const mediaItems = useMemo(() => {
    const videoUrls: string[] = [];
    const pushVid = (u?: string) => {
      const s = (u || '').trim();
      if (s && !videoUrls.includes(s)) videoUrls.push(s);
    };
    if (project.videos && project.videos.length > 0) {
      project.videos.forEach(pushVid);
    }
    pushVid(project.video);
    if (project.gallery) {
      project.gallery.filter((g) => g.type === 'video').forEach((g) => pushVid(g.src));
    }

    const imageUrls: string[] = [];
    const pushImg = (u?: string) => {
      const s = (u || '').trim();
      if (s && !imageUrls.includes(s)) imageUrls.push(s);
    };
    if (project.images && project.images.length > 0) {
      project.images.forEach(pushImg);
    }
    pushImg(project.image);
    if (project.gallery) {
      project.gallery.filter((g) => g.type === 'image').forEach((g) => pushImg(g.src));
    }

    const primaryPoster = imageUrls[0] || project.image;

    const vidEntries = videoUrls.map((src, i) => ({
      src,
      poster: primaryPoster,
      caption: `${project.title} — Video ${pad2(i + 1)}`,
      isVideo: true,
      badge: videoUrls.length > 1 ? `VID ${pad2(i + 1)}` : 'VIDEO',
    }));

    const imgEntries = imageUrls.map((src, i) => ({
      src,
      poster: src,
      caption: `${project.title} — Image ${pad2(i + 1)}`,
      isVideo: false,
      badge: '',
    }));

    const priority = project.mediaPriority ?? 'videos-first';
    const items = priority === 'images-first'
      ? [...imgEntries, ...vidEntries]
      : [...vidEntries, ...imgEntries];

    if (items.length === 0) {
      items.push({
        src: project.image,
        poster: project.image,
        caption: `${project.title} — Primary View`,
        isVideo: false,
        badge: '',
      });
    }
    return items;
  }, [project]);

  // Reset state on project change
  useEffect(() => {
    setIsPlaying(false);
    setActiveMediaIdx(0);
    setShowMoreDetails(false);
    setVideoNotice(false);
    if (sheetRef.current) sheetRef.current.scrollTop = 0;
  }, [project.id]);

  // Zero-fade Split-Aperture Shutter Opening Choreography
  useLayoutEffect(() => {
    const seam = seamRef.current;
    const sheet = sheetRef.current;
    const content = contentRef.current;
    if (!seam || !sheet || !content) return;

    const ctx = gsap.context(() => {
      if (!hasEnteredRef.current) {
        hasEnteredRef.current = true;
        gsap.set(seam, { scaleX: 0, scaleY: 1, opacity: 1 });
        gsap.set(sheet, { clipPath: 'inset(50% 0% 50% 0%)' });
        gsap.set(content, { y: 18, opacity: 0.92 });

        const tl = gsap.timeline();
        tl.to(seam, { scaleX: 1, duration: 0.24, ease: 'power3.out' })
          .to(sheet, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.56, ease: 'expo.inOut' }, 0.14)
          .to(seam, { scaleY: 0, duration: 0.26, ease: 'power2.in' }, 0.2)
          .to(content, { y: 0, opacity: 1, duration: 0.44, ease: 'power3.out' }, 0.34);
      } else {
        // Ensure opening seam stays completely hidden during project switches
        gsap.set(seam, { scaleX: 0, scaleY: 0, opacity: 0 });
        const dir = switchDirRef.current;
        gsap.fromTo(
          content,
          { xPercent: dir * 6, clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
          { xPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.46, ease: 'expo.out', clearProps: 'transform,clipPath' }
        );
      }
    }, overlayRef);

    return () => ctx.revert();
  }, [project.id]);

  // Zero-fade Reverse Split-Aperture Close
  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const seam = seamRef.current;
    const sheet = sheetRef.current;
    if (!seam || !sheet) {
      onClose();
      return;
    }
    const tl = gsap.timeline({ onComplete: () => onClose() });
    tl.to(sheet, { clipPath: 'inset(50% 0% 50% 0%)', duration: 0.42, ease: 'expo.inOut' }, 0)
      .fromTo(seam, { scaleX: 1, scaleY: 0 }, { scaleY: 1, duration: 0.14, ease: 'power2.out' }, 0.26)
      .to(seam, { scaleX: 0, duration: 0.18, ease: 'power3.in' }, 0.36);
  }, [onClose]);

  const handleSwitch = useCallback(
    (delta: number) => {
      if (closingRef.current) return;
      switchDirRef.current = delta >= 0 ? 1 : -1;
      onSwitchProject(delta);
    },
    [onSwitchProject]
  );

  // Keyboard & wheel isolation so the 3D world behind never scrolls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSwitch(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSwitch(-1);
      }
    };
    const stopWheel = (e: WheelEvent) => {
      e.stopPropagation();
    };
    const el = overlayRef.current;
    window.addEventListener('keydown', onKey);
    el?.addEventListener('wheel', stopWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      el?.removeEventListener('wheel', stopWheel);
    };
  }, [handleClose, handleSwitch]);

  // Pause ALL background 3D WebGL canvases while Project Detail is open so hardware video decoding gets 100% GPU
  useEffect(() => {
    portalJourneyState.modalOpen = true;
    return () => {
      portalJourneyState.modalOpen = false;
    };
  }, []);

  const firstVideoIdx = useMemo(() => mediaItems.findIndex((m) => m.isVideo), [mediaItems]);

  const handlePlayGameplay = useCallback(() => {
    const current = mediaItems[activeMediaIdx] ?? mediaItems[0];
    if (current?.isVideo) {
      setVideoNotice(false);
      const v = videoRef.current;
      if (!v) return;
      if (isPlaying) {
        v.pause();
        setIsPlaying(false);
      } else {
        setIsPlaying(true);
        v.play().catch(() => {});
      }
      return;
    }

    if (firstVideoIdx >= 0) {
      setVideoNotice(false);
      setActiveMediaIdx(firstVideoIdx);
      setIsPlaying(true);
      window.setTimeout(() => {
        videoRef.current?.play().catch(() => {});
      }, 60);
    } else {
      setVideoNotice(true);
      window.setTimeout(() => setVideoNotice(false), 2600);
    }
  }, [mediaItems, activeMediaIdx, firstVideoIdx, isPlaying]);

  const handleFullscreen = useCallback(() => {
    const target = videoRef.current || stageRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  }, []);

  const stepMedia = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      setActiveMediaIdx((i) => (i + delta + mediaItems.length) % mediaItems.length);
    },
    [mediaItems.length]
  );

  const activeMedia = mediaItems[activeMediaIdx] ?? mediaItems[0];
  const isPrivate = Boolean(project.isPrivateActivation);
  const privateNoticeText =
    (project.privateNotice || '').trim() ||
    'Visual media, gameplay footage, and internal assets for this activation are confidential under NDA and restricted from public display.';
  const primaryCategory = project.categories.find((c) => c !== 'All') ?? 'Interactive';
  const platformText = project.categories.includes('VR / AR')
    ? 'PC / VR'
    : project.categories.includes('Web')
      ? 'Web / PC'
      : 'PC / Interactive';
  const features = (project.highlights && project.highlights.length > 0
    ? project.highlights
    : [
        'Immersive Interactive Gameplay',
        'Real-Time 3D Architectural Environment',
        'Optimized 60 FPS Production Performance',
      ]
  ).slice(0, 3);

  const modal = (
    <div
      ref={overlayRef}
      className="pd-overlay"
      data-native-scroll
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project details`}
    >
      <div ref={seamRef} className="pd-seam" aria-hidden="true" />

      <div ref={sheetRef} className="pd-sheet" data-native-scroll>
        <div ref={contentRef} className="pd-cockpit">
          {/* ROW 1: Hero-Matched Navbar + Top-Right Action */}
          <header className="pd-navbar">
            <div className="pd-navbar__left">
              <button type="button" className="pd-logo" onClick={handleClose} aria-label="Back to portfolio">
                <LogoME />
              </button>
              <span className="pd-nav-divider" aria-hidden="true" />
              <nav className="pd-nav" aria-label="Primary">
                <a href="#top" className="pd-nav__link" onClick={handleClose}>Home</a>
                <span className="pd-nav__link pd-nav__link--active">Projects</span>
                <a href="#about" className="pd-nav__link" onClick={handleClose}>About</a>
                <a href="#experience" className="pd-nav__link" onClick={handleClose}>Experience</a>
                <a href="#contact" className="pd-nav__link" onClick={handleClose}>Contact</a>
              </nav>
            </div>

            <div className="pd-navbar__right">
              {nextProject ? (
                <button
                  type="button"
                  className="pd-top-cta pd-top-cta--preview"
                  onClick={() => handleSwitch(1)}
                  title={`Next: ${nextProject.title}`}
                >
                  <span className="pd-top-cta__thumb" aria-hidden="true">
                    <img src={nextProject.image} alt="" />
                  </span>
                  <span className="pd-top-cta__meta">
                    <span className="pd-top-cta__eyebrow">NEXT PROJECT</span>
                    <span className="pd-top-cta__name">{nextProject.title}</span>
                  </span>
                  <svg className="pd-top-cta__arr" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ) : (
                <button type="button" className="pd-top-cta" onClick={handleClose}>
                  <i className="pd-top-cta__diamond" aria-hidden="true" />
                  <span>Back to Gallery</span>
                </button>
              )}

              {/* Mobile-only Hamburger Menu Button (hidden on Desktop) */}
              <div className="pd-mob-menu">
                <button
                  type="button"
                  className={`pd-mob-menu__btn ${mobNavOpen ? 'is-open' : ''}`}
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobNavOpen}
                  onClick={() => setMobNavOpen((v) => !v)}
                >
                  <span />
                  <span />
                  <span />
                </button>
                {mobNavOpen && (
                  <nav className="pd-mob-menu__drawer" aria-label="Mobile navigation">
                    <a href="#top" onClick={() => { setMobNavOpen(false); handleClose(); }}>Home</a>
                    <button type="button" onClick={() => { setMobNavOpen(false); handleClose(); }}>Projects</button>
                    <a href="#about" onClick={() => { setMobNavOpen(false); handleClose(); }}>About</a>
                    <a href="#experience" onClick={() => { setMobNavOpen(false); handleClose(); }}>Experience</a>
                    <a href="#contact" onClick={() => { setMobNavOpen(false); handleClose(); }}>Contact</a>
                  </nav>
                )}
              </div>
            </div>
          </header>

          {/* ROW 2: Back to Projects Chamfered Pill */}
          <div className="pd-back-row">
            <button type="button" className="pd-back-btn" onClick={handleClose}>
              <svg viewBox="0 0 16 12" fill="none" aria-hidden="true">
                <path d="M15 6H1.5M6 1.5 1.5 6 6 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Back to Projects</span>
            </button>
          </div>

          {/* ROW 3: 2-Column Main Stage (Left Specs & Actions | Right 16:9 Media Frame) */}
          <main className="pd-main">
            {/* LEFT COLUMN */}
            <div className="pd-left">
              <div className="pd-counter-row">
                <span className="pd-counter-txt">
                  {project.num} / {pad2(totalProjects)}
                </span>
                <span className="pd-counter-line" aria-hidden="true" />
              </div>

              <h1 className="pd-title">{project.title}</h1>

              <div className="pd-chips">
                <span className="pd-chip pd-chip--engine">
                  <IconUnity className="pd-chip__icon" />
                  <span>{project.engine}</span>
                </span>
                <span className="pd-chip-sep" aria-hidden="true" />
                <span className="pd-chip">{project.subtitle}</span>
              </div>

              <p className="pd-tagline">{project.description}</p>

              {/* 4-Column Architectural Spec Strip */}
              <div className="pd-specs">
                <div className="pd-spec">
                  <svg className="pd-spec__ic" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path d="M9 2 15.5 5.6v6.8L9 16 2.5 12.4V5.6L9 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    <path d="M2.5 5.6 9 9.2l6.5-3.6M9 9.2V16" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                  <span className="pd-spec__k">Engine</span>
                  <strong className="pd-spec__v">{project.engine}</strong>
                </div>

                <div className="pd-spec">
                  <svg className="pd-spec__ic" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <rect x="2.5" y="3.5" width="13" height="12" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M2.5 7h13M6 2v3M12 2v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span className="pd-spec__k">Year</span>
                  <strong className="pd-spec__v">{project.year}</strong>
                </div>

                <div className="pd-spec">
                  <svg className="pd-spec__ic" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path d="M9 2.5 11.2 7l4.8.7-3.5 3.4.8 4.8L9 13.6 4.7 15.9l.8-4.8L2 7.7 6.8 7 9 2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                  </svg>
                  <span className="pd-spec__k">Type</span>
                  <strong className="pd-spec__v">{primaryCategory}</strong>
                </div>

                <div className="pd-spec">
                  <svg className="pd-spec__ic" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <rect x="2" y="3" width="14" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M6 15.5h6M9 12.5v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span className="pd-spec__k">Platform</span>
                  <strong className="pd-spec__v">{platformText}</strong>
                </div>
              </div>

              {/* Action Row: Watch Gameplay (or Private NDA badge) + View More Details */}
              <div className="pd-actions">
                {isPrivate ? (
                  <div className="pd-private-pill" aria-label="Private Activation NDA">
                    <svg viewBox="0 0 16 18" fill="none" aria-hidden="true">
                      <rect x="2.5" y="7.5" width="11" height="8.5" rx="1.8" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M5 7.5V5.2a3 3 0 0 1 6 0v2.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <span>Private Activation · NDA</span>
                  </div>
                ) : (
                  <button type="button" className="pd-watch-btn" onClick={handlePlayGameplay}>
                    <span className="pd-watch-btn__play" aria-hidden="true">
                      <svg viewBox="0 0 12 14" fill="currentColor">
                        <path d="M1.5 1.2 11 7 1.5 12.8V1.2Z" />
                      </svg>
                    </span>
                    <span>{isPlaying ? 'Pause Gameplay' : 'Watch Gameplay'}</span>
                    <span className="pd-watch-btn__ring" aria-hidden="true">
                      <svg viewBox="0 0 14 14" fill="none">
                        <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  className="pd-more-link"
                  onClick={() => setShowMoreDetails((v) => !v)}
                >
                  <span>{showMoreDetails ? 'Hide Details' : 'View More Details'}</span>
                  <IconArrow />
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Precision Architectural 16:9 Media / Video Showcase */}
            <div className="pd-right">
              <div ref={stageRef} className="pd-frame">
                {/* Precision corner brackets & hash accents */}
                <span className="pd-frame__hash pd-frame__hash--tr" aria-hidden="true" />
                <span className="pd-frame__hash pd-frame__hash--br" aria-hidden="true" />
                <span className="pd-frame__amber-edge" aria-hidden="true" />

                <div className="pd-screen">
                  <span className="pd-reticle pd-reticle--tl" aria-hidden="true" />
                  <span className="pd-reticle pd-reticle--tr" aria-hidden="true" />
                  <span className="pd-reticle pd-reticle--bl" aria-hidden="true" />
                  <span className="pd-reticle pd-reticle--br" aria-hidden="true" />

                  {isPrivate ? (
                    <div className="pd-private-stage">
                      <img
                        src={project.image}
                        alt=""
                        aria-hidden="true"
                        className="pd-private-stage__bg"
                      />
                      <div className="pd-private-stage__card">
                        <div className="pd-private-stage__icon" aria-hidden="true">
                          <svg viewBox="0 0 24 26" fill="none">
                            <rect x="3.5" y="11" width="17" height="12.5" rx="2.4" stroke="currentColor" strokeWidth="1.6" />
                            <path d="M7.5 11V7.6a4.5 4.5 0 0 1 9 0V11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                            <circle cx="12" cy="17.2" r="1.6" fill="currentColor" />
                          </svg>
                        </div>
                        <span className="pd-private-stage__eyebrow">CONFIDENTIAL · NDA PROTECTED</span>
                        <h2 className="pd-private-stage__title">Private Activation</h2>
                        <p className="pd-private-stage__desc">{privateNoticeText}</p>
                      </div>
                    </div>
                  ) : activeMedia.isVideo ? (
                    <>
                      <video
                        key={activeMedia.src}
                        ref={videoRef}
                        src={activeMedia.src}
                        poster={activeMedia.poster}
                        className="pd-media"
                        preload="auto"
                        controls={isPlaying}
                        playsInline
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        onEnded={() => setIsPlaying(false)}
                      />
                      {!isPlaying && (
                        <button
                          type="button"
                          className="pd-center-play"
                          onClick={handlePlayGameplay}
                          aria-label="Play gameplay video"
                        >
                          <svg viewBox="0 0 22 26" fill="currentColor" aria-hidden="true">
                            <path d="M2 1.8 20.5 13 2 24.2V1.8Z" />
                          </svg>
                        </button>
                      )}
                    </>
                  ) : (
                    <img
                      key={`${project.id}-${activeMediaIdx}-${activeMedia.src}`}
                      src={activeMedia.src}
                      alt={activeMedia.caption}
                      className="pd-media"
                    />
                  )}

                  {!isPrivate && videoNotice && (
                    <div className="pd-video-toast">
                      Gameplay reel slot ready — drop MP4 into <code>public/videos/</code> to play here
                    </div>
                  )}

                  {!isPrivate && (
                    <button
                      type="button"
                      className="pd-fs-btn"
                      onClick={handleFullscreen}
                      aria-label="Toggle fullscreen"
                    >
                      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
                        <path d="M2.5 6.5V2.5h4M15.5 6.5V2.5h-4M2.5 11.5v4h4M15.5 11.5v4h-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </main>

          {/* OPTIONAL EXPANDABLE TECHNICAL SPECS DRAWER (when clicking "View More Details") */}
          {showMoreDetails && (
            <section className="pd-more-panel" aria-label="Extended technical details">
              <div className="pd-more-panel__col">
                <h3 className="pd-more-panel__h">Client / Event &amp; Overview</h3>
                <p className="pd-more-panel__p">
                  <strong>{project.clientOrEvent}</strong> — {project.longDescription}
                </p>
              </div>
              <div className="pd-more-panel__col">
                <h3 className="pd-more-panel__h">Technology Stack</h3>
                <div className="pd-tech-pills">
                  {(project.techStack || [project.engine, ...project.categories]).map((t) => (
                    <span key={t} className="pd-tech-pill">{t}</span>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ROW 4: Bottom 3-Zone Chamfered Overview + Key Features + 3-Thumbnail Carousel */}
          <footer className="pd-bottom-bar">
            <div className="pd-overview">
              <div className="pd-overview__head">
                <span>Project Overview</span>
              </div>
              <p className="pd-overview__text">{project.longDescription || project.description}</p>
            </div>

            <span className="pd-bottom-sep" aria-hidden="true" />

            <div className="pd-features">
              <div className="pd-features__head">
                <span className="pd-features__k">Key </span>
                <span className="pd-features__accent">Features</span>
              </div>
              <ul className="pd-features__list">
                {features.map((feat) => (
                  <li key={feat}>
                    <svg viewBox="0 0 14 12" fill="none" aria-hidden="true">
                      <path d="M1.5 6.2 5 9.8 12.5 2" stroke="#1ce6ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {isPrivate ? (
              <div className="pd-thumbs pd-thumbs--private">
                <div className="pd-private-strip">
                  <svg viewBox="0 0 16 18" fill="none" aria-hidden="true">
                    <rect x="2.5" y="7.5" width="11" height="8.5" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M5 7.5V5.2a3 3 0 0 1 6 0v2.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <div>
                    <strong>Media Restricted</strong>
                    <span>Private client activation — visual assets unavailable</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pd-thumbs">
                <button
                  type="button"
                  className="pd-thumb-nav"
                  onClick={() => stepMedia(-1)}
                  aria-label="Previous media"
                >
                  <IconChevronLeft />
                </button>

                <div className="pd-thumb-strip">
                  {(() => {
                    const total = mediaItems.length;
                    const maxVisible = Math.min(3, total);
                    const start =
                      total <= 3
                        ? 0
                        : Math.max(0, Math.min(activeMediaIdx - 1, total - 3));
                    return mediaItems.slice(start, start + maxVisible).map((item, offset) => {
                      const idx = start + offset;
                      return (
                        <button
                          key={`${item.src}-${idx}`}
                          type="button"
                          className={`pd-thumb ${activeMediaIdx === idx ? 'pd-thumb--active' : ''} ${item.isVideo ? 'pd-thumb--video' : ''}`}
                          onClick={() => {
                            setIsPlaying(false);
                            setActiveMediaIdx(idx);
                          }}
                          aria-label={`View ${item.caption}`}
                        >
                          <img src={item.poster} alt={item.caption} />
                          {item.isVideo && (
                            <span className="pd-thumb__vid-badge" aria-hidden="true">
                              <svg viewBox="0 0 10 12" fill="currentColor">
                                <path d="M1 1 9 6 1 11V1Z" />
                              </svg>
                              <span>{item.badge}</span>
                            </span>
                          )}
                        </button>
                      );
                    });
                  })()}
                </div>

                <button
                  type="button"
                  className="pd-thumb-nav"
                  onClick={() => stepMedia(1)}
                  aria-label="Next media"
                >
                  <IconChevronRight />
                </button>
              </div>
            )}
          </footer>

          {/* Subtle Confidentiality / NDA Info Note on All Project Details */}
          <div className="pd-nda-note" role="note" aria-label="Confidentiality notice">
            <span className="pd-nda-note__ic" aria-hidden="true">i</span>
            <span>
              Some visuals, client data, or details may appear blurred or limited due to NDA and confidentiality agreements.
            </span>
          </div>

          {/* Bottom Hairline Accent with Center Diamond */}
          <div className="pd-footer-rule" aria-hidden="true">
            <span className="pd-footer-rule__line pd-footer-rule__line--l" />
            <i className="pd-footer-rule__diamond" />
            <span className="pd-footer-rule__line pd-footer-rule__line--r" />
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
