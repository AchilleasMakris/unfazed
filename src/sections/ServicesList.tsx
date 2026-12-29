import Link from 'next/link';
import { Arrow, Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { services } from '@/content/services';

/** The services on the homepage: one row each, which leads to its place on the services page. */
export function ServicesList() {
  return (
    <section className="section grid" aria-labelledby="services-title">
      <div className="side side--title">
        <Title id="services-title" className="t-h3">What we do</Title>
        <Button href="/services">See all services</Button>
      </div>
      <ul className="main rows">
        {services.map(({ id, name, short, chips }) => (
          <li key={id}>
            <Link className="row" href={`/services#${id}`}>
              <h3 className="row__name t-h4">{name}</h3>
              <span className="row__text"><span className="t-body-l">{short}</span><span className="t-label c-muted">{chips.join(', ')}</span></span>
              <span className="btn__tile" aria-hidden="true"><Arrow /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
