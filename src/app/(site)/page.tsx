import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { ProjectGrid } from '@/components/ProjectCard';
import { Standing } from '@/components/Standing';
import { Title } from '@/components/Title';
import { getProjects } from '@/content/load';
import wheat from '@/drawings/wheat.svg';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Horse } from '@/sections/Horse';
import { Process } from '@/sections/Process';
import { ServicesPanel } from '@/sections/ServicesPanel';
import { Yours } from '@/sections/Yours';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

const NUMBERS = ['', 'One', 'Two', 'Three', 'Four', 'Five'];

export default async function Home() {
  const shown = (await getProjects()).slice(0, 5);
  const number = NUMBERS[shown.length];
  return (
    <>
      <section className="g hero">
        <Horse />
        <div className="hero__lines" aria-hidden="true" />
        <a className="hero__base" href="#work"><span>Larissa, Greece</span><span>Scroll <span aria-hidden="true">↓</span></span></a>
        <div className="tile tile--free hero__title"><OnMount className="x-xl" text={'Every brand deserves\u00a0its own\u00a0site'} dot /></div>
        <div className="tile tile--free hero__text mount-block"><p className="x-s">We’re a small studio. We design and build every site from scratch.</p></div>
        <div className="hero__go cells mount-block"><Button href="/work" tone="cream">See the work</Button><Button href="/studio" tone="line">The studio</Button></div>
      </section>

      {shown.length > 2 && (
        <section id="work" className="g projects proof" aria-labelledby="work-title">
          <div className="tile tile--fit proof__head"><h2 id="work-title" className="x-l" data-lines=""><span>{number} brands.</span> <span>{number} sites.</span> <span className="c-blue">No two alike.</span></h2></div>
          <ProjectGrid projects={shown} />
        </section>
      )}

      <section className="g intro" aria-labelledby="intro-title">
        <Standing src={wheat} alt="Five ears of wheat from the plain of Larissa, leaning in the wind" name="wheat" />
        <div className="intro__text">
          <div className="tile tile--free">
          <Title id="intro-title" className="x-xs">Studio</Title>
          <p className="x-lead" data-lines="">An independent studio building <span className="c-blue">{'brands\u00a0that\u00a0move.'}</span> We turn sharp strategy into identities, websites and motion that people remember.</p>
          </div>
          <div className="cells"><Button href="/contact">Get in touch</Button></div>
        </div>
      </section>

      <ServicesPanel />
      <About />
      <Process />
      <Faq />
      <Yours />
    </>
  );
}
