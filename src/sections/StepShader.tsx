'use client';
import { useRef } from 'react';
import { usePage } from '@/engine/next';
import { paint } from './shaders/painter';

/** The moving background of a stage card. Without WebGL the card keeps its plain gradient. */
export function StepShader({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  usePage(() => (ref.current ? paint(ref.current, index) : undefined));
  return <span className="step__shader" aria-hidden="true"><canvas ref={ref} /></span>;
}
