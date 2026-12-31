import Image, { type StaticImageData } from 'next/image';
import type { Service } from '@/content/services';
import catBuilt from '@/drawings/plans/cat-built.svg';
import catPlan from '@/drawings/plans/cat-plan.svg';
import horseBuilt from '@/drawings/plans/horse-built.svg';
import horsePlan from '@/drawings/plans/horse-plan.svg';
import horsesBuilt from '@/drawings/plans/horses-built.svg';
import horsesPlan from '@/drawings/plans/horses-plan.svg';
import mountainBuilt from '@/drawings/plans/mountain-built.svg';
import mountainPlan from '@/drawings/plans/mountain-plan.svg';
import moveBuilt from '@/drawings/plans/move-built.svg';
import movePlan from '@/drawings/plans/move-plan.svg';
import redrawBuilt from '@/drawings/plans/redraw-built.svg';
import redrawPlan from '@/drawings/plans/redraw-plan.svg';
import storkBuilt from '@/drawings/plans/stork-built.svg';
import storkPlan from '@/drawings/plans/stork-plan.svg';
import wheatBuilt from '@/drawings/plans/wheat-built.svg';
import wheatPlan from '@/drawings/plans/wheat-plan.svg';

const PLANS: Record<Service['drawing'], readonly [plan: StaticImageData, built: StaticImageData, what: string]> = {
  cat: [catPlan, catBuilt, 'a cat asleep on a keyboard'],
  horse: [horsePlan, horseBuilt, 'a horse in the wind'],
  horses: [horsesPlan, horsesBuilt, 'three horses, one behind the other'],
  mountain: [mountainPlan, mountainBuilt, 'a mountain, its peaks measured like a chart'],
  move: [movePlan, moveBuilt, 'a hand that moves squares to their place'],
  redraw: [redrawPlan, redrawBuilt, 'a hand that draws a new line while old sheets fly away'],
  stork: [storkPlan, storkBuilt, 'a stork with a letter in its beak'],
  wheat: [wheatPlan, wheatBuilt, 'five ears of wheat'],
};

/** One of our drawings as a plan: lines, in the frame of a drawing program. The drawing itself lies on it, and is shown when it is built (styles/pages.css). */
export function Plan({ of }: { of: Service['drawing'] }) {
  const [plan, built, what] = PLANS[of];
  return <span className="plan"><Image src={plan} alt={`The plan of a drawing: ${what}`} unoptimized loading="lazy" /><Image className="plan__built" src={built} alt="" unoptimized loading="lazy" /></span>;
}
