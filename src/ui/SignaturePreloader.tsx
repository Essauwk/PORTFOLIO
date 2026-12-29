import { useEffect, useRef, useState } from 'react';
import { reduceMotion } from '../lib/motion';
import '../styles/preloader.css';

interface SignaturePreloaderProps {
  /** Real loading progress in [0, 1] driven by actual website asset readiness */
  progress: number;
  /** True only when all critical initial assets have actually finished loading */
  assetsReady: boolean;
  /** Called once the preloader has completed its exit transition */
  onComplete: () => void;
}

/**
 * Custom calligraphic ME signature strokes modeled on a handwritten brush signature
 * (SignPainter HouseScript / Brittany Signature direction), matching the exact
 * sweeping slanted M + connected E geometry.
 *
 * ViewBox: 0 0 840 400
 */
const STROKE_M =
  'M 108 292 C 165 294, 212 246, 286 146 C 308 116, 314 114, 306 142 C 296 178, 284 214, 284 234 C 284 248, 298 242, 326 212 C 368 168, 412 118, 444 92 C 456 82, 460 88, 452 108 C 432 158, 404 234, 386 318';

const STROKE_E_TOP =
  'M 412 222 C 454 202, 476 164, 514 128 C 556 90, 616 74, 672 82';

const STROKE_E_MID =
  'M 442 204 C 492 188, 542 178, 594 174';

const STROKE_E_BOT =
  'M 484 188 C 456 226, 434 264, 444 282 C 454 298, 496 286, 558 264 C 618 242, 674 230, 738 238';

const ALL_STROKES = [
  { id: 'm', d: STROKE_M, weight: 0.50, color: 'url(#me-grad-m)' },
  { id: 'e-top', d: STROKE_E_TOP, weight: 0.18, color: 'url(#me-grad-e-top)' },
  { id: 'e-mid', d: STROKE_E_MID, weight: 0.10, color: 'url(#me-grad-e-mid)' },
  { id: 'e-bot', d: STROKE_E_BOT, weight: 0.22, color: 'url(#me-grad-e-bot)' },
] as const;

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  warm: boolean;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  warm: boolean;
  r: number;
}

export function SignaturePreloader({
  progress,
  assetsReady,
  onComplete,
}: SignaturePreloaderProps) {
  const [phase, setPhase] = useState<'loading' | 'illuminated' | 'exiting' | 'gone'>('loading');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const sparkHeadRef = useRef<SVGCircleElement>(null);
  const sparkHaloRef = useRef<SVGCircleElement>(null);

  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const auraRefs = useRef<(SVGPathElement | null)[]>([]);
  const midRefs = useRef<(SVGPathElement | null)[]>([]);
  const lengthsRef = useRef<number[]>([600, 300, 180, 360]);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const readyRef = useRef(false);
  const phaseRef = useRef<'loading' | 'illuminated' | 'exiting' | 'gone'>('loading');
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    targetProgressRef.current = Math.max(targetProgressRef.current, Math.min(1, Math.max(0, progress)));
  }, [progress]);

  useEffect(() => {
    readyRef.current = assetsReady;
    if (assetsReady) {
      targetProgressRef.current = 1;
    }
  }, [assetsReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const svg = svgRef.current;
    if (!canvas || !svg) return;

    const reduced = reduceMotion();

    // Measure exact SVG path lengths once
    ALL_STROKES.forEach((_, i) => {
      const p = pathRefs.current[i];
      if (!p) return;
      const len = p.getTotalLength();
      lengthsRef.current[i] = len;
      [p, auraRefs.current[i], midRefs.current[i]].forEach((el) => {
        if (!el) return;
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len}`;
      });
    });

    // Subtle constellation network + drifting particles on background canvas
    const ctx = canvas.getContext('2d');
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    // Build sparse outer-edge constellation nodes (keeps center clean for the ME signature)
    const nodes: NodePt[] = [];
    const NODE_COUNT = 54;
    for (let i = 0; i < NODE_COUNT; i++) {
      let x = Math.random() * vw;
      let y = Math.random() * vh;
      // Push most nodes subtly toward the periphery so the center stays pure & cinematic
      const dx = (x - vw * 0.5) / (vw * 0.5);
      const dy = (y - vh * 0.5) / (vh * 0.5);
      if (dx * dx + dy * dy < 0.22 && i % 3 !== 0) {
        const angle = Math.atan2(dy, dx);
        x = vw * 0.5 + Math.cos(angle) * vw * (0.28 + Math.random() * 0.22);
        y = vh * 0.5 + Math.sin(angle) * vh * (0.28 + Math.random() * 0.22);
      }
      nodes.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.14,
        r: 0.9 + Math.random() * 1.5,
        warm: i % 4 === 0,
        alpha: 0.28 + Math.random() * 0.55,
      });
    }

    // Fine background star specks
    const stars = Array.from({ length: 75 }, () => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      r: 0.5 + Math.random() * 0.9,
      warm: Math.random() < 0.28,
      a: 0.12 + Math.random() * 0.35,
    }));

    const sparks: Spark[] = [];
    let raf = 0;
    let lastT = performance.now();
    let holdTimer = 0;
    let exitTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;

      // Smoothly follow REAL loading progress (never exceeds real targetProgress!)
      const target = readyRef.current ? 1 : Math.min(0.94, targetProgressRef.current);
      const speed = readyRef.current ? 4.8 : 3.4;
      if (reduced) {
        smoothProgressRef.current = target;
      } else {
        smoothProgressRef.current += (target - smoothProgressRef.current) * (1 - Math.exp(-speed * dt));
        if (readyRef.current && 1 - smoothProgressRef.current < 0.004) {
          smoothProgressRef.current = 1;
        }
      }

      const p = smoothProgressRef.current;

      // Map overall progress [0..1] across the 4 calligraphic strokes sequentially
      let acc = 0;
      let tipX = -100;
      let tipY = -100;
      let tipWarm = false;

      for (let i = 0; i < ALL_STROKES.length; i++) {
        const w = ALL_STROKES[i].weight;
        const localP = Math.max(0, Math.min(1, (p - acc) / w));
        acc += w;

        const len = lengthsRef.current[i];
        const dashOffset = len * (1 - localP);
        const core = pathRefs.current[i];
        const aura = auraRefs.current[i];
        const mid = midRefs.current[i];
        if (core) core.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
        if (aura) aura.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
        if (mid) mid.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;

        if (core && localP > 0.002 && localP < 0.998) {
          const pt = core.getPointAtLength(len * localP);
          tipX = pt.x;
          tipY = pt.y;
          tipWarm = i >= 1;
        }
      }

      // Position traveling plasma spark head at the leading tip
      const head = sparkHeadRef.current;
      const halo = sparkHaloRef.current;
      if (head && halo) {
        if (tipX > 0 && p < 0.995) {
          head.setAttribute('cx', tipX.toFixed(1));
          head.setAttribute('cy', tipY.toFixed(1));
          head.style.opacity = '1';
          halo.setAttribute('cx', tipX.toFixed(1));
          halo.setAttribute('cy', tipY.toFixed(1));
          halo.style.opacity = '0.85';
          halo.setAttribute('fill', tipWarm ? 'url(#me-spark-warm)' : 'url(#me-spark-cyan)');

          // Emit subtle plasma particles in viewport coordinates
          if (!reduced && Math.random() < 0.55) {
            const rect = svg.getBoundingClientRect();
            const sx = rect.left + (tipX / 840) * rect.width;
            const sy = rect.top + (tipY / 400) * rect.height;
            sparks.push({
              x: sx,
              y: sy,
              vx: (Math.random() - 0.5) * 28,
              vy: (Math.random() - 0.5) * 28 - 8,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.45,
              warm: tipWarm || Math.random() < 0.25,
              r: 0.9 + Math.random() * 1.4,
            });
          }
        } else {
          head.style.opacity = '0';
          halo.style.opacity = '0';
        }
      }

      // Transition state machine once REAL assets are ready & fill reaches 100%
      if (readyRef.current && p >= 0.998) {
        if (phaseRef.current === 'loading') {
          phaseRef.current = 'illuminated';
          setPhase('illuminated');
        } else if (phaseRef.current === 'illuminated') {
          holdTimer += dt;
          if (holdTimer >= (reduced ? 0.12 : 0.42)) {
            phaseRef.current = 'exiting';
            setPhase('exiting');
          }
        } else if (phaseRef.current === 'exiting') {
          exitTimer += dt;
          if (exitTimer >= (reduced ? 0.15 : 0.78)) {
            phaseRef.current = 'gone';
            setPhase('gone');
            onCompleteRef.current();
            return;
          }
        }
      }

      // Draw subtle constellation network & plasma sparks on background canvas
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);

        // Star specks
        for (const s of stars) {
          ctx.fillStyle = s.warm
            ? `rgba(255, 168, 72, ${s.a})`
            : `rgba(110, 215, 255, ${s.a})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Update & draw constellation lines
        const maxDist = Math.min(vw, vh) * 0.24;
        const maxDistSq = maxDist * maxDist;
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          if (!reduced) {
            a.x += a.vx;
            a.y += a.vy;
            if (a.x < -20) a.x = vw + 20;
            if (a.x > vw + 20) a.x = -20;
            if (a.y < -20) a.y = vh + 20;
            if (a.y > vh + 20) a.y = -20;
          }
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < maxDistSq) {
              const t = 1 - Math.sqrt(dSq) / maxDist;
              const warmEdge = a.warm && b.warm;
              ctx.strokeStyle = warmEdge
                ? `rgba(255, 140, 48, ${(t * 0.16).toFixed(3)})`
                : `rgba(56, 178, 255, ${(t * 0.15).toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }

        // Draw constellation nodes
        for (const n of nodes) {
          ctx.fillStyle = n.warm
            ? `rgba(255, 152, 54, ${n.alpha})`
            : `rgba(74, 214, 255, ${n.alpha})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw traveling plasma sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          const a = 1 - sp.life / sp.maxLife;
          ctx.fillStyle = sp.warm
            ? `rgba(255, 172, 68, ${(a * 0.85).toFixed(3)})`
            : `rgba(92, 232, 255, ${(a * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * a, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className={`me-preloader me-preloader--${phase}`}
      aria-label="Loading portfolio"
      aria-busy={phase !== 'exiting'}
    >
      {/* Top & bottom obsidian aperture shutters — split open cleanly with ZERO fade-out */}
      <div className="me-preloader__shutter me-preloader__shutter--top" aria-hidden="true" />
      <div className="me-preloader__shutter me-preloader__shutter--bot" aria-hidden="true" />

      {/* Subtle dark-blue atmospheric nebula glow */}
      <div className="me-preloader__nebula" aria-hidden="true" />

      {/* Minimal constellation network & plasma particle canvas */}
      <canvas ref={canvasRef} className="me-preloader__canvas" aria-hidden="true" />

      {/* Centered Handwritten ME Signature — THE loading indicator itself */}
      <div className="me-preloader__stage">
        <svg
          ref={svgRef}
          className="me-preloader__svg"
          viewBox="0 0 840 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="ME Signature"
        >
          <defs>
            {/* Electric-blue to warm-orange gradients matching reference */}
            <linearGradient id="me-grad-m" x1="100" y1="290" x2="460" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="48%" stopColor="#26a9ff" />
              <stop offset="76%" stopColor="#8ce8ff" />
              <stop offset="90%" stopColor="#ff9a38" />
              <stop offset="100%" stopColor="#ff7418" />
            </linearGradient>

            <linearGradient id="me-grad-e-top" x1="410" y1="220" x2="672" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff8c28" />
              <stop offset="45%" stopColor="#ffb85c" />
              <stop offset="100%" stopColor="#ff6e14" />
            </linearGradient>

            <linearGradient id="me-grad-e-mid" x1="440" y1="204" x2="594" y2="174" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff9836" />
              <stop offset="55%" stopColor="#6be4ff" />
              <stop offset="100%" stopColor="#ff7e1f" />
            </linearGradient>

            <linearGradient id="me-grad-e-bot" x1="440" y1="280" x2="738" y2="238" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00d8ff" />
              <stop offset="32%" stopColor="#32b8ff" />
              <stop offset="68%" stopColor="#ff8e26" />
              <stop offset="100%" stopColor="#ff6810" />
            </linearGradient>

            <radialGradient id="me-spark-cyan" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="35%" stopColor="#4cecff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0088ff" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="me-spark-warm" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="38%" stopColor="#ffb44c" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#ff5e00" stopOpacity="0" />
            </radialGradient>

            <filter id="me-blur-aura" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="14" />
            </filter>

            <filter id="me-blur-mid" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>

          {/* 1. Initial subtle, delicate signature outline (visible at 0%) */}
          <g className="me-preloader__outline">
            {ALL_STROKES.map((s) => (
              <path
                key={`base-${s.id}`}
                d={s.d}
                stroke="rgba(120, 206, 255, 0.22)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 2. Soft wide luminous plasma aura (progressive stroke fill) */}
          <g filter="url(#me-blur-aura)" opacity="0.72">
            {ALL_STROKES.map((s, i) => (
              <path
                key={`aura-${s.id}`}
                ref={(el) => {
                  auraRefs.current[i] = el;
                }}
                d={s.d}
                stroke={s.color}
                strokeWidth="20"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 3. Mid electric energy body (progressive stroke fill) */}
          <g filter="url(#me-blur-mid)" opacity="0.92">
            {ALL_STROKES.map((s, i) => (
              <path
                key={`mid-${s.id}`}
                ref={(el) => {
                  midRefs.current[i] = el;
                }}
                d={s.d}
                stroke={s.color}
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 4. Razor-sharp illuminated calligraphy core (progressive stroke fill) */}
          <g className="me-preloader__core">
            {ALL_STROKES.map((s, i) => (
              <path
                key={`core-${s.id}`}
                ref={(el) => {
                  pathRefs.current[i] = el;
                }}
                d={s.d}
                stroke={s.color}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 5. Traveling plasma energy tip */}
          <circle ref={sparkHaloRef} r="22" fill="url(#me-spark-cyan)" opacity="0" />
          <circle ref={sparkHeadRef} r="4.2" fill="#ffffff" opacity="0" />
        </svg>
      </div>
    </div>
  );
}
