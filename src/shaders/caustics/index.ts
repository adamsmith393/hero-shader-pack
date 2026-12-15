import noise from '../common/noise.glsl?raw';
import fragment from './fragment.glsl?raw';
import { paintPoster } from './poster';
import type { HeroShader } from '../../types';

export const caustics: HeroShader = {
  name: 'caustics',
  fragment: `${noise}\n${fragment}`,
  posterColors: ['#d9d6e6', '#ece0d8'],
  paintPoster,
};
