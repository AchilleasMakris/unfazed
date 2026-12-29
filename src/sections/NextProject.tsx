// The end of a project is the start of the next one: a sheet with the name of its client, then its
// website, which fills the window and is ready to be opened.
import Link from 'next/link';
import { ButtonFace } from '@/components/Button';
import { Screen, screenSources } from '@/components/Screen';
import type { Project } from '@/content';

export function NextProject({ project }: { project: Project }) {
  const { slug, client, title, tags, screen } = project;
  return (
    <>
      <div className="ending on-light">
        <p className="t-h5">Next project</p>
        <div className="ending__words"><p className="ending__name t-display" data-text="rise">{client}</p><p className="t-body-l c-muted">{tags}</p></div>
      </div>
      <section className="next" aria-label="Next project">
        <Link className="next__link" href={`/work/${slug}`} data-site={screen && JSON.stringify(screenSources(project))}>
          <div className="next__site" data-travel><Screen project={project} /></div>
          <div className="window__plate">
            <p className="window__top t-label c-muted"><span>Next project</span><span>{client}</span></p>
            <h2 className="t-h4">{title}</h2>
            <p className="btn btn--blue"><ButtonFace>View project</ButtonFace></p>
          </div>
        </Link>
      </section>
    </>
  );
}
