import { ProjectCard } from '@/components/ProjectCard';
import type { Project } from '@/content';

/** The end of a project leads to the next one. */
export function NextProject({ project }: { project: Project }) {
  return (
    <section className="section next" aria-labelledby="next-title">
      <h2 id="next-title" className="t-h5 c-accent">Next project</h2>
      <ProjectCard project={project} row sizes="(max-width: 809px) 96vw, 64vw" />
    </section>
  );
}
