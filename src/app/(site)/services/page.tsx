import Image from 'next/image';
import { Button } from '@/components/Button';
import { CallToAction } from '@/components/CallToAction';
import { PageHero } from '@/components/PageHero';
import { services, ways } from '@/content/services';
import { Faq } from '@/sections/Faq';
import { Process } from '@/sections/Process';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Services', description: 'Brand strategy, visual identity, web design and development, and motion, by one small team in Larissa, Greece.' });

const two = (i: number) => String(i + 1).padStart(2, '0');

export default function Services() {
  return (
    <>
      <PageHero label="[ What we do ]" title="Services" intro="Four disciplines, one small team. Hire us for a single sprint or the whole journey from first workshop to launch day." meta={['Strategy', 'Identity', 'Web & Motion', '(4 services ↓)']} />

      <nav className="jump" aria-label="Jump to a service">
        <p className="t-label c-muted">[ Jump to a service ]</p>
        <ul className="jump__grid">
          {services.map(({ id, name }, i) => (
            <li key={id}><a href={`#${id}`}><span className="jump__top t-label c-muted"><span>({two(i)})</span><span className="c-deep" aria-hidden="true">↓</span></span><span className="t-h6">{name}</span></a></li>
          ))}
        </ul>
      </nav>

      {services.map(({ id, name, image, lead, text, included, timeline, idealFor, button }, i) => {
        const dark = i % 2 === 1;
        return (
          <section key={id} id={id} className={`service${dark ? ' service--dark on-dark' : ''}`} aria-labelledby={`${id}-title`}>
            <div className="service__head">
              <p className="t-label service__soft">[ {two(i)} ] Service</p>
              <h2 id={`${id}-title`} className="t-h2" data-text="rise" data-y="48" data-each="0.06">{name}<span className={dark ? 'c-blue' : 'c-deep'}>.</span></h2>
            </div>
            <div className="service__body">
              <div className="service__image" data-appear data-y="60" data-at="0.2" data-replay><Image src={image.src} alt={image.alt} fill quality={85} sizes="(max-width: 1199px) 96vw, 620px" /></div>
              <div className="service__text">
                <h3 className="t-h6">{lead}</h3>
                <p className="t-body service__soft">{text}</p>
                <div>
                  <h4 className="t-label">What’s included</h4>
                  <ul className="service__list">{included.map((item, n) => <li key={item}><span className="t-label service__soft" aria-hidden="true">{two(n)}</span><span className="t-body">{item}</span></li>)}</ul>
                </div>
                <dl className="service__meta">
                  <div><dt className="t-label service__soft">Timeline</dt><dd className="t-label-strong">{timeline}</dd></div>
                  <div><dt className="t-label service__soft">Ideal for</dt><dd className="t-label-strong">{idealFor}</dd></div>
                </dl>
                <Button href="/contact" tone={dark ? 'cream' : 'dark'}>{button}</Button>
              </div>
            </div>
          </section>
        );
      })}

      <section className="ways" aria-labelledby="ways-title">
        <div className="ways__head">
          <div className="ways__title"><p className="t-label c-muted">[ Ways to work together ]</p><h2 id="ways-title" className="t-h3" data-text="rise" data-y="48" data-each="0.06">Pick your pace<span className="c-deep">.</span></h2></div>
          <p className="t-body c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
        </div>
        <ul className="ways__cards">
          {ways.map(({ name, title, text, time }, i) => (
            <li key={name} className={`way${i === 1 ? ' way--blue' : ' on-dark'}`} data-appear data-y="40" data-for="0.9" data-delay={i * 0.1} data-at="0.3" data-replay>
              <div className="way__top"><p className="t-label">{name}</p><h3 className="t-h6">{title}</h3></div>
              <div className="way__bottom"><p className="t-body way__soft">{text}</p><div className="way__bar"><p className="t-label">{time}</p><Button href="/contact" tone={i === 1 ? 'dark' : 'cream'}>Enquire</Button></div></div>
            </li>
          ))}
        </ul>
      </section>

      <Process />
      <Faq className="faq--even" />
      <CallToAction />
    </>
  );
}
