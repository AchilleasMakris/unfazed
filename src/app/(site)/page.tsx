import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { Road } from '@/components/Road';
import { Title } from '@/components/Title';
import { getProjects } from '@/content/load';
import { introRoad } from '@/content/roads';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Horse } from '@/sections/Horse';
import { Process } from '@/sections/Process';
import { ServicesPanel } from '@/sections/ServicesPanel';
import { Sites } from '@/sections/Sites';
import { Yours } from '@/sections/Yours';
import { pageMetadata } from '../RootShell';

export const metadata = pageMetadata('/');

export default async function Home() {
  const shown = (await getProjects()).slice(0, 5);
  return (
    <>
      <section className="g hero">
        <Horse />
        <div className="hero__lines" aria-hidden="true" />
        <a className="hero__base" href="#work" lang="el"><span>Λάρισα, Ελλάδα</span><span>Κύλισε <span aria-hidden="true">↓</span></span></a>
        <div className="hero__title"><OnMount className="x-xl" text={'Κάθε brand θέλει το\u00a0δικό του\u00a0site'} lang="el" dot /></div>
        <p className="hero__text x-s mount-block" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p>
        <div className="hero__go cells mount-block" lang="el"><Button href="/work" tone="cream">Η δουλειά</Button><Button href="/studio" tone="line">Το στούντιο</Button></div>
      </section>

      {shown.length > 2 && <Sites projects={shown.map(({ slug, client, tags, cover, screen, phone }) => ({ slug, client, tags, cover, screen, phone }))} />}

      <section className="g intro" aria-labelledby="intro-title">
        <Road lays={introRoad} />
        <div className="intro__text">
          <Title id="intro-title" className="x-xs">Studio</Title>
          <p className="x-m" data-lines="">An independent studio building <span className="c-blue">{'brands\u00a0that\u00a0move.'}</span> We turn sharp strategy into identities, websites and motion that people remember.</p>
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
