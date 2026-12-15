import noise from '../common/noise.glsl?raw';
import fragment from './fragment.glsl?raw';
import { paintPoster } from './poster';
import type { HeroShader } from '../../types';

export const aurora: HeroShader = {
  name: 'aurora',
  fragment: `${noise}\n${fragment}`,
  posterColors: ['#f4f1ea', '#e4d6dc'],
  paintPoster,
};
