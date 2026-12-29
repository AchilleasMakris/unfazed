import type { Metadata } from 'next';
import { Finale } from '@/sections/Finale';
import { PageHero } from '@/components/PageHero';
import { getProjects } from '@/content/load';
import { Projects } from '@/sections/Projects';
import { pageMetadata } from '../../RootShell';

export async function generateMetadata(): Promise<Metadata> {
  const clients = [...new Set((await getProjects()).map((p) => p.client))].slice(0, 5);
  return pageMetadata('/work', { title: 'Website projects', description: `Websites by Unfazed, a web design studio in Larissa: ${clients.join(', ')}.` });
}

export default async function Work() {
  return (
    <>
      <div>
        <PageHero title="Work"><p className="t-body-l">Websites and web apps, each designed and built from scratch.</p></PageHero>
        <section aria-label="Projects"><Projects projects={await getProjects()} /></section>
      </div>
      <Finale />
    </>
  );
}
