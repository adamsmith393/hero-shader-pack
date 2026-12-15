import { ACCENT, LILAC, PAPER, PEACH, mix, paintPixels, snoise } from '../../runtime/poster-paint';

/** fragment.glsl at uTime 0. The ribbons are soft, so 225 rows of samples are enough. */
export function paintPoster(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  paintPixels(ctx, width, height, Math.max(1, height / 225), (fx, fy) => {
    const x = fx / height;
    const y = fy / height;
    const warp = snoise(x * 0.55, 0) * 0.12;
    const breathe = 1 + snoise(x * 0.4 + 7.7, 3.1) * 0.25;
    const band = (y0: number, amp: number, freq: number, phase: number, w: number, bend: number) => {
      const d = (y - (y0 + Math.sin(x * freq + phase) * amp + bend)) / w;
      return Math.exp(-d * d);
    };
    const b1 = band(0.62, 0.07, 2.1, 0, 0.17 * breathe, warp);
    const b2 = band(0.45, 0.09, 1.6, 2, 0.21 * breathe, warp * 1.3);
    const b3 = band(0.3, 0.06, 2.7, 4, 0.14 * breathe, warp * 0.8);
    const b4 = band(0.54, 0.08, 1.9, 1, 0.018, warp * 1.1);

    let col = mix(PAPER, LILAC, b2 * 0.85);
    col = mix(col, PEACH, b1 * 0.8);
    col = mix(col, PEACH, b3 * 0.55);
    return mix(col, ACCENT, b4 * 0.35 * (0.5 + 0.5 * b2));
  });
}
