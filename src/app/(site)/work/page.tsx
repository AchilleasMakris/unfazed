import type { Metadata } from 'next';
import { CallToAction } from '@/components/CallToAction';
import { PageHero } from '@/components/PageHero';
import { ProjectGrid } from '@/components/ProjectCard';
import { getProjects } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export async function generateMetadata(): Promise<Metadata> {
  const clients = [...new Set((await getProjects()).map((p) => p.client))].slice(0, 5);
  return pageMetadata('/work', { title: 'Work', description: `Live sites by Unfazed, a web design studio in Larissa: ${clients.join(', ')}.` });
}

export default async function Work() {
  return (
    <>
      <PageHero label="[ Selected work — 2024/26 ]" title="Work" intro="Identity systems, launches and motion-first websites for founders who refuse to blend in." meta={['Brand', 'Web', 'Motion', '(Scroll ↓)']} />
      <section className="work" aria-label="Projects"><ProjectGrid projects={await getProjects()} eager={2} heading="h2" replay /></section>
      <CallToAction />
    </>
  );
}
