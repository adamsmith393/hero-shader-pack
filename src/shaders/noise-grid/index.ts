import noise from '../common/noise.glsl?raw';
import fragment from './fragment.glsl?raw';
import { paintPoster } from './poster';
import type { HeroShader } from '../../types';

export const noiseGrid: HeroShader = {
  name: 'noise-grid',
  fragment: `${noise}\n${fragment}`,
  posterColors: ['#f4f1ea', '#e3ded2'],
  paintPoster,
};
