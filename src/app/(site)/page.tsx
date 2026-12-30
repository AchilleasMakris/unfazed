import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { Standing } from '@/components/Standing';
import { Title } from '@/components/Title';
import { getProjects } from '@/content/load';
import wheat from '@/drawings/wheat.svg';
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
        <div className="tile hero__title"><OnMount className="x-xl" text={'Κάθε brand θέλει το\u00a0δικό του\u00a0site'} lang="el" dot /></div>
        <div className="tile hero__text mount-block" lang="el"><p className="x-s">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p></div>
        <div className="hero__go cells mount-block" lang="el"><Button href="/work" tone="cream">Η δουλειά</Button><Button href="/studio" tone="line">Το στούντιο</Button></div>
      </section>

      {shown.length > 2 && <Sites projects={shown.map(({ slug, client, title, tags, cover, screen, phone, film }) => ({ slug, client, title, tags, cover, screen, phone, film }))} />}

      <section className="g intro" aria-labelledby="intro-title">
        <Standing src={wheat} alt="Five ears of wheat from the plain of Larissa, leaning in the wind" name="wheat" />
        <div className="intro__text">
          <div className="tile">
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
