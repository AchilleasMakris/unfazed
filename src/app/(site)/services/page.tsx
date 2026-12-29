import { More } from '@/components/Button';
import { Finale } from '@/sections/Finale';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { services } from '@/content/services';
import { Faq } from '@/sections/Faq';
import { Pace } from '@/sections/Pace';
import { ServiceArt } from '@/sections/ServiceArt';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Web design, branding and motion services', description: 'Brand strategy, visual identity, web design and development, and motion, by one small team in Larissa, Greece.' });

export default function Services() {
  return (
    <>
      <div>
        <PageHero title="Services"><p className="t-body-l">Four disciplines, one small team. Hire us for a single sprint or the whole journey from first workshop to launch day.</p></PageHero>
        <nav className="jump mount-block" aria-label="Jump to a service">
          <ul>{services.map(({ id, name }) => <li key={id}><a className="t-body-l" href={`#${id}`}>{name}<svg className="arrow" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 1v9.4M2 6.6l4 4 4-4" /></svg></a></li>)}</ul>
        </nav>
      </div>

      {services.map(({ id, name, lead, text, included, timeline, idealFor, button }) => (
        <section key={id} id={id} className="section grid service" aria-labelledby={`${id}-title`}>
          <ServiceArt id={id} />
          <div className="service__text">
            <Title id={`${id}-title`} className="t-h2">{name}</Title>
            <p className="t-h4">{lead}</p>
            <p className="t-body c-muted">{text}</p>
            <ul className="service__list t-body" aria-label="What’s included">{included.map((item) => <li key={item}>{item}</li>)}</ul>
            <dl className="service__meta">
              <div><dt className="t-label c-muted">Timeline</dt><dd className="t-body-l">{timeline}</dd></div>
              <div><dt className="t-label c-muted">Ideal for</dt><dd className="t-body-l">{idealFor}</dd></div>
            </dl>
            <More href={`/contact?need=${id}`}>{button}</More>
          </div>
        </section>
      ))}

      <Pace />
      <Faq />
      <Finale />
    </>
  );
}
