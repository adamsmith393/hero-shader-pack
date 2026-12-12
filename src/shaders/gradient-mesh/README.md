# gradient-mesh

## What it is

A slow, flowing multi-colour gradient: domain-warped simplex noise blending paper, peach, lilac and a trace of accent.

## Use it for

Calm, premium hero backgrounds behind large type: studios, product launches, editorial landing pages.

## Usage

```ts
import { mountHero, gradientMesh } from 'hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, gradientMesh, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `gradientMesh.posterColors` (peach to lilac), or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

TBD (measured by Adam).

## Gotchas

- The accent colour is deliberately a faint glow. Check headline contrast on your own copy.
- Palette is hardcoded in `fragment.glsl`; edit it there to match a client brand.
- Banding is hidden by a built-in dither; do not remove it.
