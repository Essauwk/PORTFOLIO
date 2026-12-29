import { IconChevron } from './icons';

const ARROWS = 5;

/** Orange left rail. Arrows are CSS-animated (compositor only), started by `.rail--live`. */
export function Rail() {
  return (
    <div className="rail" aria-hidden="true">
      <div className="rail__line" data-rail-line />
      <i className="rail__dot" />
      <i className="rail__dot rail__dot--s" style={{ top: 'calc(193 * var(--uy))' }} />
      <i className="rail__dot rail__dot--s" style={{ top: 'calc(310 * var(--uy))' }} />
      {Array.from({ length: ARROWS }, (_, i) => (
        <span key={i} className="rail__fly" style={{ animationDelay: `${i * 0.65}s` }}>
          <IconChevron className="rail__arrow" style={{ animationDelay: `${i * 0.65}s` }} />
        </span>
      ))}
    </div>
  );
}

export const ScrollHint = () => (
  <div className="scroll" data-enter="fade" aria-hidden="true">
    <span className="scroll__txt">SCROLL</span>
    <span className="scroll__mouse"><i className="scroll__dot" /></span>
  </div>
);
