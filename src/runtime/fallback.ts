import { WebGLRenderer } from 'three';
import type { ForceState } from '../types';

/** Rung 1: reduced motion. `force` makes the same check return true for QA. */
export function watchReducedMotion(
  force: ForceState | undefined,
  onChange: (reduced: boolean) => void,
): { reduced: boolean; dispose(): void } {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const forced = force === 'reduced-motion';
  const handler = () => onChange(forced || mq.matches);
  mq.addEventListener('change', handler);
  return { reduced: forced || mq.matches, dispose: () => mq.removeEventListener('change', handler) };
}

/**
 * Rung 2: create the renderer. Returns null if WebGL is missing, or if the browser
 * would only give us a software renderer (`failIfMajorPerformanceCaveat`).
 */
export function createRenderer(canvas: HTMLCanvasElement, force?: ForceState): WebGLRenderer | null {
  try {
    if (force === 'no-webgl') throw new Error('WebGL disabled by debugForce');
    return new WebGLRenderer({
      canvas,
      antialias: false, // full-screen shader: MSAA buys nothing
      alpha: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    });
  } catch {
    return null;
  }
}

const SKIP_FRAMES = 2; // first frames pay for shader compile + texture upload
const SAMPLE_FRAMES = 30;
const SLOW_MEDIAN_MS = 33;
const FORCED_SLOW_PENALTY_MS = 50;

/**
 * Rung 3: slow-start detector. Feed it frame deltas (ms); it returns `true` once
 * ~30 frames have a median above 33 ms (under ~30 fps), `false` once they pass,
 * and `undefined` while still sampling.
 */
export class SlowStartDetector {
  private samples: number[] = [];
  private seen = 0;
  private done = false;

  constructor(private readonly force?: ForceState) {}

  push(deltaMs: number): boolean | undefined {
    if (this.done) return undefined;
    if (++this.seen <= SKIP_FRAMES) return undefined;
    this.samples.push(this.force === 'slow' ? deltaMs + FORCED_SLOW_PENALTY_MS : deltaMs);
    if (this.samples.length < SAMPLE_FRAMES) return undefined;
    this.done = true;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const median = sorted[sorted.length >> 1] ?? 0;
    return median > SLOW_MEDIAN_MS;
  }
}
