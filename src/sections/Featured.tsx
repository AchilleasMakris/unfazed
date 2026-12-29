import { More } from '@/components/Button';
import { ProjectCard } from '@/components/ProjectCard';
import { Title } from '@/components/Title';
import type { Project } from '@/content';

/** More projects on the homepage, in pairs. The first one is in the opening. */
export function Featured({ projects }: { projects: readonly Project[] }) {
  return (
    <section className="section" aria-labelledby="featured-title">
      <div className="head"><Title id="featured-title" className="t-h2">Featured work</Title></div>
      <ul className="featured">
        {projects.map((project, i) => (
          <li key={project.slug}><ProjectCard project={project} sizes="(max-width: 809px) 96vw, 48vw" delay={i % 2 ? 0.1 : undefined} /></li>
        ))}
      </ul>
      <p className="section__end"><More href="/work">All work</More></p>
    </section>
  );
}
