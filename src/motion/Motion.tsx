'use client';
import { Engine, Gate } from '@/engine/next';
import { setupCurtain } from './curtain';
import { setupPointer } from './pointer';

const setup = () => { setupCurtain(); setupPointer(); };

export function Motion() {
  return <><Gate /><Engine setup={setup} /></>;
}
