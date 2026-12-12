# caustics

## What it is

- Contrast is deliberately low and the lines are light, not dark; text sits comfortably in ink on top.
- The inner loop runs five iterations of sin/cos per pixel; this is the heaviest of the pack in trig terms, so keep `dprCap` at 1.5 or lower.
- With `reactive: true` a gentle ripple spreads from the pointer.

## Use it for

Water, wellness, hospitality, anything that wants gentle shimmer behind type.

## Usage

```ts
import { mountHero, caustics } from 'hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, caustics, { reactive: false });
// hero.destroy() on teardown
```

The hero element can hold any content; the shader renders behind it.

## Fallback

Uses the shared ladder (reduced motion, no WebGL, slow start). The poster is a CSS gradient from `caustics.posterColors` (lilac to peach), or pass `poster: '/hero.jpg'` to use a still frame. See the root README.

## GPU cost

TBD (measured by Adam).

## Gotchas

None
