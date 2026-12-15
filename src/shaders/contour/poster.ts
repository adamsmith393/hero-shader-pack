import { ACCENT, INK, LILAC, PAPER, PEACH, mix, paintPixels, smoothstep, snoise } from '../../runtime/poster-paint';

const GRID = 8; // elevation is sampled every 8 px and interpolated; the field is far smoother

/** fragment.glsl at uTime 0, at most 675 rows of samples so slow devices paint it quickly. */
export function paintPoster(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const cols = Math.ceil(width / GRID) + 3;
  const rows = Math.ceil(height / GRID) + 3;
  const field = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const px = ((i * GRID - width / 2) / height) * 2.2;
      const py = ((j * GRID - height / 2) / height) * 2.2;
      field[j * cols + i] = snoise(px, py) * 0.65 + snoise(px * 2.3 + 7.3, py * 2.3 + 3.1) * 0.35;
    }
  }

  paintPixels(ctx, width, height, Math.max(1, height / 675), (x, y) => {
    const i = Math.floor(x / GRID);
    const j = Math.floor(y / GRID);
    const u = x / GRID - i;
    const v = y / GRID - j;
    const o = j * cols + i;
    const f =
      (field[o]! * (1 - u) + field[o + 1]! * u) * (1 - v) +
      (field[o + cols]! * (1 - u) + field[o + cols + 1]! * u) * v;

    const fr = f * 7 - Math.floor(f * 7);
    const line = 1 - smoothstep(0, 0.09, Math.min(fr, 1 - fr));
    let col = mix(PAPER, LILAC, smoothstep(-0.8, 0.8, f) * 0.35);
    col = mix(col, PEACH, smoothstep(0.25, 0.85, f) * 0.25);
    if (line === 0) return col;
    col = mix(col, INK, line * 0.14);
    return mix(col, ACCENT, line * smoothstep(0.5, 0.8, f) * 0.12);
  });
}
