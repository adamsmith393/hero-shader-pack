# contour

## What it is

Slow topographic contour lines over paper: one low-frequency noise field sliced into evenly spaced levels, the lines moving as the field drifts. Paper, lilac and peach wash the ground, ink draws the lines at low contrast, and a trace of accent sits only on the highest contours. It has no extra uniforms beyond the runtime's `uTime`, `uResolution` and `uPointer`; the palette is hardcoded in `fragment.glsl`, like the other five.

- Lines are iso-bands of the field, so they bunch on slopes and spread out on flats; that spacing is the whole look, do not quantise it harder.
- With `reactive: true` the contours swell gently around the pointer. The effect is deliberately small.
- Banding in the soft wash is hidden by a built-in dither; do not remove it.

## Use it for

Calm, map-like heroes behind big type: studios, reports, data-led or outdoors brands that want precision without the hard edge of a grid.

## Usage

```ts
import { mountHero, contour } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, contour, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `contour.posterColors` (paper to soft mauve), close enough to the shader's average wash that the hero still reads right when the shader never runs, or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

Measured: **holds 60 fps, 0% dropped frames** (longest frame 16.8 ms) on an Apple M2 at both 1440×900 and 2560×1440, retina, with `dprCap` 1.5, so drawing buffers of 2160×1350 and 3840×2160.

Cost: 2 simplex noise evaluations per pixel (two octaves of one elevation field, single drift), plus a `fract`/`smoothstep` per pixel for the lines; reactive adds 1 `exp`. No loops, no texture reads. That is level with `noise-grid` and `halftone` and well under `gradient-mesh` (11 simplex evaluations).

Re-run with `npm run measure -- contour` (needs Chrome; set `CHROME_PATH` if it isn't in the default macOS location).

Older integrated GPUs and phones will be slower. If they can't keep up, the slow-start check (rung 3) drops to the poster instead of stuttering.

## Gotchas

- Lines are intentionally soft: at low DPR or on small heroes they read as a faint texture rather than drawn contours.
- Palette is hardcoded in `fragment.glsl`; edit it there to match a client brand.
- The accent trace appears only on the highest contours, so it may be absent from a given frame; that is intended, not a bug.
