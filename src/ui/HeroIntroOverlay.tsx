import '../styles/intro-overlay.css';

interface HeroIntroOverlayProps {
  onScrollClick: () => void;
}

/**
 * Minimal futuristic HUD overlay for the initial 3D ME Crystal Cube intro frame.
 * Layered purely as HTML/SVG/CSS over the untouched existing 3D cube & platform,
 * fading out smoothly via CSS variable `--intro-ui` as the visitor begins scrolling.
 */
export function HeroIntroOverlay({ onScrollClick }: HeroIntroOverlayProps) {
  return (
    <div className="intro-hud" aria-label="Portfolio introduction">
      {/* Angular HUD Corner Lines (Top-Left, Top-Right, Bottom-Right) */}
      <svg
        className="intro-hud__corner intro-hud__corner--tl"
        viewBox="0 0 380 120"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ih-tl-main" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d8ff" stopOpacity="0.85" />
            <stop offset="58%" stopColor="#00c4ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#00c4ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ih-tl-sub" x1="40" y1="0" x2="290" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d8ff" stopOpacity="0.3" />
            <stop offset="55%" stopColor="#ff8a24" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ff8a24" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M 14 96 L 14 48 L 46 16 L 348 16" stroke="url(#ih-tl-main)" strokeWidth="1.2" />
        <path d="M 38 38 L 62 22 L 128 22 L 154 44 L 224 44 L 246 22 L 296 22" stroke="url(#ih-tl-sub)" strokeWidth="1" />
        <circle cx="90" cy="28" r="1.6" fill="#00e5ff" opacity="0.8" />
        <circle cx="102" cy="28" r="1.2" fill="#00e5ff" opacity="0.45" />
      </svg>

      <svg
        className="intro-hud__corner intro-hud__corner--tr"
        viewBox="0 0 340 160"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ih-tr-main" x1="0" y1="0" x2="330" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff8a24" stopOpacity="0" />
            <stop offset="55%" stopColor="#ff942e" stopOpacity="0.85" />
            <stop offset="88%" stopColor="#00d8ff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#00d8ff" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path d="M 28 16 L 292 16 L 324 48 L 324 102" stroke="url(#ih-tr-main)" strokeWidth="1.2" />
        <circle cx="324" cy="72" r="2" fill="#00e5ff" opacity="0.9" />
        <circle cx="324" cy="90" r="1.7" fill="#00e5ff" opacity="0.55" />
        <circle cx="324" cy="108" r="1.4" fill="#ff942e" opacity="0.65" />
        <circle cx="324" cy="126" r="1.2" fill="#00e5ff" opacity="0.35" />
      </svg>

      <svg
        className="intro-hud__corner intro-hud__corner--br"
        viewBox="0 0 360 110"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ih-br-main" x1="0" y1="90" x2="350" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d8ff" stopOpacity="0" />
            <stop offset="48%" stopColor="#00d8ff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path d="M 16 92 L 298 92 L 344 46 L 344 12" stroke="url(#ih-br-main)" strokeWidth="1.2" />
        <path d="M 110 82 L 290 82 L 332 40" stroke="rgba(0, 224, 255, 0.28)" strokeWidth="0.9" />
      </svg>

      {/* Left Side — Portfolio Introduction */}
      <div className="intro-hud__left">
        <p className="intro-hud__welcome">WELCOME TO MY</p>
        <span className="intro-hud__top-line" aria-hidden="true" />
        <h2 className="intro-hud__portfolio">
          PORTFOL<span className="intro-hud__accent">IO</span>
        </h2>
        <div className="intro-hud__divider" aria-hidden="true">
          <span className="intro-hud__divider-line" />
          <i className="intro-hud__diamond" />
          <span className="intro-hud__divider-line intro-hud__divider-line--r" />
        </div>
        <span className="intro-hud__sub-diamond" aria-hidden="true" />
      </div>

      {/* Right Side — Creative Statement */}
      <div className="intro-hud__right">
        <p className="intro-hud__pillars">
          <span>EXPLORE</span>
          <i className="intro-hud__dot" aria-hidden="true" />
          <span>DISCOVER</span>
          <i className="intro-hud__dot" aria-hidden="true" />
          <span>EXPERIENCE</span>
        </p>
        <div className="intro-hud__journey">
          <span className="intro-hud__cyan-line" aria-hidden="true" />
          <p className="intro-hud__journey-text">
            A <span className="intro-hud__accent">CREATIVE</span> JOURNEY
          </p>
          <span className="intro-hud__cyan-line intro-hud__cyan-line--r" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Center — Refined Scroll Indicator */}
      <button
        type="button"
        className="intro-hud__scroll"
        onClick={onScrollClick}
        aria-label="Scroll down to explore"
      >
        <span className="intro-hud__mouse" aria-hidden="true">
          <i className="intro-hud__wheel" />
        </span>
        <span className="intro-hud__scroll-label">SCROLL DOWN</span>
        <svg
          className="intro-hud__chevron"
          viewBox="0 0 18 11"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 2 2 L 9 8.5 L 16 2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
