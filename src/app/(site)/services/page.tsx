import Image from 'next/image';
import { Button } from '@/components/Button';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import { services, ways } from '@/content/services';
import { CallToAction } from '@/sections/CallToAction';
import { Faq } from '@/sections/Faq';
import { Process } from '@/sections/Process';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Web design, branding and motion services', description: 'Brand strategy, visual identity, web design and development, and motion, by one small team in Larissa, Greece.' });

export default function Services() {
  return (
    <>
      <PageHero label="[ What we do ]" title="Services"><p className="t-body-l">Four disciplines, one small team. Hire us for a single sprint or the whole journey from first workshop to launch day.</p></PageHero>
      <nav className="section jump mount-block" aria-label="Jump to a service">
        <ul>{services.map(({ id, name }) => <li key={id}><a className="t-h6" href={`#${id}`}>{name}<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 1.5v11M2.5 8L7 12.5 11.5 8" /></svg></a></li>)}</ul>
      </nav>

      {services.map(({ id, name, image, lead, text, included, timeline, idealFor, button }, i) => (
        <section key={id} id={id} className="wrap" aria-labelledby={`${id}-title`}>
          <div className={`service${i % 2 ? ' panel' : ''}`}>
            <Title id={`${id}-title`} className="t-h2">{name}</Title>
            <div className="service__image" data-settle=""><Image src={image.src} alt={image.alt} fill quality={85} sizes="(max-width: 1199px) 96vw, 44vw" /></div>
            <div className="service__text">
              <div className="stack"><p className="t-h6">{lead}</p><p className="t-body c-muted">{text}</p></div>
              <div>
                <h3 className="t-label c-muted">What’s included</h3>
                <ul className="service__list t-body">{included.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <dl className="service__meta">
                <div><dt className="t-label c-muted">Timeline</dt><dd className="t-body">{timeline}</dd></div>
                <div><dt className="t-label c-muted">Ideal for</dt><dd className="t-body">{idealFor}</dd></div>
              </dl>
              <Button href={`/contact?need=${id}`}>{button}</Button>
            </div>
          </div>
        </section>
      ))}

      <section className="section ways" aria-labelledby="ways-title">
        <div className="ways__head">
          <div className="stack"><p className="t-label c-muted">[ Ways to work together ]</p><Title id="ways-title" className="t-h2">Pick your pace</Title></div>
          <p className="t-body c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
        </div>
        <ul className="ways__cards">
          {ways.map(({ id, name, title, text, time }, i) => (
            <li key={id} className={`way${i === 1 ? ' way--blue' : ''}`} data-rise="">
              <div className="stack"><h3 className="t-label">{name}</h3><p className="t-h6">{title}</p></div>
              <div className="way__foot">
                <p className="t-body c-muted">{text}</p>
                <div className="way__bar"><p className="t-label"><span className="sr-only">Takes </span>{time}</p><Button href={`/contact?pace=${id}`} tone={i === 1 ? 'ink' : 'cream'}>Enquire<span className="sr-only"> about {name}</span></Button></div>
              </div>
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
