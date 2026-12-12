import noise from '../common/noise.glsl?raw';
import fragment from './fragment.glsl?raw';
import type { HeroShader } from '../../types';

export const halftone: HeroShader = {
  name: 'halftone',
  fragment: `${noise}\n${fragment}`,
  posterColors: ['#f4f1ea', '#d8d2c6'],
};
