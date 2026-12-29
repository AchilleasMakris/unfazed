import { More } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { ProjectCard } from '@/components/ProjectCard';
import type { Project } from '@/content';
import { site } from '@/content/site';

/** The homepage opens with the headline, two lines that fill the page and four on a phone, and goes straight to the first project. */
export function Hero({ project }: { project?: Project }) {
  return (
    <section className="hero">
      <OnMount className="t-hero" text={'Κάθε brand θέλει το\u00a0δικό του\u00a0site'} lang="el" dot />
      <div className="hero__foot mount-block">
        <div className="hero__intro">
          <p className="t-body-l" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p>
          <More href="/work">Explore work</More>
        </div>
        <p className="hero__place t-body-l">Web design &amp; development<br /><span className="c-muted">{site.place}</span></p>
      </div>
      {project && <div className="hero__work mount-block"><ProjectCard project={project} as="h2" first sizes="96vw" /></div>}
    </section>
  );
}
