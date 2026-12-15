import { mountHero, gradientMesh, noiseGrid, halftone, aurora, caustics, contour } from '../index';
import type { ForceState, HeroHandle, HeroShader } from '../index';

const shaders: Record<string, HeroShader> = {
  'gradient-mesh': gradientMesh,
  'noise-grid': noiseGrid,
  halftone,
  aurora,
  caustics,
  contour,
};

const hero = document.querySelector<HTMLElement>('.hero');
const shader = shaders[hero?.dataset.shader ?? ''];
if (!hero || !shader) throw new Error('Demo page needs .hero[data-shader] matching a known shader');

const readout = document.querySelector<HTMLElement>('[data-readout]');
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-force]')];

let handle: HeroHandle | null = null;
let poll = 0;

function show() {
  if (readout) readout.innerHTML = `data-hero-state: <b>${hero!.dataset.heroState ?? '-'}</b>`;
}

/** Remount through the public API; `debugForce` runs the real fallback checks. */
function remount(force: ForceState | undefined) {
  handle?.destroy();
  handle = mountHero(hero!, shader!, { reactive: true, debugForce: force });
  for (const b of buttons) b.setAttribute('aria-pressed', String((b.dataset.force || undefined) === force));
  show();
}

for (const b of buttons) {
  b.addEventListener('click', () => {
    remount((b.dataset.force || undefined) as ForceState | undefined);
    // The hero is above the buttons: bring it into view so the swap is visible. The slow
    // rung needs this too, since it counts frames and an offscreen hero does not render.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hero.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });
}

// The slow rung only triggers after ~30 frames, so keep the readout live.
poll = window.setInterval(show, 250);
window.addEventListener('pagehide', () => {
  window.clearInterval(poll);
  handle?.destroy();
});

const initial = new URLSearchParams(location.search).get('force') as ForceState | null;
remount(initial ?? undefined);
