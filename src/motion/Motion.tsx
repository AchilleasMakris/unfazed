'use client';
import { Engine, Gate } from '@/engine/next';
import { setupCurtain } from './curtain';

export function Motion() {
  return <><Gate /><Engine setup={setupCurtain} /></>;
}
