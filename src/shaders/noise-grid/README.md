# noise-grid

## What it is

A fine grid of hairlines and dots displaced by animated simplex noise. Near-black on off-white, with accent on the rare dots at noise crests.

## Use it for

Technical, precise, engineering-led brands; anything that wants motion without softness.

## Usage

```ts
import { mountHero, noiseGrid } from 'hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, noiseGrid, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `noiseGrid.posterColors` (paper to light stone), or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

TBD (measured by Adam).

## Gotchas

- Grid pitch scales with hero height (clamped to 14 to 44 buffer pixels), so it stays fine on tall screens.
- With `reactive: true` the grid bulges away from the pointer; leave it off on touch-only layouts.
- Hairlines are about 0.35 buffer pixels wide, so they look lighter at low DPR.
