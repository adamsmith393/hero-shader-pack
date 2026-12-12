# halftone

## What it is

- Dot pitch scales with hero height (clamped to 9 to 20 buffer pixels); the dot screen is fixed in buffer space, so it is crisp at any DPR.
- With `reactive: true` dots swell near the pointer; leave it off on touch-only layouts.
- Dots are fully opaque ink, so very large type over dense areas needs a text-safe zone or a lighter overlay.

## Use it for

Editorial, print-influenced brands; magazines, studios, portfolios.

## Usage

```ts
import { mountHero, halftone } from 'hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, halftone, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `halftone.posterColors` (paper to light warm grey), or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

TBD (measured by Adam).

## Gotchas

A print-style halftone: ink dots on a screen rotated 18 degrees, with dot size following a slow animated noise field, plus a faint coarser accent screen at a different angle for a two-colour print feel.
