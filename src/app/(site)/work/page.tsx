import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { ProjectGrid } from '@/components/ProjectCard';
import { getProjects } from '@/content/load';
import { CallToAction } from '@/sections/CallToAction';
import { pageMetadata } from '../../RootShell';

export async function generateMetadata(): Promise<Metadata> {
  const clients = [...new Set((await getProjects()).map((p) => p.client))].slice(0, 5);
  return pageMetadata('/work', { title: 'Website projects', description: `Websites by Unfazed, a web design studio in Larissa: ${clients.join(', ')}.` });
}

export default async function Work() {
  return (
    <>
      <PageHero label="[ Selected work ]" title="Work" meta={['Design', 'Development', 'Motion']}><p className="t-body-l">Websites and web apps, each designed and built from scratch.</p></PageHero>
      <section className="wrap" aria-label="Projects"><ProjectGrid projects={await getProjects()} first={2} as="h2" /></section>
      <CallToAction />
    </>
  );
}
