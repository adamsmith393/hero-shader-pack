# gradient-mesh

## What it is

A slow, flowing multi-colour gradient: domain-warped simplex noise blending paper, peach, lilac and a trace of accent.

## Use it for

Calm, premium hero backgrounds behind large type: studios, product launches, editorial landing pages.

## Usage

```ts
import { mountHero, gradientMesh } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, gradientMesh, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `gradientMesh.posterColors` (peach to lilac), or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

Measured: **holds 60 fps, 0% dropped frames** (longest frame 16.8 ms) on an Apple M2 at both 1440×900 and 2560×1440, retina, with `dprCap` 1.5, so drawing buffers of 2160×1350 and 3840×2160.

Cost: 11 simplex noise evaluations per pixel (domain-warped, the heaviest noise of the five).

Older integrated GPUs and phones will be slower. If they can't keep up, the slow-start check (rung 3) drops to the poster instead of stuttering.

_Headless Chrome on the real GPU, 5 s after warm-up, median of 3 runs. Dropped = a frame interval over 25 ms. Method: `npm run measure`._

## Gotchas

- The accent colour is deliberately a faint glow. Check headline contrast on your own copy.
- Palette is hardcoded in `fragment.glsl`; edit it there to match a client brand.
- Banding is hidden by a built-in dither; do not remove it.
