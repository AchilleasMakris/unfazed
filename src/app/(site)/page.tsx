import { Button } from '@/components/Button';
import { CallToAction } from '@/components/CallToAction';
import { OnMount } from '@/components/OnMount';
import { ProjectGrid } from '@/components/ProjectCard';
import { Title } from '@/components/Title';
import { site } from '@/content';
import { getProjects } from '@/content/load';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Lanes } from '@/sections/Lanes';
import { Process } from '@/sections/Process';
import { ServicesPanel } from '@/sections/ServicesPanel';
import { Ticker } from '@/sections/Ticker';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

export default async function Home() {
  const projects = await getProjects();
  const clients = [...new Set(projects.map((p) => p.client))];
  return (
    <>
      <section className="hero">
        <div className="hero__cover">
          <Lanes />
          <div className="hero__title">
            <p className="t-body-l c-accent">Web design &amp; development</p>
            <OnMount className="t-hero" text="Κάθε brand θέλει το δικό του site" lang="el" dot="word" y={48} each={0.04} duration={0.75} />
          </div>
          <div className="hero__sign">
            <div className="hero__intro"><p className="t-body-l" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p><Button href="/work">Explore work</Button></div>
            <div className="hero__bar t-label c-muted"><p>{site.place}</p><p>Scroll to explore</p></div>
          </div>
        </div>
      </section>

      <section className="clients" aria-labelledby="clients-title">
        <h2 id="clients-title" className="sr-only">Selected clients</h2>
        <Ticker names={clients} />
      </section>

      <section className="intro">
        <h2 className="t-h5 c-accent">The studio</h2>
        <div className="intro__text">
          <p className="t-lead" data-text="fade">An independent studio building <span className="c-accent">brands that move.</span> We turn sharp strategy into identities, websites and motion that people remember.</p>
          <Button href="/contact">Get in touch</Button>
        </div>
      </section>

      <section className="featured">
        <div className="featured__head">
          <Title className="t-h1">Featured work</Title>
          <Button href="/work" tone="light">All work</Button>
        </div>
        <ProjectGrid projects={projects.slice(0, 5)} />
      </section>

      <ServicesPanel />
      <About />
      <Process autoPlay />
      <Faq />
      <CallToAction />
    </>
  );
}
