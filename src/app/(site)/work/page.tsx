import { CallToAction } from '@/components/CallToAction';
import { PageHero } from '@/components/PageHero';
import { ProjectGrid } from '@/components/ProjectCard';
import { getProjects } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/work', { title: 'Work', description: 'Live sites by Unfazed: a robotic car wash, an architecture studio, a wine office, an Italian restaurant and a study app.' });

export default async function Work() {
  return (
    <>
      <PageHero label="[ Selected work — 2024/26 ]" title="Work" intro="Identity systems, launches and motion-first websites for founders who refuse to blend in." meta={['Brand', 'Web', 'Motion', '(Scroll ↓)']} />
      <section className="work" aria-label="Projects"><ProjectGrid projects={await getProjects()} eager={2} heading="h2" replay /></section>
      <CallToAction />
    </>
  );
}
