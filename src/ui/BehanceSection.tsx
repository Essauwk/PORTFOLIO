import { IconDownload, LogoME } from './icons';
import { useSiteContent } from '../data/siteContent';
import '../styles/behance.css';

export function BehanceSection() {
  const { behance, about } = useSiteContent();
  return (
    <section
      id="behance"
      className="exp-station behance-sec behance-ed"
      aria-label="Another Side of Mahmoud — Graphic Design Portfolio"
    >
      {/* Minimal Editorial Graphic Design Backdrop: Vector Pen Tool, Bezier Path & Crop Mark */}
      <div className="behance-ed__bg" aria-hidden="true">
        <svg
          className="behance-ed__art"
          viewBox="0 0 1600 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="bh-nib" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2c394d" stopOpacity="0.48" />
              <stop offset="60%" stopColor="#141c28" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#080d15" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="bh-cyan-line" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1ce6ff" stopOpacity="0.06" />
              <stop offset="60%" stopColor="#1ce6ff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#72f2ff" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="bh-amber-line" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff7420" stopOpacity="0.06" />
              <stop offset="55%" stopColor="#ff7420" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ffaa52" stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id="bh-soft" cx="72%" cy="54%" r="36%">
              <stop offset="0%" stopColor="#1a2638" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#03060b" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle ambient radial studio falloff */}
          <rect width="1600" height="900" fill="url(#bh-soft)" />

          {/* Faint editorial grid & diagonal drafting hairlines */}
          <line x1="1120" y1="0" x2="1120" y2="900" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          <line x1="1380" y1="0" x2="1380" y2="900" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          <line x1="780" y1="620" x2="1600" y2="620" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          <path d="M 1180 -20 C 1020 120, 960 280, 930 460" stroke="rgba(255,255,255,0.04)" strokeWidth="1.2" />

          {/* Delicate cyan & warm-orange edge sweeps on far right */}
          <path d="M 1340 248 L 1640 130" stroke="url(#bh-cyan-line)" strokeWidth="1.8" />
          <path d="M 1120 710 C 1320 650, 1440 460, 1650 395" stroke="url(#bh-amber-line)" strokeWidth="1.8" />

          {/* Floating understated Crop-Tool icon tile */}
          <g transform="translate(1312 195) rotate(8)">
            <rect
              x="0"
              y="0"
              width="106"
              height="106"
              rx="18"
              fill="rgba(16, 22, 32, 0.78)"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="1.2"
            />
            <path
              d="M36 28v44h44M28 36h44v44M36 72 72 36"
              stroke="rgba(206, 220, 236, 0.42)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Minimal Architectural Vector Pen Tool + Bezier Curve & Anchor Handles */}
          <g transform="translate(1130 490) rotate(9)">
            {/* Bezier curve arc */}
            <path
              d="M -210 -65 C -160 -210, 160 -210, 210 -65"
              stroke="rgba(186, 204, 224, 0.24)"
              strokeWidth="2"
              fill="none"
            />
            {/* Tangent handle line */}
            <line
              x1="-225"
              y1="-175"
              x2="225"
              y2="-175"
              stroke="rgba(186, 204, 224, 0.2)"
              strokeWidth="1.5"
            />
            {/* Square anchor & handle nodes */}
            <rect x="-236" y="-186" width="22" height="22" fill="#182230" stroke="rgba(206,222,240,0.34)" strokeWidth="1.5" />
            <rect x="214" y="-186" width="22" height="22" fill="#182230" stroke="rgba(206,222,240,0.34)" strokeWidth="1.5" />
            <rect x="-221" y="-76" width="22" height="22" fill="#182230" stroke="rgba(206,222,240,0.34)" strokeWidth="1.5" />
            <rect x="199" y="-76" width="22" height="22" fill="#182230" stroke="rgba(206,222,240,0.34)" strokeWidth="1.5" />
            <rect x="-12" y="-187" width="24" height="24" fill="#233042" stroke="rgba(220,234,250,0.52)" strokeWidth="1.6" />

            {/* Sculpted Pen Nib */}
            <path
              d="M 0 -142 L 88 26 L 56 122 L -56 122 L -88 26 Z"
              fill="url(#bh-nib)"
              stroke="rgba(206, 222, 240, 0.24)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Nib split & center breather hole */}
            <line x1="0" y1="-142" x2="0" y2="-16" stroke="rgba(206, 222, 240, 0.34)" strokeWidth="2.2" />
            <circle cx="0" cy="-2" r="15" fill="#090e17" stroke="rgba(206, 222, 240, 0.28)" strokeWidth="1.8" />
            {/* Pen collar & handle */}
            <rect
              x="-66"
              y="134"
              width="132"
              height="44"
              rx="4"
              fill="rgba(24, 33, 46, 0.62)"
              stroke="rgba(206, 222, 240, 0.2)"
              strokeWidth="1.5"
            />
            <rect
              x="-58"
              y="192"
              width="116"
              height="180"
              fill="rgba(14, 20, 30, 0.42)"
            />
          </g>
        </svg>
      </div>

      <div className="behance-ed__shell">
        {/* ROW 1: Consistent Editorial Navbar */}
        <header className="behance-ed__navbar">
          <div className="behance-ed__nav-left">
            <a className="behance-ed__logo" href="#top" aria-label="Mahmoud Essa — home">
              <LogoME />
            </a>
            <span className="behance-ed__divider" aria-hidden="true" />
            <nav className="behance-ed__nav" aria-label="Primary">
              <a href="#top" className="behance-ed__nav-link">Home</a>
              <a href="#skills" className="behance-ed__nav-link">Skills</a>
              <a href="#projects" className="behance-ed__nav-link">Projects</a>
              <span className="behance-ed__nav-link behance-ed__nav-link--active">About</span>
              <a href="#experience" className="behance-ed__nav-link">Experience</a>
              <a href="#contact" className="behance-ed__nav-link">Contact</a>
            </nav>
          </div>

          <a className="behance-ed__cv-btn" href={about.cvUrl} download>
            <i className="behance-ed__diamond" aria-hidden="true" />
            <span>Download CV</span>
            <IconDownload />
          </a>
        </header>

        {/* ROW 2: Minimal Creative Director Editorial Statement */}
        <main className="behance-ed__main">
          <div className="behance-ed__eyebrow">
            <span>{behance.eyebrow}</span>
            <span className="behance-ed__eyebrow-line" aria-hidden="true" />
          </div>

          <h2 className="behance-ed__title">
            <span className="behance-ed__title-top">{behance.titleTop}</span>
            <span className="behance-ed__title-name">{behance.titleName}</span>
          </h2>

          <div className="behance-ed__copy">
            <p className="behance-ed__lead">
              {behance.leadLine1}
              <br />
              {behance.leadLine2}
            </p>
            <p className="behance-ed__disciplines">{behance.disciplines}</p>
          </div>

          {/* 4 Refined Creative Tool Badges (Ps · Ai · Pr · Behance) */}
          <div className="behance-ed__tools" aria-label="Design tools and portfolio platform">
            <div className="behance-ed__tool" title="Adobe Photoshop">
              <img src="/logos/skills/photoshop.webp" alt="Photoshop" loading="lazy" />
            </div>
            <div className="behance-ed__tool" title="Adobe Illustrator">
              <img src="/logos/skills/illustrator.webp" alt="Illustrator" loading="lazy" />
            </div>
            <div className="behance-ed__tool" title="Adobe Premiere Pro">
              <img src="/logos/skills/premiere.webp" alt="Premiere Pro" loading="lazy" />
            </div>
            <a
              href={behance.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="behance-ed__tool behance-ed__tool--be"
              title="Behance Portfolio"
              aria-label="Behance"
            >
              <span>Bē</span>
            </a>
          </div>

          {/* Clean Premium Behance Portfolio CTA */}
          <div className="behance-ed__cta-wrap">
            <a
              href={behance.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="behance-ed__cta"
            >
              <span>{behance.ctaLabel}</span>
              <svg viewBox="0 0 15 15" fill="none" aria-hidden="true">
                <rect x="2" y="4" width="9" height="9" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
                <path d="M7.5 7.5 13 2M9 2h4v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </main>

        {/* ROW 3: Editorial Footer */}
        <footer className="behance-ed__footer">
          <span className="behance-ed__footer-label">{behance.footerLabel}</span>
          <span className="behance-ed__footer-line" aria-hidden="true" />
          <span className="behance-ed__footer-marks" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </footer>
      </div>
    </section>
  );
}
