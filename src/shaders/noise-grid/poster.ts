import { ACCENT, INK, PAPER, clamp, css, mix, smoothstep, snoise } from '../../runtime/poster-paint';

/** fragment.glsl at uTime 0, drawn as geometry: warped grid lines, then the dots. */
export function paintPoster(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const cell = clamp(height / 36, 14, 44);
  const scale = cell * 10;
  const push = cell * 1.4;

  ctx.fillStyle = css(PAPER);
  ctx.fillRect(0, 0, width, height);

  // The shader displaces the sample point; solve for where each intersection lands.
  const pad = 3; // displacement is at most 1.4 cells
  const cols = Math.ceil(width / cell) + pad * 2;
  const rows = Math.ceil(height / cell) + pad * 2;
  const nodes: { x: number; y: number; n: number }[][] = [];
  for (let j = 0; j <= rows; j++) {
    const row: { x: number; y: number; n: number }[] = [];
    for (let i = 0; i <= cols; i++) {
      const gx = (i - pad) * cell;
      const gy = (j - pad) * cell;
      let x = gx;
      let y = gy;
      let n = 0;
      for (let k = 0; k < 6; k++) {
        n = snoise(x / scale, y / scale);
        const n2 = snoise(x / scale + 31.7, y / scale);
        x = gx - n * push;
        y = gy - n2 * push;
      }
      row.push({ x, y, n });
    }
    nodes.push(row);
  }

  ctx.beginPath();
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const p = nodes[j]![i]!;
      const right = nodes[j]![i + 1];
      const up = nodes[j + 1]?.[i];
      if (right) { ctx.moveTo(p.x, p.y); ctx.lineTo(right.x, right.y); }
      if (up) { ctx.moveTo(p.x, p.y); ctx.lineTo(up.x, up.y); }
    }
  }
  ctx.strokeStyle = css(INK, 0.14);
  ctx.lineWidth = 1.7; // the shader's line: 0.35 px solid + 1 px soft edge, each side
  ctx.stroke();

  for (const { x, y, n } of nodes.flat()) {
    ctx.beginPath();
    ctx.arc(x, y, cell * (0.05 + 0.13 * smoothstep(-0.2, 0.9, n)), 0, Math.PI * 2);
    ctx.fillStyle = css(mix(INK, ACCENT, smoothstep(0.62, 0.72, n)));
    ctx.fill();
  }
}
