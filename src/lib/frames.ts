// High-performance Frame-sequence player for the cube intro
// (public/frames/f_001..f_287.webp, deduplicated & motion-interpolated @ 48fps).
// Pre-decodes frames into GPU ImageBitmaps so rendering is a direct blit with zero jank.
export const FRAME_COUNT = 287;
export const FPS = 48;
/** The video is scrubbed by scroll up to this time (0:00.96), then continues smoothly. */
export const HOLD_TIME = 0.96;
export const HOLD_FRAME = HOLD_TIME * FPS; // 46.08
/** Frames [0, KEEP) are loaded before the initial reveal. */
export const KEEP = Math.ceil(HOLD_FRAME) + 4;

const url = (i: number) => `/frames/f_${String(i + 1).padStart(3, '0')}.webp`;

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth <= 820;
}

export class FrameSequence {
  private bitmaps: (ImageBitmap | null)[] = new Array(FRAME_COUNT).fill(null);
  private loading = new Set<number>();
  private ctx: CanvasRenderingContext2D;
  private key = '';
  private dim: number;
  private mobile: boolean;
  public loadedCount = 0;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.mobile = isMobileDevice();
    // On mobile/iOS Safari, 512x512 cuts decoded RGBA RAM by 4.5x (prevents WebKit OOM crash)
    this.dim = this.mobile ? 512 : 1080;
    canvas.width = this.dim;
    canvas.height = this.dim;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = this.mobile ? 'medium' : 'high';
  }

  async loadFrame(i: number): Promise<void> {
    if (this.bitmaps[i] || this.loading.has(i)) return;
    this.loading.add(i);
    try {
      const res = await fetch(url(i), { cache: 'force-cache' });
      const blob = await res.blob();
      const opts: ImageBitmapOptions = this.mobile
        ? { resizeWidth: this.dim, resizeHeight: this.dim, resizeQuality: 'medium', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }
        : { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
      const bmp = await createImageBitmap(blob, opts);
      this.bitmaps[i] = bmp;
      this.loadedCount++;
      this.key = '';
    } catch {
      // Retry once on transient network glitch
      try {
        const res = await fetch(url(i));
        const blob = await res.blob();
        this.bitmaps[i] = await createImageBitmap(blob);
        this.loadedCount++;
        this.key = '';
      } catch {
        /* ignore */
      }
    } finally {
      this.loading.delete(i);
    }
  }

  /** Load frames: loads initial scrub range first, then streams the rest in parallel workers. */
  async load(from: number, to: number, onProgress?: (done: number) => void, concurrency = 4): Promise<void> {
    // On mobile, stride by 3 frames (~96 total instead of 287) -> 14x less RAM on iPhone Safari
    const step = this.mobile ? 3 : 1;
    const queue: number[] = [];
    for (let i = from; i < to; i += step) {
      if (!this.bitmaps[i]) queue.push(i);
    }
    if (this.mobile && to - 1 >= from && !this.bitmaps[to - 1] && !queue.includes(to - 1)) {
      queue.push(to - 1);
    }

    let progress = 0;
    let idx = 0;
    const totalNeeded = Math.max(1, queue.length);

    const worker = async () => {
      while (idx < queue.length) {
        const target = queue[idx++];
        await this.loadFrame(target);
        progress++;
        onProgress?.(Math.round((progress / totalNeeded) * (to - from)));
        // Yield a macrotask turn so requestAnimationFrame never starves while background frames decode
        if (target >= KEEP) {
          await new Promise<void>((r) => setTimeout(r, 0));
        }
      }
    };

    const workers = Array.from({ length: Math.min(this.mobile ? 2 : concurrency, queue.length) }, () => worker());
    await Promise.all(workers);
  }

  has(i: number) {
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(i)));
    return !!this.bitmaps[idx];
  }

  /** Keep active window decoded in case of memory pressure (all stay cached once loaded). */
  update(_playhead: number, _dir: number) {
    // All frames remain persistently in memory for 120fps scrubbing without re-decode
  }

  nearest(i: number): ImageBitmap | null {
    const target = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(i)));
    if (this.bitmaps[target]) return this.bitmaps[target];
    for (let d = 1; d < FRAME_COUNT; d++) {
      const prev = target - d;
      if (prev >= 0 && this.bitmaps[prev]) return this.bitmaps[prev];
      const next = target + d;
      if (next < FRAME_COUNT && this.bitmaps[next]) return this.bitmaps[next];
    }
    return null;
  }

  /** Draw a (fractional) frame position; smoothstepped sub-frame cross-fade for 120fps silky scrubbing. */
  draw(frame: number) {
    const f = Math.max(0, Math.min(FRAME_COUNT - 1, frame));
    const i0 = Math.floor(f);
    const frac = f - i0;
    // Smoothstep S-curve for sub-frame blending with 256-level precision
    const s = frac * frac * (3 - 2 * frac);
    const a = Math.round(s * 256) / 256;
    const key = `${i0}:${a}`;
    if (key === this.key) return;

    const b0 = this.bitmaps[i0] ?? this.nearest(i0);
    if (!b0) return;
    this.key = key;

    this.ctx.globalAlpha = 1;
    this.ctx.drawImage(b0, 0, 0, this.dim, this.dim);

    const b1 = a > 0.004 && i0 + 1 < FRAME_COUNT ? (this.bitmaps[i0 + 1] ?? null) : null;
    if (b1) {
      this.ctx.globalAlpha = a;
      this.ctx.drawImage(b1, 0, 0, 1080, 1080);
      this.ctx.globalAlpha = 1;
    }
  }
}
