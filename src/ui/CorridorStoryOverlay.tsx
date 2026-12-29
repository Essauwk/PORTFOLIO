import { useEffect, useRef } from 'react';
import { portalJourneyState } from '../scene/PortalJourney3D';
import { useSiteContent } from '../data/siteContent';
import '../styles/corridor-story.css';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// Overshoot spring curve (Apple keynote pop-up feel)
const backOut = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// Beat 1 — Typewriter (split into normal prefix + cyan highlight suffix)
const B1_PREFIX = "BEHIND EVERY CREATION, THERE'S A MIND THAT ";
const B1_ACCENT = 'THINKS DIFFERENTLY.';
const B1_TOTAL = B1_PREFIX.length + B1_ACCENT.length;

// Beat 4 — Decode / Scramble target strings
const B4_LINE1 = 'FROM INDIVIDUAL IDEAS TO';
const B4_LINE2_PRE = 'COLLABORATIONS WITH ';
const B4_LINE2_ACC = 'GLOBAL BRANDS.';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#';

function decodeText(target: string, progress: number, seedOffset: number): string {
  const p = clamp01(progress);
  const len = target.length;
  const locked = Math.floor(p * len);
  let out = '';
  for (let i = 0; i < len; i++) {
    const ch = target[i];
    if (ch === ' ' || ch === '.' || ch === ',') {
      out += ch;
    } else if (i < locked) {
      out += ch;
    } else if (i < locked + 4 && p > 0.01) {
      const idx = Math.abs(Math.floor(p * 65) + i * 7 + seedOffset) % GLYPHS.length;
      out += GLYPHS[idx];
    } else {
      out += '\u00A0';
    }
  }
  return out;
}

/**
 * 5-beat kinetic typography narrative suspended in the 3D VR corridor (WP3 -> WP6).
 * Each beat uses a distinct scroll-driven motion choreography:
 *   1. Live Scroll Typewriter + Laser Caret (left)
 *   2. Apple MacBook Keynote 3D Spring Pop-Up (right)
 *   3. Kinetic Split-Mask Cinema Reveal + Hairline Slice (left)
 *   4. Cyber Glyph Scramble-Decode + Tracking Snap (right)
 *   5. Centered 3D Spatial Cascade Finale (center, framing the VR headset)
 */
export function CorridorStoryOverlay() {
  const { corridorStory } = useSiteContent();
  const storyRef = useRef(corridorStory);
  storyRef.current = corridorStory;
  const wrapRef = useRef<HTMLDivElement>(null);

  // Beat 1 refs (Typewriter)
  const b1Ref = useRef<HTMLDivElement>(null);
  const b1PreRef = useRef<HTMLSpanElement>(null);
  const b1AccRef = useRef<HTMLSpanElement>(null);
  const b1CaretRef = useRef<HTMLSpanElement>(null);

  // Beat 2 refs (MacBook Pop-Up)
  const b2Ref = useRef<HTMLDivElement>(null);
  const b2L1Ref = useRef<HTMLDivElement>(null);
  const b2L2Ref = useRef<HTMLDivElement>(null);

  // Beat 3 refs (Split-Mask Cinema Reveal)
  const b3Ref = useRef<HTMLDivElement>(null);
  const b3TopRef = useRef<HTMLSpanElement>(null);
  const b3BarRef = useRef<HTMLSpanElement>(null);
  const b3BotRef = useRef<HTMLSpanElement>(null);

  // Beat 4 refs (Scramble Decode + Tracking Snap)
  const b4Ref = useRef<HTMLDivElement>(null);
  const b4L1Ref = useRef<HTMLDivElement>(null);
  const b4L2PreRef = useRef<HTMLSpanElement>(null);
  const b4L2AccRef = useRef<HTMLSpanElement>(null);

  // Beat 5 refs (Centered 3D Spatial Finale)
  const b5Ref = useRef<HTMLDivElement>(null);
  const b5PartRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const wrap = wrapRef.current;
      if (!wrap) return;

      const p = portalJourneyState.corridorProgress;
      const active = portalJourneyState.active && p > 0.02 && p < 0.98;
      if (!active) {
        if (wrap.style.visibility !== 'hidden') {
          wrap.style.visibility = 'hidden';
          wrap.style.opacity = '0';
        }
        return;
      }

      wrap.style.visibility = 'visible';
      wrap.style.opacity = '1';

      const span = clamp01((p - 0.04) / 0.92);
      const seg = 0.2; // 5 beats

      // ================================================================
      // BEAT 1: LIVE SCROLL TYPEWRITER + LASER CARET (left)
      // ================================================================
      if (b1Ref.current) {
        const local = (span - 0 * seg) / seg;
        if (local <= -0.02 || local >= 1.04) {
          b1Ref.current.style.visibility = 'hidden';
          b1Ref.current.style.opacity = '0';
        } else {
          const fadeIn = smoothstep(0.0, 0.12, local);
          const fadeOut = 1 - smoothstep(0.76, 1.0, local);
          const vis = fadeIn * fadeOut;

          // Progressive character reveal across local [0.04..0.58]
          const b1Pre = storyRef.current.beat1Prefix;
          const b1Acc = storyRef.current.beat1Accent;
          const b1Total = b1Pre.length + b1Acc.length;
          const typeT = clamp01((local - 0.04) / 0.54);
          const chars = Math.round(typeT * b1Total);
          if (b1PreRef.current) {
            b1PreRef.current.textContent = b1Pre.slice(0, Math.min(chars, b1Pre.length));
          }
          if (b1AccRef.current) {
            const accChars = Math.max(0, chars - b1Pre.length);
            b1AccRef.current.textContent = b1Acc.slice(0, accChars);
          }
          if (b1CaretRef.current) {
            b1CaretRef.current.style.opacity = typeT > 0.01 && local < 0.85 ? '1' : '0';
          }

          const exitZ = smoothstep(0.76, 1.0, local);
          const scale = 0.96 + exitZ * 0.14;
          const xExit = -exitZ * 36;
          b1Ref.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
          b1Ref.current.style.opacity = vis.toFixed(3);
          b1Ref.current.style.transform = `translate3d(${xExit.toFixed(1)}px, 0, 0) scale(${scale.toFixed(4)}) rotateY(10deg)`;
        }
      }

      // ================================================================
      // BEAT 2: APPLE MACBOOK KEYNOTE 3D SPRING POP-UP (right)
      // ================================================================
      if (b2Ref.current) {
        const local = (span - 1 * seg) / seg;
        if (local <= -0.02 || local >= 1.04) {
          b2Ref.current.style.visibility = 'hidden';
          b2Ref.current.style.opacity = '0';
        } else {
          const fadeOut = 1 - smoothstep(0.75, 1.0, local);
          const pop1 = clamp01((local - 0.02) / 0.28);
          const pop2 = clamp01((local - 0.22) / 0.28);
          const s1 = 0.42 + backOut(pop1) * 0.58;
          const s2 = 0.42 + backOut(pop2) * 0.58;
          const blur1 = (1 - smoothstep(0.0, 0.75, pop1)) * 14;
          const blur2 = (1 - smoothstep(0.0, 0.75, pop2)) * 14;
          const rx1 = (1 - smoothstep(0, 1, pop1)) * 26;
          const rx2 = (1 - smoothstep(0, 1, pop2)) * 26;

          if (b2L1Ref.current) {
            b2L1Ref.current.style.opacity = (smoothstep(0, 0.45, pop1) * fadeOut).toFixed(3);
            b2L1Ref.current.style.transform = `scale(${s1.toFixed(4)}) rotateX(${rx1.toFixed(1)}deg)`;
            b2L1Ref.current.style.filter = blur1 > 0.2 ? `blur(${blur1.toFixed(1)}px)` : 'none';
          }
          if (b2L2Ref.current) {
            b2L2Ref.current.style.opacity = (smoothstep(0, 0.45, pop2) * fadeOut).toFixed(3);
            b2L2Ref.current.style.transform = `scale(${s2.toFixed(4)}) rotateX(${rx2.toFixed(1)}deg)`;
            b2L2Ref.current.style.filter = blur2 > 0.2 ? `blur(${blur2.toFixed(1)}px)` : 'none';
          }

          const exitZ = smoothstep(0.75, 1.0, local);
          b2Ref.current.style.visibility = fadeOut > 0.01 ? 'visible' : 'hidden';
          b2Ref.current.style.opacity = '1';
          b2Ref.current.style.transform = `translate3d(${(exitZ * 44).toFixed(1)}px, 0, 0) scale(${(1 + exitZ * 0.16).toFixed(4)}) rotateY(-10deg)`;
        }
      }

      // ================================================================
      // BEAT 3: KINETIC SPLIT-MASK CINEMA REVEAL + HAIRLINE SLICE (left)
      // ================================================================
      if (b3Ref.current) {
        const local = (span - 2 * seg) / seg;
        if (local <= -0.02 || local >= 1.04) {
          b3Ref.current.style.visibility = 'hidden';
          b3Ref.current.style.opacity = '0';
        } else {
          const barT = smoothstep(0.0, 0.22, local);
          const topT = smoothstep(0.12, 0.44, local);
          const botT = smoothstep(0.24, 0.56, local);
          const fadeOut = 1 - smoothstep(0.76, 1.0, local);

          if (b3BarRef.current) {
            b3BarRef.current.style.transform = `scaleX(${barT.toFixed(4)})`;
            b3BarRef.current.style.opacity = (barT * fadeOut).toFixed(3);
          }
          if (b3TopRef.current) {
            const yTop = (1 - topT) * 115;
            b3TopRef.current.style.transform = `translate3d(0, ${yTop.toFixed(1)}%, 0)`;
            b3TopRef.current.style.opacity = (topT * fadeOut).toFixed(3);
          }
          if (b3BotRef.current) {
            const yBot = -(1 - botT) * 115;
            b3BotRef.current.style.transform = `translate3d(0, ${yBot.toFixed(1)}%, 0)`;
            b3BotRef.current.style.opacity = (botT * fadeOut).toFixed(3);
          }

          const exitZ = smoothstep(0.76, 1.0, local);
          b3Ref.current.style.visibility = fadeOut > 0.01 ? 'visible' : 'hidden';
          b3Ref.current.style.opacity = '1';
          b3Ref.current.style.transform = `translate3d(${(-exitZ * 38).toFixed(1)}px, 0, 0) scale(${(0.98 + exitZ * 0.14).toFixed(4)}) rotateY(10deg)`;
        }
      }

      // ================================================================
      // BEAT 4: CYBER GLYPH SCRAMBLE-DECODE + TRACKING SNAP (right)
      // ================================================================
      if (b4Ref.current) {
        const local = (span - 3 * seg) / seg;
        if (local <= -0.02 || local >= 1.04) {
          b4Ref.current.style.visibility = 'hidden';
          b4Ref.current.style.opacity = '0';
        } else {
          const fadeIn = smoothstep(0.0, 0.16, local);
          const fadeOut = 1 - smoothstep(0.76, 1.0, local);
          const vis = fadeIn * fadeOut;

          const dec1 = clamp01((local - 0.02) / 0.34);
          const dec2 = clamp01((local - 0.22) / 0.36);

          if (b4L1Ref.current) {
            b4L1Ref.current.textContent = decodeText(storyRef.current.beat4Line1, dec1, 3);
            const track = 0.28 - smoothstep(0, 1, dec1) * 0.2;
            b4L1Ref.current.style.letterSpacing = `${track.toFixed(3)}em`;
          }
          if (b4L2PreRef.current) {
            b4L2PreRef.current.textContent = decodeText(storyRef.current.beat4Line2Pre, dec2 * 1.35, 11);
          }
          if (b4L2AccRef.current) {
            b4L2AccRef.current.textContent = decodeText(
              storyRef.current.beat4Line2Acc,
              clamp01((dec2 - 0.35) / 0.65),
              23
            );
          }

          const exitZ = smoothstep(0.76, 1.0, local);
          b4Ref.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
          b4Ref.current.style.opacity = vis.toFixed(3);
          b4Ref.current.style.transform = `translate3d(${(exitZ * 40).toFixed(1)}px, 0, 0) scale(${(0.96 + exitZ * 0.14).toFixed(4)}) rotateY(-10deg)`;
        }
      }

      // ================================================================
      // BEAT 5: CENTERED 3D SPATIAL CASCADE FINALE (framing VR headset)
      // ================================================================
      if (b5Ref.current) {
        const local = (span - 4 * seg) / seg;
        if (local <= -0.02 || local >= 1.06) {
          b5Ref.current.style.visibility = 'hidden';
          b5Ref.current.style.opacity = '0';
        } else {
          const fadeOut = 1 - smoothstep(0.78, 1.02, local);
          const starts = [0.0, 0.12, 0.24, 0.36, 0.48];
          for (let i = 0; i < starts.length; i++) {
            const el = b5PartRefs.current[i];
            if (!el) continue;
            const t = clamp01((local - starts[i]) / 0.24);
            const ease = smoothstep(0, 1, t);
            const y = (1 - ease) * 34;
            const rx = (1 - ease) * -28;
            const sc = 0.86 + backOut(t) * 0.14;
            const blur = (1 - ease) * 9;
            el.style.opacity = (ease * fadeOut).toFixed(3);
            el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(1)}deg)`;
            el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
          }

          const exitZ = smoothstep(0.78, 1.02, local);
          b5Ref.current.style.visibility = fadeOut > 0.01 ? 'visible' : 'hidden';
          b5Ref.current.style.opacity = '1';
          b5Ref.current.style.transform = `translate3d(-50%, ${(-exitZ * 26).toFixed(1)}px, 0) scale(${(1 + exitZ * 0.22).toFixed(4)})`;
        }
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={wrapRef} className="corridor-story" aria-hidden="true">
      {/* BEAT 1 — Live Scroll Typewriter + Laser Caret (Left) */}
      <div ref={b1Ref} className="cs-beat cs-beat--left cs-b1">
        <p className="cs-b1__text">
          <span ref={b1PreRef} className="cs-b1__pre" />
          <span ref={b1AccRef} className="cs-b1__acc" />
          <span ref={b1CaretRef} className="cs-b1__caret" />
        </p>
      </div>

      {/* BEAT 2 — Apple MacBook Keynote 3D Spring Pop-Up (Right) */}
      <div ref={b2Ref} className="cs-beat cs-beat--right cs-b2">
        <div ref={b2L1Ref} className="cs-b2__line cs-b2__line--1">
          {corridorStory.beat2Line1Lead}<span className="cs-cyan">{corridorStory.beat2Line1Accent}</span>
        </div>
        <div ref={b2L2Ref} className="cs-b2__line cs-b2__line--2">
          {corridorStory.beat2Line2Lead}<span className="cs-amber">{corridorStory.beat2Line2Accent}</span>
        </div>
      </div>

      {/* BEAT 3 — Kinetic Split-Mask Cinema Reveal (Left) */}
      <div ref={b3Ref} className="cs-beat cs-beat--left cs-b3">
        <div className="cs-b3__mask">
          <span ref={b3TopRef} className="cs-b3__line cs-b3__line--top">
            {corridorStory.beat3TopLead}<span className="cs-cyan">{corridorStory.beat3TopAccent}</span>
          </span>
        </div>
        <span ref={b3BarRef} className="cs-b3__bar" />
        <div className="cs-b3__mask">
          <span ref={b3BotRef} className="cs-b3__line cs-b3__line--bot">
            {corridorStory.beat3BotLead}<span className="cs-amber">{corridorStory.beat3BotAccent}</span>
          </span>
        </div>
      </div>

      {/* BEAT 4 — Cyber Glyph Scramble-Decode + Tracking Snap (Right) */}
      <div ref={b4Ref} className="cs-beat cs-beat--right cs-b4">
        <div ref={b4L1Ref} className="cs-b4__l1" />
        <div className="cs-b4__l2">
          <span ref={b4L2PreRef} className="cs-b4__pre" />
          <span ref={b4L2AccRef} className="cs-b4__acc" />
        </div>
      </div>

      {/* BEAT 5 — Centered 3D Spatial Cascade Finale (Center) */}
      <div ref={b5Ref} className="cs-beat cs-beat--center cs-b5">
        <div className="cs-b5__row">
          <span
            ref={(el) => {
              b5PartRefs.current[0] = el;
            }}
            className="cs-b5__tag"
          >
            {corridorStory.beat5Tag}
          </span>
        </div>
        <div className="cs-b5__row cs-b5__row--main">
          <span
            ref={(el) => {
              b5PartRefs.current[1] = el;
            }}
            className="cs-b5__chunk"
          >
            {corridorStory.beat5Chunk1Lead}<em className="cs-cyan">{corridorStory.beat5Chunk1Accent}</em>
          </span>
          <span
            ref={(el) => {
              b5PartRefs.current[2] = el;
            }}
            className="cs-b5__chunk"
          >
            {corridorStory.beat5Chunk2Lead}<em className="cs-amber">{corridorStory.beat5Chunk2Accent}</em>
          </span>
        </div>
        <div className="cs-b5__row cs-b5__row--main">
          <span
            ref={(el) => {
              b5PartRefs.current[3] = el;
            }}
            className="cs-b5__chunk"
          >
            {corridorStory.beat5Chunk3}
          </span>
          <span
            ref={(el) => {
              b5PartRefs.current[4] = el;
            }}
            className="cs-b5__chunk cs-b5__chunk--finale"
          >
            {corridorStory.beat5Chunk4}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * 2-beat kinetic typography narrative while walking through the Laptop Approach Hall
 * (between exiting the Hero and entering the MacBook Pro screen).
 *   1. Left: Kinetic Split-Mask Cinema Reveal — "Ideas are just the beginning."
 *   2. Right: Apple MacBook Keynote 3D Spring Pop-Up —
 *      "Explore the experiences I've designed, developed, and brought to life."
 */
export function LaptopStoryOverlay() {
  const { laptopStory } = useSiteContent();
  const wrapRef = useRef<HTMLDivElement>(null);

  // Beat 1 refs (Left: Split-Mask + Laser Bar)
  const l1Ref = useRef<HTMLDivElement>(null);
  const l1TopRef = useRef<HTMLSpanElement>(null);
  const l1BarRef = useRef<HTMLSpanElement>(null);
  const l1BotRef = useRef<HTMLSpanElement>(null);

  // Beat 2 refs (Right: 3D Spring Pop-Up, 3 stacked lines)
  const l2Ref = useRef<HTMLDivElement>(null);
  const l2LinesRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const wrap = wrapRef.current;
      if (!wrap) return;

      const p = portalJourneyState.laptopProgress;
      const active = portalJourneyState.active && p > 0.01 && p < 0.99;
      if (!active) {
        if (wrap.style.visibility !== 'hidden') {
          wrap.style.visibility = 'hidden';
          wrap.style.opacity = '0';
        }
        return;
      }

      wrap.style.visibility = 'visible';
      wrap.style.opacity = '1';

      // BEAT 1: p in [0.02 .. 0.54]
      if (l1Ref.current) {
        const local = (p - 0.02) / 0.52;
        if (local <= -0.02 || local >= 1.04) {
          l1Ref.current.style.visibility = 'hidden';
          l1Ref.current.style.opacity = '0';
        } else {
          const barT = smoothstep(0.0, 0.24, local);
          const topT = smoothstep(0.08, 0.42, local);
          const botT = smoothstep(0.2, 0.54, local);
          const fadeOut = 1 - smoothstep(0.74, 1.0, local);

          if (l1BarRef.current) {
            l1BarRef.current.style.transform = `scaleX(${barT.toFixed(4)})`;
            l1BarRef.current.style.opacity = (barT * fadeOut).toFixed(3);
          }
          if (l1TopRef.current) {
            const yTop = (1 - topT) * 115;
            l1TopRef.current.style.transform = `translate3d(0, ${yTop.toFixed(1)}%, 0)`;
            l1TopRef.current.style.opacity = (topT * fadeOut).toFixed(3);
          }
          if (l1BotRef.current) {
            const yBot = -(1 - botT) * 115;
            l1BotRef.current.style.transform = `translate3d(0, ${yBot.toFixed(1)}%, 0)`;
            l1BotRef.current.style.opacity = (botT * fadeOut).toFixed(3);
          }

          const exitZ = smoothstep(0.74, 1.0, local);
          l1Ref.current.style.visibility = fadeOut > 0.01 ? 'visible' : 'hidden';
          l1Ref.current.style.opacity = '1';
          l1Ref.current.style.transform = `translate3d(${(-exitZ * 42).toFixed(1)}px, 0, 0) scale(${(0.98 + exitZ * 0.16).toFixed(4)}) rotateY(10deg)`;
        }
      }

      // BEAT 2: p in [0.46 .. 0.98]
      if (l2Ref.current) {
        const local = (p - 0.46) / 0.52;
        if (local <= -0.02 || local >= 1.04) {
          l2Ref.current.style.visibility = 'hidden';
          l2Ref.current.style.opacity = '0';
        } else {
          const fadeOut = 1 - smoothstep(0.76, 1.0, local);
          const starts = [0.02, 0.16, 0.3];
          for (let i = 0; i < starts.length; i++) {
            const el = l2LinesRef.current[i];
            if (!el) continue;
            const pop = clamp01((local - starts[i]) / 0.28);
            const sc = 0.46 + backOut(pop) * 0.54;
            const blur = (1 - smoothstep(0.0, 0.72, pop)) * 14;
            const rx = (1 - smoothstep(0, 1, pop)) * 24;
            el.style.opacity = (smoothstep(0, 0.45, pop) * fadeOut).toFixed(3);
            el.style.transform = `scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(1)}deg)`;
            el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
          }

          const exitZ = smoothstep(0.76, 1.0, local);
          l2Ref.current.style.visibility = fadeOut > 0.01 ? 'visible' : 'hidden';
          l2Ref.current.style.opacity = '1';
          l2Ref.current.style.transform = `translate3d(${(exitZ * 46).toFixed(1)}px, 0, 0) scale(${(1 + exitZ * 0.18).toFixed(4)}) rotateY(-10deg)`;
        }
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={wrapRef} className="corridor-story" aria-hidden="true">
      {/* BEAT 1 — Left: Kinetic Split-Mask Cinema Reveal */}
      <div ref={l1Ref} className="cs-beat cs-beat--left cs-lap1">
        <div className="cs-lap1__mask">
          <span ref={l1TopRef} className="cs-lap1__line">
            {laptopStory.beat1Top}
          </span>
        </div>
        <span ref={l1BarRef} className="cs-lap1__bar" />
        <div className="cs-lap1__mask">
          <span ref={l1BotRef} className="cs-lap1__line">
            {laptopStory.beat1BottomLead}<span className="cs-cyan">{laptopStory.beat1BottomAccent}</span>
          </span>
        </div>
      </div>

      {/* BEAT 2 — Right: Apple Keynote 3D Spring Pop-Up */}
      <div ref={l2Ref} className="cs-beat cs-beat--right cs-lap2">
        <div
          ref={(el) => {
            l2LinesRef.current[0] = el;
          }}
          className="cs-lap2__line"
        >
          {laptopStory.beat2Line1Lead}<span className="cs-cyan">{laptopStory.beat2Line1Accent}</span>
        </div>
        <div
          ref={(el) => {
            l2LinesRef.current[1] = el;
          }}
          className="cs-lap2__line"
        >
          {laptopStory.beat2Line2}
        </div>
        <div
          ref={(el) => {
            l2LinesRef.current[2] = el;
          }}
          className="cs-lap2__line"
        >
          {laptopStory.beat2Line3Lead}<span className="cs-amber">{laptopStory.beat2Line3Accent}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Kinetic scroll-driven invitation while orbiting the Oculus Quest 2 (WP6 -> WP11):
 * "Step Inside My World — Explore the Experience, Skills, and Collaborations Behind Every Creation."
 */
export function VrStoryOverlay() {
  const { vrStory } = useSiteContent();
  const wrapRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const sub1Ref = useRef<HTMLSpanElement>(null);
  const sub2Ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const wrap = wrapRef.current;
      const box = boxRef.current;
      if (!wrap || !box) return;

      const p = portalJourneyState.vrProgress;
      const active = portalJourneyState.active && p > 0.01 && p < 0.96;
      if (!active) {
        if (wrap.style.visibility !== 'hidden') {
          wrap.style.visibility = 'hidden';
          wrap.style.opacity = '0';
        }
        return;
      }

      wrap.style.visibility = 'visible';
      wrap.style.opacity = '1';

      // Smooth reveal across [0.02..0.38], hold crisp while orbiting [0.38..0.76], glide out before lens entry [0.76..0.95]
      const fadeOut = 1 - smoothstep(0.76, 0.95, p);
      const topT = smoothstep(0.02, 0.22, p);
      const barT = smoothstep(0.08, 0.28, p);
      const s1T = smoothstep(0.16, 0.36, p);
      const s2T = smoothstep(0.24, 0.44, p);

      if (topRef.current) {
        topRef.current.style.transform = `translate3d(0, ${((1 - topT) * 110).toFixed(1)}%, 0)`;
        topRef.current.style.opacity = (topT * fadeOut).toFixed(3);
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${barT.toFixed(4)})`;
        barRef.current.style.opacity = (barT * fadeOut).toFixed(3);
      }
      if (sub1Ref.current) {
        const blur = (1 - s1T) * 10;
        sub1Ref.current.style.transform = `translate3d(0, ${((1 - s1T) * 18).toFixed(1)}px, 0)`;
        sub1Ref.current.style.opacity = (s1T * fadeOut).toFixed(3);
        sub1Ref.current.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      }
      if (sub2Ref.current) {
        const blur = (1 - s2T) * 10;
        sub2Ref.current.style.transform = `translate3d(0, ${((1 - s2T) * 18).toFixed(1)}px, 0)`;
        sub2Ref.current.style.opacity = (s2T * fadeOut).toFixed(3);
        sub2Ref.current.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      }

      const exitZ = smoothstep(0.76, 0.95, p);
      box.style.visibility = fadeOut > 0.01 ? 'visible' : 'hidden';
      box.style.opacity = '1';
      box.style.transform = `translate3d(${(-exitZ * 34).toFixed(1)}px, 0, 0) scale(${(1 + exitZ * 0.1).toFixed(4)})`;
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={wrapRef} className="corridor-story" aria-hidden="true">
      <div ref={boxRef} className="cs-vr">
        <div className="cs-vr__mask">
          <span ref={topRef} className="cs-vr__title">
            {vrStory.titleLead}<span className="cs-cyan">{vrStory.titleAccent}</span>
          </span>
        </div>
        <span ref={barRef} className="cs-vr__bar" />
        <p className="cs-vr__sub">
          <span ref={sub1Ref} className="cs-vr__sub-line">
            {vrStory.subLine1}
          </span>
          <span ref={sub2Ref} className="cs-vr__sub-line">
            <span className="cs-amber">{vrStory.subLine2Accent}</span>
          </span>
        </p>
      </div>
    </div>
  );
}
