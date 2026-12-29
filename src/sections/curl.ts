import { gsap } from 'gsap';

/** A stage that held the page leaves with one round corner, the same bend as in the symbol. */
export const curlAway = (stage: Element, section: Element) =>
  gsap.fromTo(stage, { clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)' }, {
    clipPath: () => `inset(0px 0px 0px 0px round 0px 0px 0px ${Math.round(Math.min(innerWidth, innerHeight) * 0.6)}px)`,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'bottom bottom', end: 'bottom 30%', scrub: true, invalidateOnRefresh: true },
  });
