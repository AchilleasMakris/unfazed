import Link from 'next/link';
import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { getProjects } from '@/content/load';
import { services } from '@/content/services';
import { BuildOnTouch } from './BuildOnTouch';
import { Plan } from './Plan';

/** What we build, each on its plan. Under the pointer the plan becomes the drawing. It leads to a project that shows it, or else to the form. `more`: the way from the homepage to what comes with each of them. */
export async function Builds({ more = false }: { more?: boolean }) {
  const projects = await getProjects();
  return (
    <section id="builds" className={`g builds${more ? ' builds--more' : ''}`} aria-labelledby="builds-title">
      <div className="pair">
        <div className="tile tile--fit"><Title id="builds-title" className="x-l">What we build</Title></div>
        <div className="tile tile--free"><p className="x-xs c-muted">We agree on the plan with you, then we build it.</p></div>
      </div>
      <ul className="builds__list">
        {services.map(({ id, name, text, drawing, project: slug }) => {
          const project = projects.find((p) => p.slug === slug);
          return (
            <li key={id} id={id} className="build" data-rise="">
              <Link className="build__link" href={project ? `/work/${project.slug}` : `/contact?need=${id}`}>
                <span className="build__look"><Plan of={drawing} /></span>
                <span className="build__text">
                  <span className="build__say"><span className="build__name x-m">{name}</span><span className="x-xs c-muted">{text}</span></span>
                  <span className="build__go t-label"><span>{project ? <><span className="build__see">See </span>{project.client}</> : 'Ask about it'}</span><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2.5 2.5l9 9M11.5 4v7.5H4" /></svg></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {more && <div className="builds__more"><Button href="/services#every" tone="cream">What’s included</Button></div>}
      <BuildOnTouch />
    </section>
  );
}
