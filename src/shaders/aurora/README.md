# aurora

## What it is

- The accent ribbon is a hairline by design; widening it (the 0.018 width in `fragment.glsl`) quickly stops feeling sparing.
- With `reactive: true` the ribbons lean subtly toward the pointer; the effect is deliberately small.
- Banding is hidden by a built-in dither; do not remove it.

## Use it for

Calm, premium heroes with big type: studios, launches, editorial pages that want atmosphere over pattern.

## Usage

```ts
import { mountHero, aurora } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, aurora, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a still of the ribbons, drawn on a 2D canvas with no WebGL and no image request. Pass `poster: '/hero.jpg'` to use your own image. See the root README.

## GPU cost

Measured: **holds 60 fps, 0% dropped frames** (longest frame 16.8 ms) on an Apple M2 at both 1440×900 and 2560×1440, retina, with `dprCap` 1.5, so drawing buffers of 2160×1350 and 3840×2160.

Cost: 2 simplex noise evaluations, 4 sin and 4 exp per pixel.

Older integrated GPUs and phones will be slower. If they can't keep up, the slow-start check (rung 3) drops to the poster instead of stuttering.

_Headless Chrome on the real GPU, 5 s after warm-up, median of 3 runs. Dropped = a frame interval over 25 ms. Method: `npm run measure`._

## Gotchas

None
