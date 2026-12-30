'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const FRAMES = 13;
const ease = gsap.parseEase('power2.inOut');
/** Where the square is on its quarter turn, from 0 to 1. */
const at = (p: number) => {
  const turn = (p * Math.PI) / 2;
  return `translate(${(1080 - 830 * Math.cos(turn)).toFixed(1)} ${(1350 - 850 * Math.sin(turn)).toFixed(1)}) rotate(${(p * 90).toFixed(1)})`;
};
const SHAPE = 'M-120 -120H0A120 120 0 0 1 120 0V120H-120Z';

/** A movement as someone who animates draws it: one shape, every moment of its way, close together where it is slow. Then it runs along it. */
export function MotionStudy({ className = '', label }: { className?: string; label: string }) {
  const svg = useRef<SVGSVGElement>(null);
  usePage(() => {
    const el = svg.current;
    if (!el || prefersReducedMotion()) return;
    const ghosts = [...el.querySelectorAll<SVGPathElement>('.study__ghost')], lead = el.querySelector('.study__lead')!;
    const way = { t: 1 };
    const draw = () => {
      lead.setAttribute('transform', at(ease(way.t)));
      ghosts.forEach((ghost, i) => { ghost.style.opacity = i / FRAMES <= way.t + 0.001 ? '' : '0'; });
    };
    const run = gsap.timeline({ repeat: -1, paused: true, onUpdate: draw })
      .to(way, { t: 0, duration: 1.7, ease: 'none' }, 1.6)
      .to(way, { t: 1, duration: 1.7, ease: 'none' }, 4.1)
      .to({}, { duration: 1 });
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !isCalm()) run.play(); else run.pause(); }, { threshold: 0.25 });
    seen.observe(el);
    return () => { seen.disconnect(); run.kill(); way.t = 1; draw(); };
  });
  return (
    <svg ref={svg} className={`study ${className}`} viewBox="0 0 1500 1740" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <defs><radialGradient id="study-light"><stop offset="0" stopColor="#3452c7" stopOpacity=".95" /><stop offset=".45" stopColor="#3452c7" stopOpacity=".34" /><stop offset="1" stopColor="#3452c7" stopOpacity="0" /></radialGradient></defs>
      <rect width="1500" height="1740" fill="#1a1e27" />
      <circle cx="1080" cy="500" r="640" fill="url(#study-light)" />
      <path d="M250 1350A830 850 0 0 1 1080 500M250 1330v40M230 1350h40M1080 480v40M1060 500h40" fill="none" stroke="#f1f2f5" strokeOpacity=".4" strokeWidth="2" />
      {Array.from({ length: FRAMES }, (_, i) => <path key={i} className="study__ghost" d={SHAPE} transform={at(ease(i / FRAMES))} fill="#f1f2f5" fillOpacity={0.03 + i * 0.006} stroke="#f1f2f5" strokeOpacity={0.24 + i * 0.03} strokeWidth="2" />)}
      <path className="study__lead" d={SHAPE} transform={at(1)} fill="#8aa4ff" />
    </svg>
  );
}
