import { Button } from '@/components/Button';
import { ProjectCard } from '@/components/ProjectCard';
import { Title } from '@/components/Title';
import type { Project } from '@/content';

/** The projects on the homepage: the first one across the page, the others in pairs. */
export function Featured({ projects }: { projects: readonly Project[] }) {
  return (
    <section className="section" aria-labelledby="featured-title">
      <div className="section__head">
        <Title id="featured-title" className="t-h2">Featured work</Title>
        <Button href="/work">All work</Button>
      </div>
      <ul className="featured">
        {projects.map((project, i) => (
          <li key={project.slug}><ProjectCard project={project} sizes={i ? '(max-width: 809px) 96vw, 48vw' : '96vw'} delay={i && i % 2 === 0 ? 0.1 : undefined} /></li>
        ))}
      </ul>
    </section>
  );
}
