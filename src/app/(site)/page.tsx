import { Button } from '@/components/Button';
import { CallToAction } from '@/components/CallToAction';
import { Title } from '@/components/Title';
import { getProjects } from '@/content/load';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Opening } from '@/sections/Opening';
import { Method } from '@/sections/Method';
import { ServicesPanel } from '@/sections/ServicesPanel';
import { Ticker } from '@/sections/Ticker';
import { Windows } from '@/sections/Windows';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

export default async function Home() {
  const projects = await getProjects();
  const clients = [...new Set(projects.map((p) => p.client))];
  return (
    <>
      <Opening />

      <section className="featured" aria-labelledby="work-title">
        <div className="featured__head">
          <Title id="work-title" className="t-h1">Featured work</Title>
          <Button href="/work" tone="light">All work</Button>
        </div>
        <Windows projects={projects.slice(0, 5)} />
      </section>

      <section className="clients" aria-labelledby="clients-title">
        <h2 id="clients-title" className="sr-only">Selected clients</h2>
        <Ticker names={clients} />
      </section>

      <ServicesPanel />
      <About />
      <Method />
      <Faq />
      <CallToAction />
    </>
  );
}
