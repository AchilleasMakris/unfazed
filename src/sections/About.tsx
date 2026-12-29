import Image from 'next/image';
import { Button } from '@/components/Button';
import { Clock } from '@/components/Clock';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { site } from '@/content/site';

/** Who is behind the studio, where it is, and when it is free. */
export async function About() {
  const { availability, launched } = await getSettings();
  return (
    <section className="section grid person" aria-labelledby="about-title">
      <figure className="person__photo">
        <div data-show><Image src="/founder-portrait.jpg" alt={`${site.founder}, ${site.role}`} fill sizes="(max-width: 809px) 96vw, 40vw" quality={85} /></div>
        <figcaption><span className="t-body-l">{site.founder}</span> <span className="t-label c-muted">{site.role}</span></figcaption>
      </figure>
      <div className="person__text">
        <Title id="about-title" className="t-h2">{'Small team. Big\u00a0footprint'}</Title>
        <p className="t-body-l c-muted">We’re a small team of designers and developers in Larissa. No handoffs: the people you meet are the people who do the work.</p>
        <dl className="list t-body-l">
          <div><dt className="c-muted">Studio</dt><dd>{site.place}, since {site.founded}</dd></div>
          <div><dt className="c-muted">Local time</dt><dd><Clock /></dd></div>
          <div><dt className="c-muted">Brands launched</dt><dd>{launched}</dd></div>
          <div><dt className="c-muted">Next free slot</dt><dd>{availability}</dd></div>
        </dl>
        <Button href="/contact">Start a project</Button>
      </div>
    </section>
  );
}
