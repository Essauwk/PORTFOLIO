// Shared, mutable hero state. Read from useFrame (no React re-renders), written by UI/GSAP.
// Phase 2 hooks: `shatterProgress` (0 = assembled whole cube, 1 = fully exploded shards),
// `introMode` (reserved), per-shard exploded positions live in scene/Cube.tsx (see README).
export type Accent = 'neutral' | 'cyan' | 'orange';

export const hero = {
  // pointer in -1..1 (smoothed in scene)
  pointer: { x: 0, y: 0 },
  hoverCube: 0,          // target 0/1
  /** Phase 2 API: 0..1 */
  shatterProgress: 0,
  // entry timeline channels (0..1), tweened by GSAP
  entry: { rings: 0, beam: 0, cube: 0, flash: 0, shards: 0, platform: 0 },
  accent: 'neutral' as Accent,
  accentPulse: 0,        // set to 1, decays in scene
  clickTime: -1e9,       // performance.now() of last click on the hit-area (shockwave + shard impulse)
  clickImpulse: 0,       // legacy channel
  quality: { dpr: 1.5, samples: 6, shards: 20, particles: 1800, reflector: true, chroma: true },
};

export const bus = new EventTarget();
export const emit = (name: string, detail?: unknown) => bus.dispatchEvent(new CustomEvent(name, { detail }));

export const reduceMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
