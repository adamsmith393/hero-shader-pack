# noise-grid

## What it is

A fine grid of hairlines and dots displaced by animated simplex noise. Near-black on off-white, with accent on the rare dots at noise crests.

## Use it for

Technical, precise, engineering-led brands; anything that wants motion without softness.

## Usage

```ts
import { mountHero, noiseGrid } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, noiseGrid, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a still of the warped grid, drawn on a 2D canvas with no WebGL and no image request. Pass `poster: '/hero.jpg'` to use your own image. See the root README.

## GPU cost

Measured: **holds 60 fps, 0% dropped frames** (longest frame 16.8 ms) on an Apple M2 at both 1440×900 and 2560×1440, retina, with `dprCap` 1.5, so drawing buffers of 2160×1350 and 3840×2160.

Cost: 2 simplex noise evaluations per pixel.

Older integrated GPUs and phones will be slower. If they can't keep up, the slow-start check (rung 3) drops to the poster instead of stuttering.

_Headless Chrome on the real GPU, 5 s after warm-up, median of 3 runs. Dropped = a frame interval over 25 ms. Method: `npm run measure`._

## Gotchas

- Grid pitch scales with hero height (clamped to 14 to 44 buffer pixels), so it stays fine on tall screens.
- With `reactive: true` the grid bulges away from the pointer; leave it off on touch-only layouts.
- Hairlines are about 0.35 buffer pixels wide, so they look lighter at low DPR.
