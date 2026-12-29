import { Button } from '@/components/Button';
import { Finale } from '@/sections/Finale';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { services } from '@/content/services';
import { Faq } from '@/sections/Faq';
import { Pace } from '@/sections/Pace';
import { ServiceArt } from '@/sections/ServiceArt';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Web design, branding and motion services', description: 'Brand strategy, visual identity, web design and development, and motion, by one small team in Larissa, Greece.' });

/** The ground of each service. Two that follow each other are never the same. */
const GROUNDS: Record<string, string> = { 'web-design': 'on-surface', 'brand-strategy': 'on-blue', 'visual-identity': 'on-light' };

export default function Services() {
  return (
    <>
      <div>
        <PageHero title="Services"><p className="t-body-l">Four disciplines, one small team. Hire us for a single sprint or the whole journey from first workshop to launch day.</p></PageHero>
        <nav className="jump mount-block" aria-label="Jump to a service">
          <ul>{services.map(({ id, name, timeline }) => <li key={id}><a href={`#${id}`}><span className="t-h2">{name}</span><span className="jump__time t-label c-muted">{timeline}</span><span className="btn__tile" aria-hidden="true"><svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 1v9.4M2 6.6l4 4 4-4" /></svg></span></a></li>)}</ul>
        </nav>
      </div>

      {services.map(({ id, name, lead, text, included, timeline, idealFor, button }) => (
        <section key={id} id={id} className={`service ${GROUNDS[id] ?? ''}`} aria-labelledby={`${id}-title`}>
          <ServiceArt id={id} alive />
          <div className="service__text">
            <Title id={`${id}-title`} className="t-h2">{name}</Title>
            <p className="t-h5">{lead}</p>
            <p className="t-body c-muted">{text}</p>
            <ul className="service__list t-body" aria-label="What’s included">{included.map((item) => <li key={item}>{item}</li>)}</ul>
            <dl className="service__meta">
              <div><dt className="t-label c-muted">Timeline</dt><dd className="t-body-l">{timeline}</dd></div>
              <div><dt className="t-label c-muted">Ideal for</dt><dd className="t-body-l">{idealFor}</dd></div>
            </dl>
            <Button href={`/contact?need=${id}`} tone={/blue|light/.test(GROUNDS[id] ?? '') ? 'dark' : 'blue'}>{button}</Button>
          </div>
        </section>
      ))}

      <Pace />
      <Faq light />
      <Finale />
    </>
  );
}
