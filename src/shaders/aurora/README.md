# aurora

## What it is

- The accent ribbon is a hairline by design; widening it (the 0.018 width in `fragment.glsl`) quickly stops feeling sparing.
- With `reactive: true` the ribbons lean subtly toward the pointer; the effect is deliberately small.
- Banding is hidden by a built-in dither; do not remove it.

## Use it for

Calm, premium heroes with big type: studios, launches, editorial pages that want atmosphere over pattern.

## Usage

```ts
import { mountHero, aurora } from 'hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, aurora, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `aurora.posterColors` (paper to soft rose), or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

TBD (measured by Adam).

## Gotchas

None
