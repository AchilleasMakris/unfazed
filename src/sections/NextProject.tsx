// The end of a project is the start of the next one: a sheet with the name of its client, then its
// website, which fills the window and is ready to be opened.
import Link from 'next/link';
import { ButtonFace } from '@/components/Button';
import { Screen, screenSources } from '@/components/Screen';
import type { Project } from '@/content';

/** Letters in the longest word, so that a name fills a narrow window whatever it is. An m or a w is wider than the others. */
const longest = (name: string) => Math.max(...name.split(/\s+/).map((word) => word.length + 0.6 * (word.match(/[mw]/gi)?.length ?? 0)));

export function NextProject({ project }: { project: Project }) {
  const { slug, client, title, tags, screen } = project;
  return (
    <>
      <div className="ending on-light">
        <p className="t-h5" data-held>Next project</p>
        <div className="ending__words"><p className="ending__name t-display" style={{ '--letters': longest(client) } as React.CSSProperties} data-text="rise">{client}</p><p className="t-body-l c-muted" data-held>{tags}</p></div>
      </div>
      <section className="next" aria-label="Next project">
        <Link className="next__link" href={`/work/${slug}`} data-follow data-stand="" data-site={screen && JSON.stringify(screenSources(project))}>
          <div className="next__site" data-travel><Screen project={project} /></div>
          <div className="window__plate">
            <p className="window__top t-label c-muted"><span>Next project</span><span>{tags}</span></p>
            <div className="plate__words"><p className="t-label c-muted">{client}</p><h2 className="t-h4">{title}</h2></div>
            <p className="btn btn--blue"><ButtonFace>View project</ButtonFace></p>
          </div>
        </Link>
      </section>
    </>
  );
}
