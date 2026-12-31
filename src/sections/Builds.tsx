import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { Title } from '@/components/Title';
import { getProjects } from '@/content/load';
import catBuilt from '@/drawings/plans/cat-built.svg';
import catPlan from '@/drawings/plans/cat-plan.svg';
import horseBuilt from '@/drawings/plans/horse-built.svg';
import horsePlan from '@/drawings/plans/horse-plan.svg';
import horsesBuilt from '@/drawings/plans/horses-built.svg';
import horsesPlan from '@/drawings/plans/horses-plan.svg';
import mountainBuilt from '@/drawings/plans/mountain-built.svg';
import mountainPlan from '@/drawings/plans/mountain-plan.svg';
import storkBuilt from '@/drawings/plans/stork-built.svg';
import storkPlan from '@/drawings/plans/stork-plan.svg';
import wheatBuilt from '@/drawings/plans/wheat-built.svg';
import wheatPlan from '@/drawings/plans/wheat-plan.svg';
import { BuildOnTouch } from './BuildOnTouch';

/** `to`: a project that shows it, or the service on this page. */
type Build = { name: string; text: string; to: string; plan: StaticImageData; built: StaticImageData; alt: string };

const BUILDS: readonly Build[] = [
  { name: 'Company websites', text: 'Who you are, what you do, how to reach you.', to: 'allie-wine-office', plan: horsePlan, built: horseBuilt, alt: 'The plan of a drawing: a horse in the wind' },
  { name: 'Portfolios', text: 'Your work first, and nothing in its way.', to: 'marios-chadoulos', plan: horsesPlan, built: horsesBuilt, alt: 'The plan of a drawing: three horses, one behind the other' },
  { name: 'Restaurant websites', text: 'From the kitchen to the menu to a table.', to: 'nonna-rossa', plan: wheatPlan, built: wheatBuilt, alt: 'The plan of a drawing: five ears of wheat' },
  { name: 'Web apps', text: 'When a page is not enough and people need a tool.', to: 'study-saga', plan: catPlan, built: catBuilt, alt: 'The plan of a drawing: a cat asleep on a keyboard' },
  { name: 'Email & forms', text: 'Your own address, and messages that arrive.', to: '#email-forms', plan: storkPlan, built: storkBuilt, alt: 'The plan of a drawing: a stork with a letter in its beak' },
  { name: 'Dashboards', text: 'Your numbers on one clear screen.', to: '#dashboards', plan: mountainPlan, built: mountainBuilt, alt: 'The plan of a drawing: a mountain, its peaks measured like a chart' },
];

/** What we can build, each on its plan: our own drawings as lines, in the frame of a drawing program. Under the pointer the plan becomes the drawing. */
export async function Builds() {
  const projects = await getProjects();
  return (
    <section id="builds" className="g builds" aria-labelledby="builds-title">
      <div className="pair">
        <div className="tile tile--fit"><Title id="builds-title" className="x-l">What we build</Title></div>
        <div className="tile tile--free"><p className="x-xs c-muted">Everything starts as a plan. Then we build it.</p></div>
      </div>
      <ul className="builds__list">
        {BUILDS.map(({ name, text, to, plan, built, alt }) => {
          const project = projects.find((p) => p.slug === to);
          const inside = (
            <>
              <span className="build__look"><Image src={plan} alt={alt} unoptimized loading="lazy" /><Image className="build__built" src={built} alt="" unoptimized loading="lazy" /></span>
              <span className="build__text">
                <span className="build__say"><span className="build__name x-m">{name}</span><span className="x-xs c-muted">{text}</span></span>
                <span className="build__go t-label"><span>{project ? <><span className="build__see">See </span>{project.client}</> : 'How it works'}</span><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2.5 2.5l9 9M11.5 4v7.5H4" /></svg></span>
              </span>
            </>
          );
          return <li key={name} className="build" data-rise="">{to.startsWith('#') ? <a className="build__link" href={to}>{inside}</a> : <Link className="build__link" href={project ? `/work/${to}` : '/work'}>{inside}</Link>}</li>;
        })}
      </ul>
      <BuildOnTouch />
    </section>
  );
}
