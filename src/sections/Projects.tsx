import { ProjectCard } from '@/components/ProjectCard';
import type { Project } from '@/content';

/** All projects, one row each: the website on the left, what it is on the right. */
export function Projects({ projects }: { projects: readonly Project[] }) {
  return (
    <ul className="projects">
      {projects.map((project, i) => <li key={project.slug}><ProjectCard project={project} as="h2" row first={i === 0} sizes="(max-width: 809px) 96vw, 64vw" /></li>)}
    </ul>
  );
}
