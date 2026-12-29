// Three ways to work with us on one time line. A sprint ends in week 3, a full brand in week 14, and
// the blue one runs on to the end of the line, because it has no end.
import type { CSSProperties } from 'react';
import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { ways } from '@/content/services';

export function Pace() {
  return (
    <section className="section on-surface" aria-labelledby="pace-title">
      <div className="section__head">
        <Title id="pace-title" className="t-h2">{'Pick\u00a0your pace'}</Title>
        <p className="t-body-l c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
      </div>
      <ul className="ways">
        {ways.map(({ id, name, title, text, time, weeks }) => (
          <li key={id} className={`way${weeks ? '' : ' way--on'}`} style={weeks && ({ '--least': weeks[0], '--most': weeks[1] } as CSSProperties)}>
            <div className="way__line" aria-hidden="true"><i>{weeks && <b />}</i></div>
            <h3 className="way__name t-h4">{name}</h3>
            <div className="way__text"><p className="t-h5">{title}</p><p className="t-body c-muted">{text}</p></div>
            <p className="way__time t-body-l"><span className="sr-only">Takes </span>{time}</p>
            <Button href={`/contact?pace=${id}`} tone={weeks ? 'light' : 'blue'}>Enquire<span className="sr-only"> about {name}</span></Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
