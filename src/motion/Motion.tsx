'use client';
import { Engine } from '@/engine/next';
import { setupCurtain } from './curtain';

export function Motion() {
  return <Engine setup={setupCurtain} />;
}
