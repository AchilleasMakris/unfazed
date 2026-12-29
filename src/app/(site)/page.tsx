import { Finale } from '@/sections/Finale';
import { getProjects } from '@/content/load';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Featured } from '@/sections/Featured';
import { Hero } from '@/sections/Hero';
import { Method } from '@/sections/Method';
import { ServicesList } from '@/sections/ServicesList';
import { Statement } from '@/sections/Statement';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

export default async function Home() {
  const projects = await getProjects();
  return (
    <>
      <Hero />
      <Featured projects={projects.slice(0, 5)} />
      <Statement />
      <ServicesList />
      <About />
      <Method />
      <Faq />
      <Finale />
    </>
  );
}
