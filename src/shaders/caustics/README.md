# caustics

## What it is

- Contrast is deliberately low and the lines are light, not dark; text sits comfortably in ink on top.
- The inner loop runs five iterations of sin/cos per pixel; this is the heaviest of the pack in trig terms, so keep `dprCap` at 1.5 or lower.
- With `reactive: true` a gentle ripple spreads from the pointer.

## Use it for

Water, wellness, hospitality, anything that wants gentle shimmer behind type.

## Usage

```ts
import { mountHero, caustics } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, caustics, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a still of the light pattern, drawn on a 2D canvas with no WebGL and no image request. Pass `poster: '/hero.jpg'` to use your own image. See the root README.

## GPU cost

Measured: **holds 60 fps, 0% dropped frames** (longest frame 16.8 ms) on an Apple M2 at both 1440×900 and 2560×1440, retina, with `dprCap` 1.5, so drawing buffers of 2160×1350 and 3840×2160.

Cost: 1 simplex noise evaluation plus a 5-step sin/cos caustic (30 sin/cos) per pixel.

Older integrated GPUs and phones will be slower. If they can't keep up, the slow-start check (rung 3) drops to the poster instead of stuttering.

_Headless Chrome on the real GPU, 5 s after warm-up, median of 3 runs. Dropped = a frame interval over 25 ms. Method: `npm run measure`._

## Gotchas

None
