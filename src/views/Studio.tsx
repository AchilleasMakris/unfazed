import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Brighten } from '@/components/Brighten';
import { BendArrow } from '@/components/Button';
import { Closing } from '@/components/Closing';
import { Founder } from '@/components/Founder';
import { Lines } from '@/components/Lines';
import { href, inkOn, type Lang } from '@/content';
import { getDict, getProjects } from '@/content/load';

export async function Studio({ lang }: { lang: Lang }) {
  const [dict, projects] = await Promise.all([getDict(lang), getProjects()]);
  const { studioPage: t } = dict;
  return (
    <>
      <section className="about" data-theme="night">
        <div className="wrap grid pagehead">
          <h1 className="display t-hero"><Lines lines={t.title} intro /></h1>
          <p className="lead muted intro" style={{ '--d': 380 } as CSSProperties}>{t.intro}</p>
        </div>
        <div className="wrap about__belief"><Brighten className="display t-l">{t.belief}</Brighten></div>
      </section>

      <Founder dict={dict} link={false} />

      <section className="rules section" data-theme="light">
        <div className="wrap grid">
          <h2 className="display t-xl rules__title" data-split><Lines lines={t.rulesTitle} /></h2>
          <ol className="rules__list">
            {t.rules.map((r) => (
              <li key={r.name} data-reveal>
                <h3 className="display t-l">{r.name}</h3>
                <p className="muted">{r.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="clients section" data-theme="night">
        <div className="wrap">
          <h2 className="display t-m clients__title" data-reveal>{t.clientsTitle}</h2>
          <ul>
            {projects.map((p) => (
              <li key={p.slug} data-reveal>
                <Link href={href(lang, `/work/${p.slug}`)} className="client" data-corner={p.corner} style={{ '--corner': p.corner, '--corner-ink': inkOn(p.corner) } as CSSProperties}>
                  <span className="display t-xl">{p.client}</span>
                  <span className="client__sector">{p.copy[lang].sector}</span>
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
