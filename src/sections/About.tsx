import { Button } from '@/components/Button';
import { Clock } from '@/components/Clock';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { site } from '@/content/site';
import { Founder } from './Founder';

/** Who is behind the studio, where it is, and when it is free. */
export async function About() {
  const { availability, launched } = await getSettings();
  return (
    <section className="about" aria-labelledby="about-title">
      <div className="about__text">
        <Title id="about-title" className="t-h1">{'Small team. Big\u00a0footprint'}</Title>
        <p className="t-body-l" data-appear data-y="30">We’re a small team of designers and developers in Larissa. No handoffs: the people you meet are the people who do the work.</p>
        <dl className="about__facts t-body-l" data-appear data-y="30">
          <div><dt className="c-muted">Studio</dt><dd>{site.place}, since {site.founded}</dd></div>
          <div><dt className="c-muted">Local time</dt><dd><Clock /></dd></div>
          <div><dt className="c-muted">Brands launched</dt><dd>{launched}</dd></div>
          <div><dt className="c-muted">Next free slot</dt><dd><span className="about__dot" aria-hidden="true" />{availability}</dd></div>
        </dl>
        <div data-appear data-y="30"><Button href="/contact">Start a project</Button></div>
      </div>
      <Founder />
    </section>
  );
}
