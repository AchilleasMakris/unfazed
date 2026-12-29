import { Button } from '@/components/Button';
import { CallToAction } from '@/components/CallToAction';
import { OnMount } from '@/components/OnMount';
import { ProjectGrid } from '@/components/ProjectCard';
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

const clients = ['Swish', 'Nonna Rossa', 'ALLIÉ Wine Office', 'Marios Chadoulos', 'Study Saga'];

export default async function Home() {
  const projects = await getProjects();
  return (
    <>
      <section className="hero">
        <div className="hero__cover on-dark">
          <Lanes />
          <div className="hero__title">
            <p className="t-label c-blue">Web design &amp; development</p>
            <OnMount className="t-hero c-cream" text="Κάθε brand θέλει το δικό του site" lang="el" dot="word" y={48} each={0.04} duration={0.75} />
          </div>
          <div className="hero__sign">
            <div className="hero__intro"><p className="t-body c-cream" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p><Button href="/work">Explore work</Button></div>
            <div className="hero__bar t-label c-cream"><p>{site.place}</p><p>Scroll to explore</p></div>
          </div>
        </div>
      </section>

      <section className="clients" aria-labelledby="clients-title">
        <h2 id="clients-title" className="t-label c-muted">Selected clients</h2>
        <Ticker names={clients} />
      </section>

      <section className="intro">
        <div className="intro__head">
          <p className="t-label c-muted">[ 01 / About Unfazed ]</p>
          <h2 className="t-display-l" data-text="rise" data-y="48" data-each="0.06">Studio<span className="c-deep">.</span></h2>
        </div>
        <div className="intro__text">
          <p className="t-lead" data-text="fade">An independent studio building <span className="c-deep">brands that move.</span> We turn sharp strategy into identities, websites and motion that people remember.</p>
          <Button href="/contact">Get in touch</Button>
        </div>
      </section>

      <section className="featured">
        <div className="featured__head">
          <div className="featured__title">
            <p className="t-label c-muted">[ 02 / Projects ]</p>
            <h2 className="t-h1" data-text="rise" data-y="48" data-each="0.06">Featured work<span className="c-deep">.</span></h2>
          </div>
          <div className="featured__side">
            <p className="t-caption">Identity systems, product launches and motion-first websites for founders who refuse to blend in.</p>
            <Button href="/work" tone="dark">All work</Button>
          </div>
        </div>
        <ProjectGrid projects={projects.slice(0, 5)} />
      </section>

      <div className="services-wrap"><ServicesPanel /></div>
      <About />
      <Process autoPlay />
      <Faq />
      <CallToAction />
    </>
  );
}
