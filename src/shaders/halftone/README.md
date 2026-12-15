# halftone

## What it is

- Dot pitch scales with hero height (clamped to 9 to 20 buffer pixels); the dot screen is fixed in buffer space, so it is crisp at any DPR.
- With `reactive: true` dots swell near the pointer; leave it off on touch-only layouts.
- Dots are fully opaque ink, so very large type over dense areas needs a text-safe zone or a lighter overlay.

## Use it for

Editorial, print-influenced brands; magazines, studios, portfolios.

## Usage

```ts
import { mountHero, halftone } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, halftone, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a still of the dot screen, drawn on a 2D canvas with no WebGL and no image request. The ink fills in over the lower hero and the top edge so light copy stays readable. Pass `poster: '/hero.jpg'` to use your own image. See the root README.

## GPU cost

Measured: **holds 60 fps, 0% dropped frames** (longest frame 16.8 ms) on an Apple M2 at both 1440×900 and 2560×1440, retina, with `dprCap` 1.5, so drawing buffers of 2160×1350 and 3840×2160.

Cost: 2 simplex noise evaluations per pixel (one per screen, sampled at each dot centre).

Older integrated GPUs and phones will be slower. If they can't keep up, the slow-start check (rung 3) drops to the poster instead of stuttering.

_Headless Chrome on the real GPU, 5 s after warm-up, median of 3 runs. Dropped = a frame interval over 25 ms. Method: `npm run measure`._

## Gotchas

A print-style halftone: ink dots on a screen rotated 18 degrees, with dot size following a slow animated noise field, plus a faint coarser accent screen at a different angle for a two-colour print feel.
