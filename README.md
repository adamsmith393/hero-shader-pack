# hero-shader-pack

<a href="https://adamsmith393.github.io/hero-shader-pack/"><img src="docs/clip.gif" alt="The noise grid shader running, then its still image after No WebGL is clicked" width="480"></a>

Drop-in WebGL hero backgrounds for agency sites. The selling point is the fallback: every hero degrades to a static poster when motion or the GPU is not appropriate.

**[Live demo →](https://adamsmith393.github.io/hero-shader-pack/)** · [Try noise-grid on CodePen](https://codepen.io/adamsmith393/pen/mymYoMq)

## Install

Not on npm: copy it in. Put this repo's `src/` folder in your project as `hero-shader-pack/`, then install three:

```sh
npm i three
```

The shaders use imports such as `import fragment from './fragment.glsl?raw'`.
Vite supports these imports out of the box.

### webpack 5

Add a rule to load `.glsl?raw` imports as source strings:

```js
// webpack.config.cjs
module.exports = {
  module: {
    rules: [{ test: /\.glsl$/i, resourceQuery: /\?raw$/, type: 'asset/source' }],
  },
};
```

### Next.js with webpack

Add the same rule through the webpack hook:

```js
// next.config.mjs
export default {
  webpack(config) {
    config.module.rules.push({
      test: /\.glsl$/i,
      resourceQuery: /\?raw$/,
      type: 'asset/source',
    });
    return config;
  },
};
```

On Next.js 16 or later, select webpack with `next dev --webpack` and
`next build --webpack` so the hook runs. This configuration requires webpack.

### Next.js with Turbopack

Turbopack is the default bundler in Next.js 16. Install `raw-loader` with
`npm install -D raw-loader`, then add this rule:

```js
// next.config.mjs
export default {
  turbopack: {
    rules: {
      '*.glsl': {
        loaders: ['raw-loader'],
        as: '*.js',
      },
    },
  },
};
```

The rule matches the file path (`*.glsl`) and also applies to imports with
`?raw`. Keep the existing import, for example
`import fragment from './fragment.glsl?raw'`, and run `next dev` or `next build`
without `--webpack`.

The loader emits ES modules. If your app's `package.json` explicitly sets
`"type": "commonjs"`, use an ES module package or remove that setting for a
standard Next.js app.

## Usage

```ts
import { mountHero, gradientMesh } from './hero-shader-pack';

const hero = mountHero(document.querySelector('.hero')!, gradientMesh, {
  dprCap: 1.5,        // max device pixel ratio (default 1.5)
  poster: '/hero.jpg', // optional image; otherwise the shader draws its own still
  reactive: false,    // feed pointer position to the shader (default false)
});

hero.destroy(); // disposes geometry, material, renderer; removes all listeners and DOM
```

`mountHero` prepends an `aria-hidden` layer (poster + canvas) behind the element's existing content. The element gets `position: relative` if it was static, and `isolation: isolate`; both are restored on `destroy()`.

## The fallback ladder

Checked in order. The first hit renders the poster and the GL loop never starts (or stops, for the runtime cases). The decision is exposed as `data-hero-state` on the element.

The poster is a still of the shader drawn on a 2D canvas (no WebGL, no image request), painted only when a fallback triggers. `gradient-mesh` uses a plain CSS gradient. Pass `poster` to use your own image instead. Keep it small, ideally under 200 KB: every visitor downloads it, including those who get the animation, because it shows while the shader starts.

| # | Check | `data-hero-state` |
|---|-------|-------------------|
| 1 | `prefers-reduced-motion: reduce`. Also watched at runtime: switching to reduce stops the loop and fades to the poster. | `poster-reduced-motion` |
| 2 | No WebGL, or context creation fails with `failIfMajorPerformanceCaveat` (software rendering). A lost context also lands here. | `poster-no-webgl` |
| 3 | Slow start: the median of the first 30 frames (after 2 warm-up frames) is over 33 ms. Stops and fades to the poster. | `poster-slow` |
| - | None of the above | `running` |

Other runtime behaviour: rendering pauses while the hero is offscreen (IntersectionObserver) or the tab is hidden; `uTime` only advances while running.

`mountHero` also accepts `debugForce: 'reduced-motion' | 'no-webgl' | 'slow'`. It feeds the same checks above (it does not skip them), so the demo pages can show each poster state without changing OS settings.

## Shaders

Click a still to open its live demo.

<table>
  <tr>
    <td align="center"><a href="https://adamsmith393.github.io/hero-shader-pack/demos/gradient-mesh/index.html"><img src="docs/stills/gradient-mesh.jpg" alt="Peach and lilac gradient folded into soft swirls" width="260"><br>gradient-mesh</a></td>
    <td align="center"><a href="https://adamsmith393.github.io/hero-shader-pack/demos/noise-grid/index.html"><img src="docs/stills/noise-grid.jpg" alt="Fine dot-and-line grid bent by noise, with a few orange dots" width="260"><br>noise-grid</a></td>
    <td align="center"><a href="https://adamsmith393.github.io/hero-shader-pack/demos/halftone/index.html"><img src="docs/stills/halftone.jpg" alt="Black halftone dots on paper with patches of orange dots" width="260"><br>halftone</a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://adamsmith393.github.io/hero-shader-pack/demos/aurora/index.html"><img src="docs/stills/aurora.jpg" alt="Soft horizontal ribbons of peach and lilac light" width="260"><br>aurora</a></td>
    <td align="center"><a href="https://adamsmith393.github.io/hero-shader-pack/demos/caustics/index.html"><img src="docs/stills/caustics.jpg" alt="Pale lines of light over a lilac and peach floor" width="260"><br>caustics</a></td>
    <td align="center"><a href="https://adamsmith393.github.io/hero-shader-pack/demos/contour/index.html"><img src="docs/stills/contour.jpg" alt="Thin grey contour lines over pale paper" width="260"><br>contour</a></td>
  </tr>
</table>

| Shader | Look | Export | Docs |
|--------|------|--------|------|
| `gradient-mesh` | Slow domain-warped gradient, calm and premium | `gradientMesh` | [README](src/shaders/gradient-mesh/README.md) |
| `noise-grid` | Dot-and-line grid bent by simplex noise, accent used sparingly | `noiseGrid` | [README](src/shaders/noise-grid/README.md) |
| `halftone` | Print-style rotated dot screen with a faint accent screen | `halftone` | [README](src/shaders/halftone/README.md) |
| `aurora` | Soft drifting ribbons of peach and lilac light | `aurora` | [README](src/shaders/aurora/README.md) |
| `caustics` | Slow, low-contrast pool-floor caustic light | `caustics` | [README](src/shaders/caustics/README.md) |
| `contour` | Slow topographic lines over paper, precise and calm | `contour` | [README](src/shaders/contour/README.md) |

A shader is `{ name, fragment, uniforms?, posterColors, paintPoster? }`. `posterColors` is the CSS gradient shown before the first frame; `paintPoster(ctx, width, height)` draws the still, and without it the gradient is the poster. The runtime prepends `uniform float uTime; uniform vec2 uResolution; uniform vec2 uPointer; varying vec2 vUv;` to `fragment`; `uPointer` is `(-1, -1)` unless `reactive: true` and the pointer has moved.

## Develop

```
npm install
npm run dev    # http://localhost:5192 (index + one demo page per shader)
npm run check  # tsc --noEmit && vite build && shader README heading check
```

## GPU cost

All six hold 60 fps with 0% dropped frames on an Apple M2 at 1440×900 and 2560×1440 (retina, `dprCap` 1.5: up to a 3840×2160 drawing buffer). Per-pixel cost and detail are in each shader's README. Re-run with `npm run measure` (needs Chrome; set `CHROME_PATH` if it isn't in the default macOS location).

## Contributing

New shaders, fixes and better measurements are welcome. See [CONTRIBUTING](https://github.com/adamsmith393/.github/blob/main/CONTRIBUTING.md), or start with a [good first issue](https://github.com/adamsmith393/hero-shader-pack/issues?q=is%3Aopen+label%3A%22good+first+issue%22).

## License

MIT © Adam Smith. See [LICENSE](LICENSE). Use the shaders in client work freely.

The simplex noise in `src/shaders/common/noise.glsl` is by Ian McEwan, Ashima Arts (MIT). three.js is a dependency under its own MIT license.
