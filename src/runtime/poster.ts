import type { HeroShader } from '../types';

const REPAINT_DELAY_MS = 120; // while resizing, CSS stretches the last still

export interface Poster {
  el: HTMLDivElement;
  /** Paint the shader's still. Called only once a fallback state is reached. */
  show(): void;
  dispose(): void;
}

/**
 * Static poster layer. A CSS gradient from `posterColors` is there from the start; on
 * fallback, the shader's `paintPoster` still is drawn over it on a 2D canvas (no WebGL).
 * A supplied image replaces the still.
 */
export function createPoster(shader: HeroShader, dprCap: number, imageUrl?: string): Poster {
  const [a, b] = shader.posterColors;
  const el = document.createElement('div');
  el.className = 'hero-poster';
  const gradient = `linear-gradient(135deg, ${a}, ${b})`;
  el.style.cssText = [
    'position:absolute',
    'inset:0',
    `background:${imageUrl ? `center / cover no-repeat url("${imageUrl}"), ` : ''}${gradient}`,
  ].join(';');

  let ro: ResizeObserver | null = null;
  let timer = 0;

  function show() {
    if (ro || imageUrl || !shader.paintPoster) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return; // the gradient stays
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    el.appendChild(canvas);

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.max(1, Math.floor(el.clientWidth * dpr));
      const h = Math.max(1, Math.floor(el.clientHeight * dpr));
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(1, 0, 0, -1, 0, h); // y up, like gl_FragCoord
      shader.paintPoster!(ctx, w, h);
    };
    paint();
    let first = true;
    ro = new ResizeObserver(() => {
      if (first) { first = false; return; } // fires once on observe; already painted
      window.clearTimeout(timer);
      timer = window.setTimeout(paint, REPAINT_DELAY_MS);
    });
    ro.observe(el);
  }

  return {
    el,
    show,
    dispose() {
      window.clearTimeout(timer);
      ro?.disconnect();
    },
  };
}
