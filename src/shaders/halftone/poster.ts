import { ACCENT, INK, PAPER, clamp, css, smoothstep, snoise } from '../../runtime/poster-paint';

const SHADOW = 1.2; // over 1, dots overlap: about 89% ink

/** One rotated dot screen. `cover` gives area coverage at a dot centre (1 = dots touch). */
function screen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cell: number,
  degrees: number,
  colour: string,
  cover: (x: number, y: number) => number,
): void {
  const a = (degrees * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  // Bounds of the canvas in the screen's rotated space (0 < a < 90 degrees).
  const x1 = Math.ceil((c * width + s * height) / cell);
  const y0 = Math.floor((-s * width) / cell);
  const y1 = Math.ceil((c * height) / cell);
  ctx.beginPath();
  for (let j = y0; j <= y1; j++) {
    for (let i = 0; i <= x1; i++) {
      const gx = (i + 0.5) * cell;
      const gy = (j + 0.5) * cell;
      const x = c * gx - s * gy;
      const y = s * gx + c * gy;
      if (x < -cell || y < -cell || x > width + cell || y > height + cell) continue;
      const k = cover(x, y);
      if (k < 0.02) continue;
      const r = 0.5 * cell * Math.sqrt(k);
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  }
  ctx.fillStyle = colour;
  ctx.fill();
}

/**
 * fragment.glsl at uTime 0 (accent screen, then ink screen) with one change: the ink fills
 * in to a near-solid shadow over the lower hero and along the top edge. The live shader
 * drifts; a still would freeze a pale patch behind light copy and leave it unreadable.
 */
export function paintPoster(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const cell = clamp(height / 64, 9, 20);
  ctx.fillStyle = css(PAPER);
  ctx.fillRect(0, 0, width, height);

  const s2 = height * 0.9;
  screen(ctx, width, height, cell * 1.7, 71, css(ACCENT), (x, y) =>
    smoothstep(0.15, 0.95, snoise(x / s2 + 19.4, y / s2 + 6.1)) * 0.45);

  const s1 = height * 0.7;
  screen(ctx, width, height, cell, 18, css(INK), (x, y) => {
    const cover = smoothstep(-0.55, 0.85, snoise(x / s1, y / s1)) * 0.9 + 0.04;
    const v = y / height; // 0 at the bottom
    const shadow = Math.max(1 - smoothstep(0.62, 0.85, v), smoothstep(0.88, 0.95, v));
    return cover + (SHADOW - cover) * shadow;
  });
}
