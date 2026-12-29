import { emit, hero, type Accent } from '../lib/motion';

const items: { label: string; y: number; plus: boolean; accent: Accent }[] = [
  { label: 'Games', y: 289, plus: true, accent: 'cyan' },
  { label: 'Interactive', y: 320, plus: true, accent: 'cyan' },
  { label: 'VR / AR', y: 351, plus: true, accent: 'orange' },
  { label: 'Data', y: 382, plus: true, accent: 'cyan' },
  { label: 'Web', y: 413, plus: true, accent: 'orange' },
  { label: 'Software', y: 444, plus: true, accent: 'cyan' },
];

export function SideMenu() {
  return (
    <nav aria-label="Disciplines">
      <ul className="side">
        {items.map((it) => (
          <li key={it.label} data-enter="side" className={it.plus ? '' : 'no-plus'} style={{ top: `calc(${it.y} * var(--uy))` }}>
            <a href="#projects"
              onClick={() => { emit('select-project-category', it.label); }}
              onPointerEnter={() => { hero.accent = it.accent; hero.accentPulse = 1; }}
              onPointerLeave={() => { hero.accent = 'neutral'; }}>
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

import { useSiteContent } from '../data/siteContent';

export function Tagline() {
  const { hero } = useSiteContent();
  return (
    <>
      <p className="tagline" data-enter="fade">
        {hero.taglineLine1}
        <br />
        {hero.taglineLine2}
      </p>
      <span className="tagline__bar" data-enter="fade" aria-hidden="true" />
    </>
  );
}
