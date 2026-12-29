import { useEffect, useState } from 'react';
import { IconArrow, IconMail } from './icons';
import { useSiteContent } from '../data/siteContent';

const chars = (s: string, cls = '') =>
  [...s].map((c, i) => <span key={i} className={`ch ${cls}`} data-ch aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>);

export function HeroCopy() {
  const { hero } = useSiteContent();
  const roles = hero.roles.length > 0 ? hero.roles : ['Software Engineer'];
  const [roleIdx, setRoleIdx] = useState(0);
  const [text, setText] = useState(roles[0]);
  const [phase, setPhase] = useState<'hold' | 'delete' | 'type'>('hold');

  useEffect(() => {
    const safeIdx = roleIdx % roles.length;
    const full = roles[safeIdx];
    const isPrimary = safeIdx === 0;
    let timer: number;

    if (phase === 'hold') {
      // Hold primary role noticeably longer; cycle remaining roles briskly
      timer = window.setTimeout(() => setPhase('delete'), isPrimary ? 4200 : 1150);
    } else if (phase === 'delete') {
      if (text.length > 0) {
        timer = window.setTimeout(() => setText((t) => t.slice(0, -1)), isPrimary ? 26 : 18);
      } else {
        timer = window.setTimeout(() => {
          setRoleIdx((i) => (i + 1) % roles.length);
          setPhase('type');
        }, 160);
      }
    } else {
      if (text.length < full.length) {
        timer = window.setTimeout(() => setText(full.slice(0, text.length + 1)), isPrimary ? 48 : 34);
      } else {
        setPhase('hold');
      }
    }

    return () => window.clearTimeout(timer);
  }, [text, phase, roleIdx, roles]);

  return (
    <>
      <p className="hi" data-enter="fade">{hero.greeting}</p>
      <h1 className="name" aria-label={`${hero.firstName} ${hero.lastName}`}>
        {/* First name — pure white, no glow, crisp */}
        <span className="name__line" aria-hidden="true"><span className="mask">{chars(hero.firstName)}</span></span>
        {/* Last name — crisp clean cyan gradient, zero blur/glow behind text */}
        <span className="name__line name__line--essa" aria-hidden="true">
          <span className="mask">{chars(hero.lastName, 'grad')}</span>
          <span className="shimmer" aria-hidden="true">{hero.lastName}</span>
        </span>
      </h1>
      <span className="sub__bar" data-enter="fade" />
      <p className="sub" data-sub data-enter="fade" aria-live="polite">
        <span className="sub__text">{text}</span>
        <span className="sub__caret" aria-hidden="true" />
      </p>
      <p className="para">
        <span className="mask-line"><span data-line>{hero.bioLines[0]}</span></span>
        <span className="mask-line"><span data-line>{hero.bioLines[1]}</span></span>
        <span className="mask-line"><span data-line>{hero.bioLines[2]}</span></span>
      </p>
      <a className="pill cta" data-enter="btn" href="#projects"><span>{hero.ctaPrimary}</span><IconArrow /></a>
      <a className="contact" data-enter="fade" href="#contact"><span>{hero.ctaSecondary}</span><IconMail /></a>
    </>
  );
}
