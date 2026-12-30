import { useId, type SVGProps } from 'react';

/** Custom 1.5px-stroke, round-cap icon set. Drawn on a 24-unit grid. */
const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
};

export const IconDownload = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M12 3.5v11" /><path d="M7.5 10.5 12 15l4.5-4.5" /><path d="M4 16.5v2.2c0 .7.6 1.3 1.3 1.3h13.4c.7 0 1.3-.6 1.3-1.3v-2.2" /></svg>
);
export const IconArrow = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 28 18" {...p}><path d="M2 9h23" /><path d="M18.5 2.5 25 9l-6.5 6.5" /></svg>
);
export const IconMail = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 26 20" {...p}><rect x="1.5" y="2" width="23" height="16" rx="2" /><path d="m2.5 4 10.5 8.2L23.5 4" /></svg>
);
export const IconMoon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z" fill="currentColor" fillOpacity=".92" /></svg>
);
export const IconSun = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
);
export const IconChevron = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 11 12" {...p}><path d="m1.5 6.2 4-4.2 4 4.2" /><path d="m1.5 10.7 4-4.2 4 4.2" opacity=".55" /></svg>
);

/** Handwritten calligraphic ME signature matching the Signature Preloader */
export const LogoME = () => {
  const uid = useId().replace(/:/g, '');
  const mId = `nav-me-m-${uid}`;
  const eId = `nav-me-e-${uid}`;
  return (
    <svg
      className="logo-me"
      viewBox="90 66 668 272"
      role="img"
      aria-label="ME"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={mId} x1="100" y1="290" x2="460" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#d8f6ff" />
          <stop offset="100%" stopColor="#6be8ff" />
        </linearGradient>
        <linearGradient id={eId} x1="412" y1="220" x2="738" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6be8ff" />
          <stop offset="60%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ffb24c" />
        </linearGradient>
      </defs>
      <path
        d="M 108 292 C 165 294, 212 246, 286 146 C 308 116, 314 114, 306 142 C 296 178, 284 214, 284 234 C 284 248, 298 242, 326 212 C 368 168, 412 118, 444 92 C 456 82, 460 88, 452 108 C 432 158, 404 234, 386 318"
        stroke={`url(#${mId})`}
        strokeWidth="22"
      />
      <path
        d="M 412 222 C 454 202, 476 164, 514 128 C 556 90, 616 74, 672 82"
        stroke={`url(#${eId})`}
        strokeWidth="20"
      />
      <path
        d="M 442 204 C 492 188, 542 178, 594 174"
        stroke={`url(#${eId})`}
        strokeWidth="19"
      />
      <path
        d="M 484 188 C 456 226, 434 264, 444 282 C 454 298, 496 286, 558 264 C 618 242, 674 230, 738 238"
        stroke={`url(#${eId})`}
        strokeWidth="20"
      />
    </svg>
  );
};

/** Crisp Unity engine emblem (3D isometric cube arrows) matching reference badges */
export const IconUnity = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M19.9 12 16.3 5.7l-2.6.7 1.7 3.1H9.7l-3.2 2.5 3.2 2.5h5.7l-1.7 3.1 2.6.7L19.9 12Zm-8.8-5.1 2.9-1.7 4.7 2.7-1.3 2.5-3.4-2-2.9 1.5v-3Zm2.9 11.9-2.9-1.7v-3l2.9 1.5 3.4-2 1.3 2.5-4.7 2.7Zm-4.9-5.3L6.2 12l2.9-1.5V7.6L4.4 10.3 3.1 12l1.3 1.7 4.7 2.7v-2.9Z" />
  </svg>
);

export const IconChevronLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 24 24" {...p}>
    <path d="M14.5 6.5 9 12l5.5 5.5" />
  </svg>
);

export const IconChevronRight = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 24 24" {...p}>
    <path d="M9.5 6.5 15 12l-5.5 5.5" />
  </svg>
);

export const IconClose = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} viewBox="0 0 24 24" {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
