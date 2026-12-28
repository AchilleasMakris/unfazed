import Link from 'next/link';
import { BendArrow } from '@/components/Button';
import { Lines } from '@/components/Lines';
import { href, type Dict } from '@/content';

/** Four names at full width. The one you point at takes all the room it needs. */
export function ServicesIndex({ dict }: { dict: Dict }) {
  const { services, lang } = dict;
  return (
    <section className="services section" data-theme="light">
      <div className="wrap">
        <div className="grid services__head">
          <h2 className="display t-xl" data-split><Lines lines={services.title} /></h2>
          <p className="lead muted" data-reveal>{services.intro}</p>
        </div>
        <ul className="services__list">
          {services.items.map((s) => (
            <li key={s.id} data-reveal>
              <Link href={href(lang, `/services#${s.id}`)} className="service">
                <span className="service__name">{s.name}</span>
                <span className="service__short">{s.short}</span>
                <BendArrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
