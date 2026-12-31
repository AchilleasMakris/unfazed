import Image from 'next/image';
import { Button } from '@/components/Button';
import { Living } from '@/components/Living';
import { MotionStudy } from '@/components/MotionStudy';
import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import building from '@/drawings/hand-building.svg';
import candle from '@/drawings/candle.svg';
import drawing from '@/drawings/hand-drawing.svg';
import front from '@/drawings/horse-front.svg';
import { services, ways } from '@/content/services';
import { Builds } from '@/sections/Builds';
import { CallToAction } from '@/sections/CallToAction';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/services', { title: 'Web design and development services', description: 'Web design, web development, email on your own domain, contact forms and dashboards, by one small team in Larissa, Greece.' });

/** What each way of working looks like: one line that changes, the whole thing put together, and a light that stays on. */
const LOOKS = [[drawing, 'A hand that draws a line, with sheets of paper in the wind', 'drawing'], [building, 'A hand that puts the squares of a page in their place', 'building'], [candle, 'A candle that keeps burning in the wind', 'candle']] as const;

export default function Services() {
  return (
    <>
      <PageHero title="Services" drawing={{ src: front, alt: 'A horse that looks straight at you', name: 'front' }} text="You need one website, not five suppliers. We design it, build it, and set up the email and forms." />
      <nav className="g jump mount-block" aria-label="Jump to a service">
        <ul>{[...services, { id: 'ways', name: 'Ways to work' }].map(({ id, name }) => <li key={id} className={`jump__${id}`}><a className="x-s" href={`#${id}`}>{name}<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 1.5v11M2.5 8L7 12.5 11.5 8" /></svg></a></li>)}</ul>
      </nav>

      <Builds />

      {services.map(({ id, name, image, lead, text, included, timeline, idealFor, button }, i) => (
        <section key={id} id={id} className={`g service${i % 2 ? ' service--right' : ''}`} aria-labelledby={`${id}-title`}>
            <div className="tile tile--fit service__title"><Title id={`${id}-title`} className="x-l">{name}</Title></div>
            <div className="service__image turned" data-settle="">{image ? <Image src={image.src} alt={image.alt} fill quality={85} sizes="(max-width: 1199px) 96vw, 44vw" /> : <MotionStudy label="A shape on a quarter turn, with every moment of its way" />}</div>
            <div className="service__text">
              <div className="tile service__say"><p className="x-m">{lead}</p><p className="x-xs c-muted">{text}</p></div>
              <div className="tile service__has">
                <h3 className="t-label c-muted">What’s included</h3>
                <ul className="service__list x-xs">{included.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <dl className="service__meta">
                <div className="tile"><dt className="t-label c-muted">Timeline</dt><dd className="x-xs nowrap">{timeline}</dd></div>
                <div className="tile"><dt className="t-label c-muted">Ideal for</dt><dd className="x-xs">{idealFor}</dd></div>
              </dl>
              <Button href={`/contact?need=${id}`}>{button}</Button>
            </div>
        </section>
      ))}

      <section id="ways" className="g ways" aria-labelledby="ways-title">
        <div className="pair">
          <div className="tile tile--fit"><Title id="ways-title" className="x-l">Only pay for what you need</Title></div>
          <div className="tile tile--free"><p className="x-xs c-muted">A new website, monthly care, or a single change. You choose.</p></div>
        </div>
        <ul className="ways__cards">
          {ways.map(({ id, name, title, text, time }, i) => (
            <li key={id} className={`way${i === 1 ? ' way--blue' : ''}`} data-rise="">
              <div className="way__look"><Living src={LOOKS[i][0]} alt={LOOKS[i][1]} name={LOOKS[i][2]} /></div>
              <div className="stack"><h3 className="t-label">{name}</h3><p className="x-m">{title}</p></div>
              <div className="way__foot">
                <p className="x-xs c-muted">{text}</p>
                <div className="way__bar"><p className="t-label"><span className="sr-only">Takes </span>{time}</p><Button href={`/contact?pace=${id}`} tone={i === 1 ? 'ink' : 'cream'}>Enquire<span className="sr-only"> about {name}</span></Button></div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <CallToAction />
    </>
  );
}
