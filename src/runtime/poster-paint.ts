/**
 * Helpers for `paintPoster`: 2D-canvas stills of the shaders, for when the GL loop does
 * not run. The context is flipped so y points up, which lets painters use the same
 * coordinates (drawing-buffer pixels, like `gl_FragCoord`) as the GLSL they mirror.
 */
export type RGB = readonly [number, number, number];

// Same values as the fragment shaders (sRGB, 0..1).
export const PAPER: RGB = [0.957, 0.945, 0.918];
export const PEACH: RGB = [0.969, 0.776, 0.69];
export const LILAC: RGB = [0.851, 0.839, 0.902];
export const ACCENT: RGB = [1, 0.302, 0.102];
export const INK: RGB = [0.067, 0.067, 0.067];

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export const css = (c: RGB, alpha = 1) =>
  `rgba(${c.map((v) => Math.round(v * 255)).join(',')},${alpha})`;

/** Evaluate `shade` once per `step` x `step` block and scale the result up smoothly. */
export function paintPixels(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  shade: (x: number, y: number) => RGB,
): void {
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / step);
  const tile = document.createElement('canvas');
  tile.width = cols;
  tile.height = rows;
  const tctx = tile.getContext('2d');
  if (!tctx) return;
  const img = tctx.createImageData(cols, rows);
  for (let j = 0, o = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++, o += 4) {
      const c = shade((i + 0.5) * step, (j + 0.5) * step);
      img.data[o] = c[0] * 255;
      img.data[o + 1] = c[1] * 255;
      img.data[o + 2] = c[2] * 255;
      img.data[o + 3] = 255;
    }
  }
  tctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = step > 1;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tile, 0, 0, cols * step, rows * step);
}

const mod289 = (x: number) => x - Math.floor(x / 289) * 289;
const permute = (x: number) => mod289((x * 34 + 10) * x);

/** Port of `snoise` in shaders/common/noise.glsl (Ian McEwan, Ashima Arts, MIT). Returns -1..1. */
export function snoise(vx: number, vy: number): number {
  const G = 0.211324865405187;
  const s = (vx + vy) * 0.366025403784439;
  const ix = Math.floor(vx + s);
  const iy = Math.floor(vy + s);
  const u = (ix + iy) * G;
  const x0 = vx - ix + u;
  const y0 = vy - iy + u;
  const ox = x0 > y0 ? 1 : 0;
  const oy = 1 - ox;
  const mx = mod289(ix);
  const my = mod289(iy);

  const corner = (x: number, y: number, cx: number, cy: number) => {
    let m = Math.max(0.5 - x * x - y * y, 0);
    if (m === 0) return 0;
    m *= m;
    m *= m;
    const q = permute(permute(my + cy) + mx + cx) * 0.024390243902439;
    const gx = 2 * (q - Math.floor(q)) - 1;
    const h = Math.abs(gx) - 0.5;
    const a = gx - Math.floor(gx + 0.5);
    return m * (1.79284291400159 - 0.85373472095314 * (a * a + h * h)) * (a * x + h * y);
  };

  return 130 * (
    corner(x0, y0, 0, 0) +
    corner(x0 - ox + G, y0 - oy + G, ox, oy) +
    corner(x0 - 1 + 2 * G, y0 - 1 + 2 * G, 1, 1)
  );
}
