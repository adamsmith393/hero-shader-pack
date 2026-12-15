import { ACCENT, LILAC, PAPER, PEACH, clamp, mix, paintPixels, smoothstep, snoise, type RGB } from '../../runtime/poster-paint';

const LIGHT: RGB = [1, 0.99, 0.97];
const T = 23; // the shader's time offset, i.e. `t` at uTime 0

function caustic(px: number, py: number): number {
  let ix = px;
  let iy = py;
  let c = 1;
  for (let n = 0; n < 5; n++) {
    const tt = T * (1 - 3.5 / (n + 1));
    const nx = px + Math.cos(tt - ix) + Math.sin(tt + iy);
    iy = py + Math.sin(tt - iy) + Math.cos(tt + ix);
    ix = nx;
    const dx = (px * 0.005) / Math.sin(ix + tt);
    const dy = (py * 0.005) / Math.cos(iy + tt);
    c += 1 / Math.sqrt(dx * dx + dy * dy);
  }
  return Math.abs(1.17 - (c / 5) ** 1.4) ** 8;
}

/** fragment.glsl at uTime 0, from at most 270 rows of samples. */
export function paintPoster(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  paintPixels(ctx, width, height, Math.max(1, height / 270), (fx, fy) => {
    const x = (fx - width / 2) / height;
    const y = (fy - height / 2) / height;
    const c = clamp(caustic(x * 6 - 250, y * 6 - 250), 0, 1);
    const drift = snoise(x * 0.8, y * 0.8 + 4.2);
    let col = mix(LILAC, PEACH, smoothstep(-0.6, 0.9, drift) * 0.45);
    col = mix(col, PAPER, 0.18);
    col = mix(col, LIGHT, c * 0.55);
    return mix(col, ACCENT, smoothstep(0.85, 1, c) * 0.06);
  });
}
