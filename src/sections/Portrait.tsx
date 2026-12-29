import Image from 'next/image';
import { Clock } from '@/components/Clock';
import { Title } from '@/components/Title';
import { site } from '@/content/site';

/** The founder says hello, next to the facts about the studio. */
export function Portrait({ launched, availability }: { launched: string; availability: string }) {
  return (
    <section className="section grid person person--large on-surface" aria-labelledby="portrait-title">
      <figure className="person__photo">
        <div data-show><Image src="/founder-portrait.jpg" alt={`${site.founder}, ${site.role}`} fill sizes="(max-width: 809px) 96vw, 40vw" quality={85} /></div>
        <figcaption><span className="t-body-l">{site.founder}</span><span className="t-label c-muted">{site.role}</span></figcaption>
      </figure>
      <div className="person__text">
        <Title id="portrait-title" className="t-h2">{site.note[0].replace(/\.$/, '')}</Title>
        <div className="person__note t-body-l">{site.note.slice(1).map((line) => <p key={line}>{line}</p>)}</div>
        <dl className="list t-body-l">
          <div><dt className="c-muted">Studio</dt><dd>{site.place}, since {site.founded}</dd></div>
          <div><dt className="c-muted">Local time</dt><dd><Clock /></dd></div>
          <div><dt className="c-muted">Brands launched</dt><dd>{launched}</dd></div>
          <div><dt className="c-muted">Next free slot</dt><dd>{availability}</dd></div>
        </dl>
      </div>
    </section>
  );
}
