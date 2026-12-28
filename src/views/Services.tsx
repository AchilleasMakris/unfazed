import Link from 'next/link';
import type { CSSProperties } from 'react';
import { BendArrow, TextLink } from '@/components/Button';
import { Closing } from '@/components/Closing';
import { CornerFrame } from '@/components/CornerFrame';
import { Lines } from '@/components/Lines';
import { href, type Lang } from '@/content';
import { getDict } from '@/content/load';
import { Figure } from './services/Figure';

export async function Services({ lang }: { lang: Lang }) {
  const dict = await getDict(lang);
  const { servicesPage: t, services } = dict;
  return (
    <>
      <section className="offer" data-theme="night">
        <div className="wrap grid pagehead">
          <h1 className="display t-hero"><Lines lines={t.title} intro /></h1>
          <p className="lead muted intro" style={{ '--d': 380 } as CSSProperties}>{t.intro}</p>
        </div>
        <nav className="wrap offer__jump intro" aria-label={t.jump} style={{ '--d': 480 } as CSSProperties}>
          <ul>{services.items.map((s) => <li key={s.id}><a className="navlink" href={`#${s.id}`}>{s.name}</a></li>)}</ul>
        </nav>
      </section>

      <div className="offers" data-theme="light">
        {services.items.map((s) => (
          <section key={s.id} id={s.id} className="offer__item wrap grid" aria-labelledby={`${s.id}-name`}>
            <div className="offer__side">
              <CornerFrame className="offer__figure"><Figure id={s.id} /></CornerFrame>
            </div>
            <div className="offer__body">
              <h2 id={`${s.id}-name`} className="display t-xl" data-split>{s.name}</h2>
              <p className="lead offer__lead" data-reveal>{s.lead}</p>
              <p className="muted offer__text" data-reveal>{s.body}</p>
              <h3 className="offer__sub" data-reveal>{t.included}</h3>
              <ul className="offer__included" data-reveal>{s.included.map((x) => <li key={x}>{x}</li>)}</ul>
              <dl className="offer__facts" data-reveal>
                <div><dt className="muted">{t.time}</dt><dd>{s.time}</dd></div>
                <div><dt className="muted">{t.idealFor}</dt><dd>{s.idealFor}</dd></div>
              </dl>
              <div data-reveal><TextLink href={`${href(lang, '/contact')}?need=${s.id}`}>{t.start}<span className="sr-only">: {s.name}</span></TextLink></div>
            </div>
          </section>
        ))}
      </div>

      <section className="ways section" data-theme="night">
        <div className="wrap">
          <div className="grid ways__head">
            <h2 className="display t-xl" data-split><Lines lines={t.waysTitle} /></h2>
            <p className="lead muted" data-reveal>{t.waysIntro}</p>
          </div>
          <ul>
            {t.ways.map((w) => (
              <li key={w.name} data-reveal>
                <Link href={href(lang, '/contact')} className="way grid">
                  <h3 className="display t-l">{w.name}</h3>
                  <span className="way__text"><strong>{w.lead}</strong> <span className="muted">{w.text}</span></span>
                  <span className="way__time">{w.time}</span>
                  <span className="sr-only">{t.enquire}</span>
                  <BendArrow />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Closing dict={dict} />
    </>
  );
}
