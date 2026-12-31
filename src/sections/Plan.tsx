import Image, { type StaticImageData } from 'next/image';
import type { Service } from '@/content/services';
import { Built } from './Built';
import amphoraBuilt from '@/drawings/plans/amphora-built.svg';
import amphoraPlan from '@/drawings/plans/amphora-plan.svg';
import butterflyBuilt from '@/drawings/plans/butterfly-built.svg';
import butterflyPlan from '@/drawings/plans/butterfly-plan.svg';
import horseBuilt from '@/drawings/plans/horse-built.svg';
import horsePlan from '@/drawings/plans/horse-plan.svg';
import octopusBuilt from '@/drawings/plans/octopus-built.svg';
import octopusPlan from '@/drawings/plans/octopus-plan.svg';
import owlBuilt from '@/drawings/plans/owl-built.svg';
import owlPlan from '@/drawings/plans/owl-plan.svg';
import peacockBuilt from '@/drawings/plans/peacock-built.svg';
import peacockPlan from '@/drawings/plans/peacock-plan.svg';
import storkBuilt from '@/drawings/plans/stork-built.svg';
import storkPlan from '@/drawings/plans/stork-plan.svg';
import storksBuilt from '@/drawings/plans/storks-built.svg';
import storksPlan from '@/drawings/plans/storks-plan.svg';

const PLANS: Record<Service['drawing'], readonly [plan: StaticImageData, built: StaticImageData, what: string]> = {
  amphora: [amphoraPlan, amphoraBuilt, 'an amphora with olive branches, its leaves in the wind'],
  butterfly: [butterflyPlan, butterflyBuilt, 'a butterfly beside the cocoon it came out of'],
  horse: [horsePlan, horseBuilt, 'a horse in the wind'],
  octopus: [octopusPlan, octopusBuilt, 'an octopus with a key under each of its eight arms'],
  owl: [owlPlan, owlBuilt, 'an owl on a branch with its eyes wide open'],
  peacock: [peacockPlan, peacockBuilt, 'a peacock with its long tail in the wind'],
  stork: [storkPlan, storkBuilt, 'a stork with a letter in its beak'],
  storks: [storksPlan, storksBuilt, 'three storks that fly in line'],
};

/** One of our drawings as a plan: lines, in the frame of a drawing program. The drawing itself lies on it, is shown when it is built (styles/pages.css), and then it moves (Built.tsx). */
export function Plan({ of }: { of: Service['drawing'] }) {
  const [plan, built, what] = PLANS[of];
  return <span className="plan"><Image src={plan} alt={`The plan of a drawing: ${what}`} unoptimized loading="lazy" /><Built src={built} name={of} /></span>;
}
