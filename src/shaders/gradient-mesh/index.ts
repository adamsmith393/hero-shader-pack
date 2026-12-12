import noise from '../common/noise.glsl?raw';
import fragment from './fragment.glsl?raw';
import type { HeroShader } from '../../types';

export const gradientMesh: HeroShader = {
  name: 'gradient-mesh',
  fragment: `${noise}\n${fragment}`,
  posterColors: ['#f7c6b0', '#d9d6e6'],
};
