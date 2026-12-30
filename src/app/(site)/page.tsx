import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { Title } from '@/components/Title';
import { site } from '@/content';
import { getProjects } from '@/content/load';
import { About } from '@/sections/About';
import { Faq } from '@/sections/Faq';
import { Lanes } from '@/sections/Lanes';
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
      <section className="hero wrap">
        <div className="hero__panel panel">
          <Lanes />
          <div className="hero__title">
            <p className="t-label c-blue mount-block">Web design &amp; development</p>
            <OnMount className="t-hero" text={'Κάθε brand θέλει το\u00a0δικό του\u00a0site'} lang="el" dot />
          </div>
          <div className="hero__foot mount-block">
            <p className="t-body-l" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p>
            <Button href="/work" tone="cream">Explore work</Button>
            <p className="hero__bar t-label c-muted"><span>{site.place}</span><span>Scroll to explore</span></p>
          </div>
        </div>
      </section>

      {shown.length > 2 && <Sites projects={shown.map(({ slug, client, tags, cover, screen, phone }) => ({ slug, client, tags, cover, screen, phone }))} />}

      <section className="section intro" aria-labelledby="intro-title">
        <div className="stack"><p className="t-label c-muted">[ About Unfazed ]</p><Title id="intro-title" className="t-h1">Studio</Title></div>
        <div className="intro__text">
          <p className="t-lead" data-lines="">An independent studio building <span className="c-blue">{'brands\u00a0that\u00a0move.'}</span> We turn sharp strategy into identities, websites and motion that people remember.</p>
          <Button href="/contact">Get in touch</Button>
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
