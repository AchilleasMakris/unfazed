import { ProjectCard } from '@/components/ProjectCard';
import { Title } from '@/components/Title';
import type { Project } from '@/content';

/** The end of a project leads to the next one. */
export function NextProject({ project }: { project: Project }) {
  return (
    <section className="section next" aria-labelledby="next-title">
      <div className="head"><Title id="next-title" className="t-h2">Next project</Title></div>
      <ProjectCard project={project} row sizes="(max-width: 809px) 96vw, 64vw" />
    </section>
  );
}
