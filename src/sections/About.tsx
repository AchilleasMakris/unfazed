import Image from 'next/image';
import { More } from '@/components/Button';
import { Title } from '@/components/Title';
import { site } from '@/content/site';

/** Who is behind the studio and what it stands for. The facts are on the studio page. */
export function About() {
  return (
    <section className="section grid person" aria-labelledby="about-title">
      <figure className="person__photo">
        <div data-show><Image src="/founder-portrait.jpg" alt={`${site.founder}, ${site.role}`} fill sizes="(max-width: 809px) 96vw, 32vw" quality={85} /></div>
        <figcaption><span className="t-body-l">{site.founder}</span><span className="t-label c-muted">{site.role}</span></figcaption>
      </figure>
      <div className="person__text">
        <Title id="about-title" className="t-h2">{'Small team. Big\u00a0footprint'}</Title>
        <p className="t-lead">{'An independent studio building brands that\u00a0move. We turn sharp strategy into identities, websites and motion that people remember.'}</p>
        <p className="t-body-l c-muted">We’re a small team of designers and developers in Larissa. No handoffs: the people you meet are the people who do the work.</p>
        <More href="/studio">About the studio</More>
      </div>
    </section>
  );
}
