import { Button } from '@/components/Button';
import { CallToAction } from '@/components/CallToAction';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { services, ways } from '@/content/services';
import { Faq } from '@/sections/Faq';
import { Process } from '@/sections/Process';
import { ServiceArt } from '@/sections/ServiceArt';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Services', description: 'Brand strategy, visual identity, web design and development, and motion, by one small team in Larissa, Greece.' });

export default function Services() {
  return (
    <>
      <PageHero title="Services"><p className="t-body-l">Four disciplines, one small team. Hire us for a single sprint or the whole journey from first workshop to launch day.</p></PageHero>

      <nav className="jump" aria-label="Jump to a service">
        <ul>{services.map(({ id, name }) => <li key={id}><a className="t-h5" href={`#${id}`}>{name}<span aria-hidden="true">↓</span></a></li>)}</ul>
      </nav>

      {services.map(({ id, name, lead, text, included, timeline, idealFor, button }) => (
        <section key={id} id={id} className="service" aria-labelledby={`${id}-title`}>
          <div className="service__picture" data-appear data-y="60" data-at="0.2"><ServiceArt id={id} className="is-on" /></div>
          <div className="service__text">
            <Title id={`${id}-title`} className="t-h2">{name}</Title>
            <p className="t-h5">{lead}</p>
            <p className="t-body c-muted">{text}</p>
            <ul className="service__list t-body" aria-label="What’s included">{included.map((item) => <li key={item}>{item}</li>)}</ul>
            <dl className="service__meta">
              <div><dt className="t-label c-muted">Timeline</dt><dd className="t-body-l">{timeline}</dd></div>
              <div><dt className="t-label c-muted">Ideal for</dt><dd className="t-body-l">{idealFor}</dd></div>
            </dl>
            <Button href="/contact" tone="light">{button}</Button>
          </div>
        </section>
      ))}

      <section className="ways" aria-labelledby="ways-title">
        <div className="ways__head">
          <Title id="ways-title" className="t-h1">Pick your pace</Title>
          <p className="t-body-l c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
        </div>
        <ul className="ways__cards">
          {ways.map(({ name, title, text, time }, i) => (
            <li key={name} className={`way${i === 1 ? ' on-blue' : ''}`} data-appear data-y="40" data-for="0.9" data-delay={i * 0.1} data-at="0.3">
              <div className="way__top"><p className="t-label c-muted">{name}</p><h3 className="t-h4">{title}</h3></div>
              <div className="way__bottom"><p className="t-body c-muted">{text}</p><div className="way__bar"><p className="t-body-l">{time}</p><Button href="/contact" tone={i === 1 ? 'dark' : 'light'}>Enquire</Button></div></div>
            </li>
          ))}
        </ul>
      </section>

      <Process />
      <Faq />
      <CallToAction />
    </>
  );
}
