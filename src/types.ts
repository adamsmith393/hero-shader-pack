import type { IUniform } from 'three';

/** Why a hero is (or is not) animating. Mirrored on the element as `data-hero-state`. */
export type HeroState =
  | 'running'
  | 'poster-reduced-motion'
  | 'poster-no-webgl'
  | 'poster-slow';

/** Debug override: drives the real fallback code path for each rung of the ladder. */
export type ForceState = 'reduced-motion' | 'no-webgl' | 'slow';

export interface HeroShader {
  name: string;
  /** Fragment body. The runtime prepends `uTime`, `uResolution`, `uPointer` and `vUv`. */
  fragment: string;
  /** Extra uniforms. Values are copied per mount, so one shader can back many heroes. */
  uniforms?: Record<string, IUniform>;
  /** Start/end colours of the CSS-gradient poster (used when no poster image is given). */
  posterColors: [string, string];
}

export interface MountOptions {
  /** Max device pixel ratio for the drawing buffer. Default 1.5. */
  dprCap?: number;
  /** URL of a static poster image. Falls back to a CSS gradient from `posterColors`. */
  poster?: string;
  /** Feed pointer position to `uPointer`. Default false. */
  reactive?: boolean;
  /** Force a fallback rung (demo/QA only). Goes through the same code as the real checks. */
  debugForce?: ForceState;
}

export interface HeroHandle {
  destroy(): void;
}
