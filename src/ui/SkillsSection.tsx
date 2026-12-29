import { LogoME } from './icons';
import { useSiteContent, type SkillItem } from '../data/siteContent';
import '../styles/skills.css';

function SkillTile({ tool }: { tool: SkillItem }) {
  return (
    <article className={`sk-tile sk-tile--${tool.accent}`}>
      <span className="sk-tile__rim" aria-hidden="true" />
      <span className="sk-tile__glow" aria-hidden="true" />
      <div className="sk-tile__icon-wrap">
        <img
          src={tool.logo}
          alt={tool.name}
          className={`sk-tile__icon ${tool.invert ? 'is-invert' : ''}`}
          loading="lazy"
          draggable={false}
        />
      </div>
      <span className="sk-tile__name">{tool.name}</span>
    </article>
  );
}

export function SkillsSection() {
  const { skills } = useSiteContent();
  const row1 = skills.items.slice(0, 6);
  const row2 = skills.items.slice(6, 12);
  const row3 = skills.items.slice(12);
  return (
    <section
      id="skills"
      className="exp-station skills-sec skills-ed"
      aria-label="My Skills and Tools"
    >
      {/* Matching Obsidian Studio Backdrop with Sweeping Cyan & Amber Curved Arcs */}
      <div className="skills-ed__bg" aria-hidden="true">
        <svg className="skills-ed__arcs" viewBox="0 0 1600 900" fill="none" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sk-arc-c" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1ce6ff" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#1ce6ff" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#04070c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sk-arc-a" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ff8a24" stopOpacity="0.72" />
              <stop offset="55%" stopColor="#ff8a24" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#04070c" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M -60 140 C 160 220, 260 410, 310 660" stroke="url(#sk-arc-c)" strokeWidth="2" />
          <path d="M -80 860 C 180 680, 420 710, 680 920" stroke="url(#sk-arc-c)" strokeWidth="1.4" />
          <path d="M 1660 60 C 1480 280, 1280 410, 1080 510" stroke="url(#sk-arc-a)" strokeWidth="1.8" />
          <path d="M 1680 620 C 1510 660, 1410 770, 1380 930" stroke="url(#sk-arc-a)" strokeWidth="2.2" />
          <path d="M 1340 -40 C 1180 180, 1020 260, 820 310" stroke="rgba(120,170,210,0.14)" strokeWidth="1" />
        </svg>
      </div>

      <div className="skills-ed__shell">
        {/* ROW 1: Editorial Navbar (Skills highlighted in amber) */}
        <header className="skills-ed__navbar">
          <div className="skills-ed__nav-left">
            <a className="skills-ed__logo" href="#top" aria-label="Mahmoud Essa — home">
              <LogoME />
            </a>
            <span className="skills-ed__divider" aria-hidden="true" />
            <nav className="skills-ed__nav" aria-label="Primary">
              <span className="skills-ed__nav-link skills-ed__nav-link--active">Skills</span>
              <a href="#projects" className="skills-ed__nav-link">Projects</a>
              <a href="#about" className="skills-ed__nav-link">About</a>
              <a href="#experience" className="skills-ed__nav-link">Experience</a>
              <a href="#contact" className="skills-ed__nav-link">Contact</a>
            </nav>
          </div>

          <a className="skills-ed__work-btn" href="#projects">
            <i className="skills-ed__diamond" aria-hidden="true" />
            <span>Explore My Work</span>
            <svg viewBox="0 0 16 12" fill="none" aria-hidden="true">
              <path d="M1 6h13.5M9.5 1.5 14.5 6l-5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </header>

        {/* ROW 2: Centered Editorial Title & Subtitle */}
        <div className="skills-ed__header">
          <div className="skills-ed__eyebrow">
            <span className="skills-ed__eyebrow-line skills-ed__eyebrow-line--l" aria-hidden="true" />
            <span>{skills.eyebrow}</span>
            <span className="skills-ed__eyebrow-line skills-ed__eyebrow-line--r" aria-hidden="true" />
          </div>
          <h2 className="skills-ed__title">
            {skills.titleLead} <span>{skills.titleAccent}</span>
          </h2>
          <p className="skills-ed__sub">{skills.subtitle}</p>
          <div className="skills-ed__rule" aria-hidden="true">
            <span className="skills-ed__rule-l" />
            <i className="skills-ed__rule-diamond" />
            <span className="skills-ed__rule-r" />
          </div>
        </div>

        {/* ROW 3: Exact 6 + 6 + N Chamfered Smoked-Glass Tool Grid */}
        <div className="skills-ed__grid-wrap">
          <div className="skills-ed__row skills-ed__row--6">
            {row1.map((tool, i) => (
              <SkillTile key={`${tool.name}-${i}`} tool={tool} />
            ))}
          </div>
          {row2.length > 0 && (
            <div className="skills-ed__row skills-ed__row--6">
              {row2.map((tool, i) => (
                <SkillTile key={`${tool.name}-${i}`} tool={tool} />
              ))}
            </div>
          )}
          {row3.length > 0 && (
            <div className="skills-ed__row skills-ed__row--2">
              {row3.map((tool, i) => (
                <SkillTile key={`${tool.name}-${i}`} tool={tool} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
