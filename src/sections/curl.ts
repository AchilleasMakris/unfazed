import { gsap } from 'gsap';

/** A stage that held the page leaves with one round corner, the same bend as in the symbol. */
export function curlAway(stage: Element, section: Element, side: 'left' | 'right' = 'right') {
  const corner = (r: number) => `inset(0px 0px 0px 0px round 0px 0px ${side === 'right' ? r : 0}px ${side === 'left' ? r : 0}px)`;
  gsap.fromTo(stage, { clipPath: corner(0) }, {
    clipPath: () => corner(Math.round(Math.min(innerWidth, innerHeight) * 0.6)),
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'bottom bottom', end: 'bottom 30%', scrub: true, invalidateOnRefresh: true },
  });
}
