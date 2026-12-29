import { Button } from '@/components/Button';
import { Finale } from '@/sections/Finale';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { services, ways } from '@/content/services';
import { Faq } from '@/sections/Faq';
import { ServiceArt } from '@/sections/ServiceArt';
import { Sheets } from '@/sections/Sheets';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Services', description: 'Brand strategy, visual identity, web design and development, and motion, by one small team in Larissa, Greece.' });

const GROUNDS = ['on-blue', 'on-light', 'service--surface', 'service--night'];

export default function Services() {
  return (
    <>
      <PageHero title="Services" lanes="down"><p className="t-body-l">Four disciplines, one small team. Hire us for a single sprint or the whole journey from first workshop to launch day.</p></PageHero>

      <nav className="jump" aria-label="Jump to a service">
        <ul>{services.map(({ id, name }) => <li key={id}><a className="t-h5" href={`#${id}`}>{name}<span aria-hidden="true">↓</span></a></li>)}</ul>
      </nav>

      <Sheets>{services.map(({ id, name, lead, text, included, timeline, idealFor, button }, i) => (
        <section key={id} id={id} className={`service ${GROUNDS[i % GROUNDS.length]}`} data-bend aria-labelledby={`${id}-title`}>
          <ServiceArt id={id} />
          <div className="service__text">
            <Title id={`${id}-title`} className="t-h2">{name}</Title>
            <p className="t-h5">{lead}</p>
            <p className="t-body c-muted">{text}</p>
            <ul className="service__list t-body" aria-label="What’s included">{included.map((item) => <li key={item}>{item}</li>)}</ul>
            <dl className="service__meta">
              <div><dt className="t-label c-muted">Timeline</dt><dd className="t-body-l">{timeline}</dd></div>
              <div><dt className="t-label c-muted">Ideal for</dt><dd className="t-body-l">{idealFor}</dd></div>
            </dl>
            <Button href="/contact" tone={i < 2 ? 'dark' : 'light'}>{button}</Button>
          </div>
        </section>
      ))}</Sheets>

      <section className="ways" aria-labelledby="ways-title">
        <div className="ways__head">
          <Title id="ways-title" className="t-h1">Pick your pace</Title>
          <p className="t-body-l c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
        </div>
        <ul className="ways__cards">
          {ways.map(({ name, title, text, time }, i) => (
            <li key={name} className={`way${i === 1 ? ' on-blue' : ''}`}>
              <div className="way__top"><p className="t-label c-muted">{name}</p><h3 className="t-h4">{title}</h3></div>
              <div className="way__bottom"><p className="t-body c-muted">{text}</p><div className="way__bar"><p className="t-body-l">{time}</p><Button href="/contact" tone={i === 1 ? 'dark' : 'light'}>Enquire</Button></div></div>
            </li>
          ))}
        </ul>
      </section>

      <Faq arrives />
      <Finale />
    </>
  );
}
