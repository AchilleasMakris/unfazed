import { Finale } from '@/sections/Finale';
import { getProjects } from '@/content/load';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Opening } from '@/sections/Opening';
import { Method } from '@/sections/Method';
import { ServicesPanel } from '@/sections/ServicesPanel';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

export default async function Home() {
  const projects = await getProjects();
  return (
    <>
      <Opening projects={projects.slice(0, 5)} />
      <ServicesPanel />
      <About />
      <Method />
      <Faq />
      <Finale />
    </>
  );
}
