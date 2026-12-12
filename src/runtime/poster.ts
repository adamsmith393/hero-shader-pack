import type { HeroShader } from '../types';

/** Static poster layer: CSS gradient from `posterColors`, or the supplied image on top of it. */
export function createPoster(shader: HeroShader, imageUrl?: string): HTMLDivElement {
  const [a, b] = shader.posterColors;
  const poster = document.createElement('div');
  poster.className = 'hero-poster';
  const gradient = `linear-gradient(135deg, ${a}, ${b})`;
  poster.style.cssText = [
    'position:absolute',
    'inset:0',
    `background:${imageUrl ? `center / cover no-repeat url("${imageUrl}"), ` : ''}${gradient}`,
  ].join(';');
  return poster;
}
