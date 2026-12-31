import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { ProjectGrid } from '@/components/ProjectCard';
import { getProjects } from '@/content/load';
import horses from '@/drawings/three-horses.svg';
import { CallToAction } from '@/sections/CallToAction';
import { pageMetadata } from '../../RootShell';

export async function generateMetadata(): Promise<Metadata> {
  const clients = [...new Set((await getProjects()).map((p) => p.client))].slice(0, 5);
  return pageMetadata('/work', { title: 'Website projects', description: `Websites by Unfazed, a web design studio in Larissa: ${clients.join(', ')}.` });
}

export default async function Work() {
  return (
    <>
      <PageHero title="Work" drawing={{ src: horses, alt: 'Three horses side by side, each with a mane of its own', name: 'horses' }} text="Every project is designed and coded from scratch. Open one to read about the client and the site." />
      <section className="g projects" aria-label="Projects"><ProjectGrid projects={await getProjects()} first={2} as="h2" /></section>
      <CallToAction />
    </>
  );
}
