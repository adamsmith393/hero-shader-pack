import noise from '../common/noise.glsl?raw';
import fragment from './fragment.glsl?raw';
import { paintPoster } from './poster';
import type { HeroShader } from '../../types';

export const contour: HeroShader = {
  name: 'contour',
  fragment: `${noise}\n${fragment}`,
  posterColors: ['#f4f1ea', '#ddd3da'],
  paintPoster,
};
