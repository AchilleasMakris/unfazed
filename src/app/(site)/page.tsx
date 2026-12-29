import { Finale } from '@/sections/Finale';
import { getProjects } from '@/content/load';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Featured } from '@/sections/Featured';
import { Hero } from '@/sections/Hero';
import { Method } from '@/sections/Method';
import { ServicesList } from '@/sections/ServicesList';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

export default async function Home() {
  const projects = await getProjects();
  return (
    <>
      <Hero project={projects[0]} />
      <Featured projects={projects.slice(1, 5)} />
      <About />
      <ServicesList />
      <Method />
      <Faq />
      <Finale />
    </>
  );
}
