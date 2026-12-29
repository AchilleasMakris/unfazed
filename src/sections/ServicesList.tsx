import Link from 'next/link';
import { Arrow, More } from '@/components/Button';
import { Title } from '@/components/Title';
import { services } from '@/content/services';

/** The services on the homepage: one row each, which leads to its place on the services page. */
export function ServicesList() {
  return (
    <section className="section" aria-labelledby="services-title">
      <div className="head"><Title id="services-title" className="t-h2">What we do</Title></div>
      <ul className="rows">
        {services.map(({ id, name, short, chips }) => (
          <li key={id}>
            <Link className="row" href={`/services#${id}`}>
              <h3 className="row__name t-h3">{name}</h3>
              <p className="row__text t-body-l">{short}</p>
              <p className="row__chips t-label c-muted">{chips.join(', ')}</p>
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
      <p className="section__end"><More href="/services">See all services</More></p>
    </section>
  );
}
