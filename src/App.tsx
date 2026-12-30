import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGLTF } from '@react-three/drei';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { DEFAULT_SITE_CONTENT } from './data/siteContent';
import { Nav } from './ui/Nav';
import { HeroCopy } from './ui/HeroCopy';
import { Tagline } from './ui/SideMenu';
import { Rail, ScrollHint } from './ui/Rail';
import { ProjectsSection } from './ui/ProjectsSection';
import { ClientsSection } from './ui/ClientsSection';
import { SkillsSection } from './ui/SkillsSection';
import { AboutSection } from './ui/AboutSection';
import { BehanceSection } from './ui/BehanceSection';
import { GitHubSection } from './ui/GitHubSection';
import { ContactSection } from './ui/ContactSection';
import { SignaturePreloader } from './ui/SignaturePreloader';
import { HeroIntroOverlay } from './ui/HeroIntroOverlay';
import { CorridorStoryOverlay, LaptopStoryOverlay, VrStoryOverlay } from './ui/CorridorStoryOverlay';
import {
  PortalJourney3D,
  portalJourneyState,
  journeyAt,
  journeyScrollAt,
  journeyHoldProgress,
  JOURNEY_TOTAL_VH,
  WP,
} from './scene/PortalJourney3D';
import { reduceMotion } from './lib/motion';
import { FrameSequence, FRAME_COUNT, FPS, HOLD_FRAME } from './lib/frames';

const params = new URLSearchParams(location.search);
const mode = params.get('ui') ? 'ui' : params.get('3d') ? '3d' : '';

/* ---- ONE scroll controller ------------------------------------------------
   Virtual scroll (wheel / trackpad / touch / keyboard) is the only input.
   The document itself never scrolls. The virtual position (in viewport heights) maps to:
     [0 .. A_LEN]                       Hero intro (original frame scrub)
     [.. + HERO_HOLD]                   Hero (original, untouched)
     [.. + HERO_EXIT]                   Hero page scrolls away, revealing the 3D world
     [.. + JOURNEY_TOTAL_VH]            ONE camera spline through the world
------------------------------------------------------------------------------ */
const A_LEN = 0.72;
const HERO_HOLD = 1.0;
const HERO_EXIT = 0.9;
const WHEEL_GAIN = 1.15;
const REWIND = 2.6;
const GLIDE = 1.65;
const FINAL = { x: 514, y: -68, s: 980 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const glide = gsap.parseEase('power4.inOut');
const easeIO = gsap.parseEase('power2.inOut');

export default function App() {
  const [isHero, setIsHero] = useState(false);
  const [activeDot, setActiveDot] = useState(0);
  const [nextNav, setNextNav] = useState<{ label: string; isTop?: boolean }>({ label: 'Hero' });
  const [showGuide, setShowGuide] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const macSecRef = useRef<HTMLElement>(null);
  const macFillRef = useRef<HTMLSpanElement>(null);
  const vrSecRef = useRef<HTMLElement>(null);
  const vrFillRef = useRef<HTMLSpanElement>(null);
  const jumpRef = useRef<(stopIdx: number) => void>(() => {});
  const nextPageRef = useRef<() => void>(() => {});

  useEffect(() => {
    document.body.dataset.mode = mode;
  }, []);

  useLayoutEffect(() => {
    const el = root.current!;
    const q = (s: string) => el.querySelectorAll<HTMLElement>(s);
    const noanim = params.get('noanim');
    const reduced = reduceMotion() || (!!noanim && noanim !== '0' && noanim !== 'false');

    // ---------- Hero master timeline (original) ----------
    const ui = el.querySelector<HTMLElement>('.ui')!;
    const nav = q('[data-enter="nav"]');
    const fade = q('[data-enter="fade"]');
    const btn = q('[data-enter="btn"]');
    const side = q('[data-enter="side"]');
    const chars = q('[data-ch]');
    const lines = q('[data-line]');
    const sub = el.querySelector<HTMLElement>('[data-sub]')!;

    gsap.set(ui, { autoAlpha: 0 });
    gsap.set([nav, fade, btn], { autoAlpha: 0 });
    if (side.length) gsap.set(side, { autoAlpha: 0, x: 36 });
    gsap.set(nav, { y: -12 });
    gsap.set(btn, { scale: 0.96 });
    gsap.set(chars, { yPercent: 110 });
    gsap.set(lines, { yPercent: 105 });
    gsap.set(sub, { letterSpacing: '0.42em' });
    gsap.set('[data-rail-line]', { scaleY: 0, transformOrigin: 'top' });

    const T = { p: 0 };
    const t0 = 0.25;
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.to(T, { p: 1, duration: GLIDE, ease: 'none' }, 0)
      .to(ui, { autoAlpha: 1, duration: 0.01 }, t0)
      .to(nav, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, t0 + 0.1)
      .to(fade, { autoAlpha: 1, duration: 0.8, stagger: 0.04, ease: 'power2.out' }, t0 + 0.2)
      .to(chars, { yPercent: 0, duration: 0.9, stagger: 0.03, ease: 'power4.out' }, t0 + 0.25)
      .to(sub, { letterSpacing: '0.12em', duration: 1.1 }, t0 + 0.35)
      .to(lines, { yPercent: 0, duration: 0.85, stagger: 0.1 }, t0 + 0.45)
      .to(btn, { autoAlpha: 1, scale: 1, duration: 0.8 }, t0 + 0.55)
      .to('[data-rail-line]', { scaleY: 1, duration: 0.9, ease: 'power3.inOut' }, t0 + 0.4);
    if (side.length) tl.to(side, { autoAlpha: 1, x: 0, duration: 0.9, stagger: 0.05 }, t0 + 0.5);

    // ---------- DOM refs ----------
    const seq = new FrameSequence(canvas.current!);
    const vidEl = vid.current!;
    const spacerEl = spacer.current!;
    const bgEl = bg.current!;
    const heroEl = el.querySelector<HTMLElement>('.hero')!;
    const stageEl = el.querySelector<HTMLElement>('.stage')!;

    // Projects / About / Contact are world-anchored pages: the 3D scene owns their placement.
    // Their intro-stagger states are neutralised (they are physical displays, not reveal animations).
    el.querySelector<HTMLElement>('#projects')?.style.setProperty('--deal-c', '1');
    el.querySelector<HTMLElement>('#projects')?.style.setProperty('--deal-m', '1');
    el.querySelector<HTMLElement>('#projects')?.style.setProperty('--deal-o', '1');
    el.querySelectorAll<HTMLElement>(
      '[data-proj-head],[data-proj-filters],[data-proj-carousel],[data-about-enter],[data-contact-enter]'
    ).forEach((n) => {
      n.style.opacity = '1';
      n.style.transform = 'none';
    });
    const projBgEl = el.querySelector<HTMLElement>('[data-proj-bg]');
    if (projBgEl) projBgEl.style.transform = 'none';

    let vw = 0, vh = 0, u = 1;
    let fx = 0, fy = 0, fs = 0;
    let size0 = 0;
    let maxScroll = 1;

    const layout = () => {
      const hr = heroEl.getBoundingClientRect();
      vw = hr.width || innerWidth;
      vh = hr.height || innerHeight;
      const isPortraitMobile = vw < 700 && vh > vw;
      if (isPortraitMobile) {
        // Adapt to real mobile Safari visible height (e.g. iPhone 13 ~664px with URL bar) so cube NEVER clips bottom
        u = Math.min(vw / 390, vh / 760);
        heroEl.style.setProperty('--u', `${u}px`);
        const cubeTop = 368 * u;
        const availH = Math.max(220, vh - cubeTop);
        fs = Math.min(vw * 1.16, availH * 1.08);
        fx = -(fs - vw) / 2;
        fy = Math.max(cubeTop - 16 * u, vh - fs * 0.96);
      } else {
        heroEl.style.removeProperty('--u');
        const ux = vw / 1672;
        const uy = vh / 941;
        u = Math.min(ux, uy);
        fs = FINAL.s * u;
        fx = (FINAL.x + FINAL.s * 0.5418) * ux - fs * 0.5418;
        fy = (FINAL.y + FINAL.s * 0.4622) * uy - fs * 0.4622;
      }
      vidEl.style.width = vidEl.style.height = fs + 'px';
      size0 = Math.min(vh * 0.92, vw * 0.92);
      spacerEl.style.height = '0px';
      maxScroll = (A_LEN + HERO_HOLD + HERO_EXIT + JOURNEY_TOTAL_VH) * vh;
    };
    layout();

    // ---------- single virtual scroll controller (document scroll is locked) ----------
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    window.scrollTo(0, 0);

    const vs = { target: 0, pos: 0, tween: null as gsap.core.Tween | null };
    const clampS = (v: number) => Math.min(maxScroll, Math.max(0, v));
    const shouldUseNativeScroll = (t: EventTarget | null, dy: number) => {
      const node = t as HTMLElement | null;
      if (!node?.closest) return false;
      // Fullscreen overlays/modals always keep their own native scroll
      if (node.closest('.proj-journey-overlay, .pd-overlay, .all-proj-overlay')) return true;
      const scroller = node.closest<HTMLElement>('[data-native-scroll]');
      if (!scroller) return false;
      // If the container doesn't actually overflow vertically (e.g. Desktop Contact), let 3D virtual scroll run!
      const canScroll = scroller.scrollHeight > scroller.clientHeight + 2;
      if (!canScroll) return false;
      // At top of scrollable container & scrolling UP -> hand back to 3D virtual scroll so user can scroll back!
      if (dy < 0 && scroller.scrollTop <= 1) return false;
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || shouldUseNativeScroll(e.target, e.deltaY)) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // horizontal gestures belong to the carousel
      e.preventDefault();
      vs.tween?.kill();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 32;
      else if (e.deltaMode === 2) dy *= vh;
      vs.target = clampS(vs.target + dy * WHEEL_GAIN);
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      const dy = touchY - y;
      if (shouldUseNativeScroll(e.target, dy)) {
        touchY = y;
        return;
      }
      e.preventDefault();
      vs.tween?.kill();
      vs.target = clampS(vs.target + dy * 1.9);
      touchY = y;
    };
    const onKey = (e: KeyboardEvent) => {
      const a = document.activeElement as HTMLElement | null;
      if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
      if (document.querySelector('.proj-journey-overlay')) return;
      if (e.key === ' ' && a && /^(BUTTON|A)$/.test(a.tagName)) return;
      const step = vh * 0.55;
      let d = 0;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') d = step;
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') d = -step;
      else if (e.key === ' ') d = e.shiftKey ? -step : step;
      else if (e.key === 'Home') d = -maxScroll;
      else if (e.key === 'End') d = maxScroll;
      else return;
      e.preventDefault();
      vs.tween?.kill();
      vs.target = clampS(vs.target + d);
    };
    addEventListener('wheel', onWheel, { passive: false });
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchmove', onTouchMove, { passive: false });
    addEventListener('keydown', onKey);

    (window as any).__journey = {
      setScroll: (px: number) => {
        vs.tween?.kill();
        vs.target = vs.pos = clampS(px);
      },
      getScroll: () => vs.pos,
      getTarget: () => vs.target,
      scrollAt: (idx: number, mid = 0, offVh = 0) => (A_LEN + HERO_HOLD + HERO_EXIT + journeyScrollAt(idx, mid) + offVh) * vh,
    };

    let smooth = -1, playhead = 0, heroState = false, ready = false, railLive = false;
    let lastT = performance.now(), raf = 0;
    let lastTransform = '';

    const jStart = () => (A_LEN + HERO_HOLD + HERO_EXIT) * vh;
    const getStops = () => {
      const j = jStart();
      return [
        0,
        A_LEN * vh + 24, // Hero
        j, // Laptop approach (journey start)
        j + journeyScrollAt(WP.macFit, 0.08) * vh, // Projects page entry (Project #1)
        j + journeyScrollAt(WP.headsetFar) * vh, // Headset discovered
        j + journeyScrollAt(WP.lensHold, 0.5) * vh, // About (through the lens)
        j + journeyScrollAt(WP.contactFit, 0.5) * vh, // Contact wall
      ];
    };

    const smoothJumpTo = (target: number) => {
      const c = clampS(target);
      vs.tween?.kill();
      vs.tween = gsap.to(vs, {
        target: c,
        duration: Math.min(3.4, 1.0 + Math.abs(c - vs.target) / vh / 9),
        ease: 'power2.inOut',
      });
    };
    jumpRef.current = (stopIdx: number) => {
      const stops = getStops();
      smoothJumpTo(stops[Math.min(stops.length - 1, Math.max(0, stopIdx))]);
    };

    const getPageStops = () => {
      const j = jStart();
      return [
        { label: 'Hero', pos: A_LEN * vh + 24 },
        { label: 'Projects', pos: j + journeyScrollAt(WP.macFit, 0.06) * vh },
        { label: 'Clients', pos: j + journeyScrollAt(WP.clientsHold, 0.2) * vh },
        { label: 'Skills', pos: j + journeyScrollAt(WP.skillsHold, 0.3) * vh },
        { label: 'About', pos: j + journeyScrollAt(WP.lensHold, 0.15) * vh },
        { label: 'Design', pos: j + journeyScrollAt(WP.behanceHold, 0.25) * vh },
        { label: 'GitHub', pos: j + journeyScrollAt(WP.githubHold, 0.25) * vh },
        { label: 'Contact', pos: j + journeyScrollAt(WP.contactFit, 0.3) * vh },
      ];
    };

    nextPageRef.current = () => {
      setShowGuide(false);
      const pages = getPageStops();
      const cur = vs.target;
      const next = pages.find((p) => p.pos > cur + vh * 0.35);
      if (next) smoothJumpTo(next.pos);
      else smoothJumpTo(pages[0].pos);
    };

    const onDocClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute('href');
      if (!hash || hash === '#') return;
      const [, s1, , s3, , s5, s6] = getStops();
      if (hash === '#top' || hash === '#home') {
        e.preventDefault();
        smoothJumpTo(s1);
      } else if (hash === '#projects') {
        e.preventDefault();
        smoothJumpTo(s3);
      } else if (hash === '#clients') {
        e.preventDefault();
        smoothJumpTo(jStart() + journeyScrollAt(WP.clientsHold, 0.2) * vh);
      } else if (hash === '#skills') {
        e.preventDefault();
        smoothJumpTo(jStart() + journeyScrollAt(WP.skillsHold, 0.35) * vh);
      } else if (hash === '#about' || hash === '#experience') {
        e.preventDefault();
        smoothJumpTo(s5);
      } else if (hash === '#github') {
        e.preventDefault();
        smoothJumpTo(jStart() + journeyScrollAt(WP.githubHold, 0.35) * vh);
      } else if (hash === '#contact') {
        e.preventDefault();
        smoothJumpTo(s6);
      }
    };
    const onContinueVr = () => {
      const stops = getStops();
      smoothJumpTo(stops[4]); // Headset discovered
    };
    window.addEventListener('portfolio-continue-vr', onContinueVr);
    document.addEventListener('click', onDocClick);

    const apply = (pa: number, pHeroExit: number, sJourney: number) => {
      // Keep the Intro HUD visible throughout the cube intro scrub and hide it right as the Hero section opens (T.p > 0)
      const introHudEl = el.querySelector<HTMLElement>('.intro-hud');
      if (introHudEl) {
        const uiVis = 1 - smoothstep(0.0, 0.28, T.p);
        introHudEl.style.setProperty('--intro-ui', uiVis.toFixed(3));
        introHudEl.style.visibility = uiVis <= 0.005 ? 'hidden' : 'visible';
      }

      const pre = Math.max(0, (pa - 0.75) / 0.25) * 0.04;
      const e = glide(Math.min(1, T.p + pre * (1 - T.p)));
      const S0 = size0 * (1 + 0.035 * pa * (1 - e));
      const L0 = vw / 2 - 0.552 * S0;
      const T0 = vh / 2 - 0.434 * S0;
      const L = L0 + (fx - L0) * e;
      let Tt = T0 + (fy - T0) * e;
      const S = S0 + (fs - S0) * e;

      // ---------- Hero leaves like a page being scrolled away, uncovering the persistent 3D world ----------
      const shift = pHeroExit > 0 ? easeIO(pHeroExit) * vh * 1.03 : 0;
      const shiftCss = shift > 0 ? `translate3d(0, ${(-shift).toFixed(1)}px, 0)` : '';
      ui.style.transform = shiftCss;
      bgEl.style.transform = shiftCss;
      Tt -= shift;

      // ---------- ONE camera spline for the rest of the experience ----------
      const J = journeyAt(sJourney);
      const projHold = journeyHoldProgress(sJourney, WP.macFit);
      const clientsHold = journeyHoldProgress(sJourney, WP.clientsHold);
      const skillsHold = journeyHoldProgress(sJourney, WP.skillsHold);
      const aboutHold = journeyHoldProgress(sJourney, WP.lensHold);
      portalJourneyState.active = pHeroExit > 0.001;
      portalJourneyState.heroExit = pHeroExit;
      portalJourneyState.journeyU = pHeroExit >= 1 ? J.u : 0;
      const uMacEnd = 1.84 / WP.last;
      portalJourneyState.laptopProgress =
        pHeroExit > 0.72 && !projHold.active && J.u < uMacEnd
          ? clamp01(clamp01((pHeroExit - 0.72) / 0.28) * 0.22 + clamp01(J.u / uMacEnd) * 0.78)
          : 0;
      portalJourneyState.projectsProgress = pHeroExit >= 1 ? projHold.p : 0;
      const uCorridorStart = 3 / WP.last; // Start right at the VR_Passage corridor entrance (WP3)
      const uVr = WP.headsetFar / WP.last;
      portalJourneyState.corridorProgress =
        pHeroExit >= 1 && !projHold.active && J.u >= uCorridorStart && J.u < uVr
          ? clamp01((J.u - uCorridorStart) / (uVr - uCorridorStart))
          : 0;
      const uVrEnd = 11.2 / WP.last;
      portalJourneyState.vrProgress =
        pHeroExit >= 1 && J.u >= uVr && J.u < uVrEnd
          ? clamp01((J.u - uVr) / (uVrEnd - uVr))
          : 0;
      portalJourneyState.clientsProgress = pHeroExit >= 1 ? clientsHold.p : 0;
      portalJourneyState.skillsProgress = pHeroExit >= 1 ? skillsHold.p : 0;
      portalJourneyState.aboutProgress = pHeroExit >= 1 ? aboutHold.p : 0;
      portalJourneyState.inProjectsHold = pHeroExit >= 1 && projHold.active;

      const nextTransform = `translate3d(${L.toFixed(2)}px, ${Tt.toFixed(2)}px, 0) scale(${(S / fs).toFixed(5)})`;
      if (nextTransform !== lastTransform) {
        lastTransform = nextTransform;
        vidEl.style.transform = nextTransform;
      }

      // HUD captions (scroll-linked UI chrome, not scene transitions)
      const uu = J.u;
      const macHud = smoothstep(0.7, 1, pHeroExit) * (1 - smoothstep(1.2 / 16, 1.8 / 16, uu));
      const vrHud = smoothstep(5.2 / 16, 6.2 / 16, uu) * (1 - smoothstep(10.4 / 16, 11.4 / 16, uu));
      const macSec = macSecRef.current;
      if (macSec) {
        macSec.style.visibility = macHud > 0.01 ? 'visible' : 'hidden';
        macSec.style.opacity = macHud.toFixed(3);
      }
      const vrSec = vrSecRef.current;
      if (vrSec) {
        vrSec.style.visibility = vrHud > 0.01 ? 'visible' : 'hidden';
        vrSec.style.opacity = vrHud.toFixed(3);
      }
      if (macFillRef.current) macFillRef.current.style.width = `${(clamp01(uu / (WP.macFit / 16)) * 100).toFixed(1)}%`;
      if (vrFillRef.current)
        vrFillRef.current.style.width = `${(clamp01((uu - 6 / 16) / ((WP.lensHold - 6) / 16)) * 100).toFixed(1)}%`;

      // dots: 0 Hero · 1 Laptop · 2 Projects · 3 VR · 4 About · 5 Contact
      const nextDot =
        pHeroExit < 0.5 ? 0 : uu < 1.9 / 16 ? 1 : uu < 3.2 / 16 ? 2 : uu < 12.6 / 16 ? 3 : uu < 14.4 / 16 ? 4 : 5;
      setActiveDot((prev) => (prev === nextDot ? prev : nextDot));

      // Hide initial scroll instruction once visitor scrolls meaningfully
      if (pa > 0.35) setShowGuide(false);

      // Keep compact bottom-right Next Page button synced with current page
      const pages = getPageStops();
      const nextTarget = pages.find((p) => p.pos > smooth + vh * 0.35);
      const nextLbl = nextTarget ? nextTarget.label : 'Top';
      const isTop = !nextTarget;
      setNextNav((prev) => (prev.label === nextLbl && prev.isTop === isTop ? prev : { label: nextLbl, isTop }));
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      vs.pos += (vs.target - vs.pos) * (1 - Math.exp(-dt * 6.5));
      if (Math.abs(vs.target - vs.pos) < 0.05) vs.pos = vs.target;
      const rawScroll = reduced ? maxScroll : vs.pos;
      smooth = smooth < 0 ? rawScroll : smooth + (rawScroll - smooth) * (1 - Math.exp(-dt * 55));
      if (Math.abs(rawScroll - smooth) < 0.005) smooth = rawScroll;

      const t1 = A_LEN * vh;
      const tExit = (A_LEN + HERO_HOLD) * vh;
      const pa = clamp01(smooth / t1);
      const pHeroExit = clamp01((smooth - tExit) / (HERO_EXIT * vh));
      const sJourney = (smooth - jStart()) / vh;
      const scrub = pa * HOLD_FRAME;

      if (!heroState && pa >= 0.96) {
        heroState = true;
        setIsHero(true);
        tl.timeScale(1).play();
      } else if (heroState && pa < 0.85) {
        heroState = false;
        setIsHero(false);
        tl.timeScale(1.8).reverse();
      }

      if (reduced) {
        if (!heroState) {
          heroState = true;
          setIsHero(true);
        }
        tl.progress(1);
        playhead = FRAME_COUNT - 1;
      } else if (heroState) {
        playhead = Math.min(FRAME_COUNT - 1, Math.max(playhead, scrub) + dt * FPS);
      } else if (playhead > HOLD_FRAME + 0.05) {
        const diff = playhead - scrub;
        const speed = Math.max(FPS * REWIND, diff * 6.5);
        playhead = Math.max(scrub, playhead - dt * speed);
      } else {
        playhead = playhead + (scrub - playhead) * (1 - Math.exp(-dt * 50));
        if (Math.abs(scrub - playhead) < 0.001) playhead = scrub;
      }

      if (smooth > t1 * 0.9 && ld) ld.style.opacity = '0';

      (window as any).__sv = {
        pa,
        pa2: portalJourneyState.live.projects ? 1 : 0,
        pHeroExit,
        sJourney,
        u: portalJourneyState.journeyU,
        heroState,
        ready,
        stops: getStops(),
      };

      if (ready) {
        if (pHeroExit < 1) seq.draw(playhead);
        apply(pa, pHeroExit, sJourney);
        if (T.p > 0.98 && !railLive) {
          railLive = true;
          el.querySelector('.rail')?.classList.add('rail--live');
        }
      }
    };

    const onResize = () => layout();
    addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(heroEl);
    ro.observe(stageEl);

    const ld = loader.current;
    let mounted = true;
    const progressParts = { frames: 0, env3d: 0, media: 0, fonts: 0 };
    const emitRealProgress = () => {
      if (!mounted) return;
      const totalP =
        progressParts.frames * 0.42 +
        progressParts.env3d * 0.38 +
        progressParts.media * 0.14 +
        progressParts.fonts * 0.06;
      setLoadProgress(Math.min(1, Math.max(0, totalP)));
      if (ld) ld.style.transform = `scaleX(${totalP.toFixed(3)})`;
    };

    // 1. ALL Hero intro video frames (0..FRAME_COUNT) decoded before preloader dismisses
    const framesPromise = seq
      .load(
        0,
        FRAME_COUNT,
        (n) => {
          progressParts.frames = Math.min(1, n / Math.max(1, FRAME_COUNT));
          emitRealProgress();
        },
        8
      )
      .catch(() => {
        progressParts.frames = 1;
        emitRealProgress();
      });

    // 2. Preload & warm-parse ALL 3D environments, models & camera journey BEFORE opening site
    const GLB_ASSETS = [
      '/models/env/portfolio_laptop_environment.glb',
      '/models/env/portfolio_vr_environment.glb',
      '/models/env/portfolio_experience_environment.glb',
      '/models/env/portfolio_github_environment.glb',
      '/models/env/portfolio_contact_environment.glb',
      '/models/macbook.glb',
      '/models/oculus-quest-2.glb',
      '/models/gallery/PROJECTS_GALLERY_ENVIRONMENT.glb',
      '/models/gallery/PROJECT_DISPLAY_TEMPLATE.glb',
    ];
    const attachMeshoptLoader = (l: any) => l.setMeshoptDecoder(MeshoptDecoder);
    GLB_ASSETS.forEach((g) => {
      try { useGLTF.preload(g, true, true, attachMeshoptLoader); } catch { /* ignore */ }
    });

    const ENV_ASSETS = ['/models/env/portfolio_camera_journey_web.json', ...GLB_ASSETS];
    let envDone = 0;
    const env3dPromise = Promise.all(
      ENV_ASSETS.map((assetUrl) =>
        fetch(assetUrl, { cache: 'force-cache' })
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .catch(() => null)
          .finally(() => {
            envDone++;
            progressParts.env3d = Math.min(1, envDone / ENV_ASSETS.length);
            emitRealProgress();
          })
      )
    ).then(() => {
      progressParts.env3d = 1;
      emitRealProgress();
    });

    // 3. Preload & decode ALL images (bg, project covers, client logos, skill logos, experience logos)
    const mediaUrls = Array.from(
      new Set([
        '/bg.png',
        '/projects/ref-bg-floor.webp',
        ...DEFAULT_SITE_CONTENT.projects.slice(0, 8).map((p) => p.image),
        ...DEFAULT_SITE_CONTENT.clients.items.map((c) => c.logo),
        ...DEFAULT_SITE_CONTENT.skills.items.map((s) => s.logo),
        ...DEFAULT_SITE_CONTENT.about.milestones.map((m) => m.logo),
      ])
    ).filter(Boolean);

    let mediaDone = 0;
    const mediaPromise = Promise.all(
      mediaUrls.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            const finish = () => {
              mediaDone++;
              progressParts.media = Math.min(1, mediaDone / Math.max(1, mediaUrls.length));
              emitRealProgress();
              resolve();
            };
            img.onload = () => {
              if (typeof img.decode === 'function') img.decode().then(finish).catch(finish);
              else finish();
            };
            img.onerror = finish;
            img.src = src;
          })
      )
    ).then(() => {
      progressParts.media = 1;
      emitRealProgress();
    });

    // 4. Web fonts readiness (graceful fallback on timeout)
    const fontsPromise = Promise.race([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise<void>((r) => setTimeout(r, 3000)),
    ])
      .catch(() => {})
      .then(() => {
        progressParts.fonts = 1;
        emitRealProgress();
      });

    // Generous safety cap (60s) so ALL video frames + 3D worlds + images finish loading cleanly before opening
    const safetyCap = new Promise<void>((r) => setTimeout(r, 60000));

    Promise.race([Promise.all([framesPromise, env3dPromise, mediaPromise, fontsPromise]), safetyCap]).then(
      () => {
        if (!mounted) return;
        ready = true;
        layout();
        seq.draw(0);
        gsap.set(vidEl, { autoAlpha: 1 });
        setLoadProgress(1);
        setAssetsReady(true);
        (window as any).__heroReady = true;
        if (ld) gsap.to(ld, { autoAlpha: 0, duration: 0.4 });
      }
    );

    raf = requestAnimationFrame(tick);
    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      removeEventListener('wheel', onWheel);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove);
      removeEventListener('keydown', onKey);
      window.removeEventListener('portfolio-continue-vr', onContinueVr);
      document.removeEventListener('click', onDocClick);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      ro.disconnect();
      vs.tween?.kill();
      tl.kill();
    };
  }, []);

  return (
    <div ref={root} id="top">
      {!preloaderDone && (
        <SignaturePreloader
          progress={loadProgress}
          assetsReady={assetsReady}
          onComplete={() => setPreloaderDone(true)}
        />
      )}
      <div className="loader" ref={loader} style={{ display: 'none' }} />
      <div className="scroll-spacer" ref={spacer} aria-hidden="true" />
      <main className="hero">
        {/* The persistent 3D world lives underneath the Hero and is only uncovered when the Hero scrolls away */}
        <PortalJourney3D />
        <div className="bg-backdrop" ref={bg} />
        <div className="vid" ref={vid} aria-hidden="true">
          <canvas ref={canvas} className="vid__canvas" />
        </div>
        <HeroIntroOverlay onScrollClick={() => jumpRef.current(1)} />
        <div className="ui">
          <div className="stage">
            <Nav />
            <Rail />
            <HeroCopy />
            <Tagline />
            <ScrollHint />
          </div>
        </div>

        {/* Minimal bottom scroll cue while approaching the laptop exhibit */}
        <section ref={macSecRef} className="portal-stage-sec" aria-label="Laptop exhibit">
          <div className="portal-hud portal-hud--bottom-only">
            <div className="portal-hud__bottom">
              <div className="portal-hud__cue">
                <span>SCROLL TO MOVE FORWARD</span>
                <span className="portal-hud__track">
                  <span ref={macFillRef} className="portal-hud__fill" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Kinetic scroll-driven story beats while approaching the Laptop */}
        <LaptopStoryOverlay />

        {/* Minimal bottom scroll cue while circling the VR headset */}
        <section ref={vrSecRef} className="portal-stage-sec" aria-label="VR exhibit">
          <div className="portal-hud portal-hud--bottom-only">
            <div className="portal-hud__bottom">
              <div className="portal-hud__cue">
                <span>SCROLL TO ORBIT &amp; ENTER</span>
                <span className="portal-hud__track">
                  <span ref={vrFillRef} className="portal-hud__fill" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Kinetic scroll-driven invitation while orbiting the VR Headset */}
        <VrStoryOverlay />

        {/* Signature Calligraphy Story Beat while walking the Laptop -> VR Corridor */}
        <CorridorStoryOverlay />

        {/* World-anchored pages: placed on real 3D surfaces by the scene (laptop OLED, Experience Stations 01-03, contact wall) */}
        <div className="world-panel">
          <ProjectsSection />
        </div>
        <div className="world-panel">
          <ClientsSection />
        </div>
        <div className="world-panel">
          <SkillsSection />
        </div>
        <div className="world-panel">
          <AboutSection />
        </div>
        <div className="world-panel">
          <BehanceSection />
        </div>
        <div className="world-panel">
          <GitHubSection />
        </div>
        <div className="world-panel">
          <ContactSection />
        </div>

        {/* Right-Edge 6-Stop Journey Progress Indicator */}
        <nav className="journey-dots" aria-label="Portfolio journey stages">
          {['Hero', 'Laptop', 'Projects (68)', 'VR Headset', 'About & Skills', 'Contact'].map((label, i) => (
            <button
              key={label}
              type="button"
              className={`journey-dot ${activeDot === i ? 'journey-dot--active' : ''}`}
              aria-label={`Jump to ${label}`}
              title={label}
              onClick={() => jumpRef.current(i + 1)}
            />
          ))}
        </nav>

        {/* Cinematic Scroll / Swipe Guide (fades out once user starts exploring) */}
        {preloaderDone && showGuide && (
          <div className="scroll-guide-hud" aria-hidden="true">
            <span className="scroll-guide-hud__line scroll-guide-hud__line--l" />
            <span className="scroll-guide-hud__icon">
              <span className="scroll-guide-hud__wheel" />
            </span>
            <span className="scroll-guide-hud__text">
              <span className="scroll-guide-hud__desk">SCROLL TO EXPLORE · OR SKIP RIGHT</span>
              <span className="scroll-guide-hud__mob">SWIPE UP TO EXPLORE</span>
            </span>
            <span className="scroll-guide-hud__chevrons">
              <i />
              <i />
            </span>
            <span className="scroll-guide-hud__line scroll-guide-hud__line--r" />
          </div>
        )}

        {/* Minimal Architectural Bottom-Right Page Skip Control */}
        {preloaderDone && (
          <button
            type="button"
            className={`quick-skip ${nextNav.isTop ? 'is-top' : ''}`}
            onClick={() => nextPageRef.current()}
            aria-label={nextNav.isTop ? 'Back to top' : `Skip to ${nextNav.label}`}
          >
            <span className="quick-skip__bar" aria-hidden="true" />
            <span className="quick-skip__meta">
              <span className="quick-skip__k">{nextNav.isTop ? 'RESTART' : 'NEXT'}</span>
              <span className="quick-skip__v">{nextNav.isTop ? 'Top' : nextNav.label}</span>
            </span>
            <span className="quick-skip__ic" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none">
                {nextNav.isTop ? (
                  <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <path d="M6 2v8M2.5 6.5 6 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
            </span>
          </button>
        )}

      </main>
    </div>
  );
}
