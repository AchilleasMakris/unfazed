import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { Bend } from '@/bend/Bend';
import { BendArrow } from '@/components/Button';
import { CornerFrame } from '@/components/CornerFrame';
import { SiteVideo } from '@/components/SiteVideo';
import { href, inkOn, type Lang } from '@/content';
import { getDict, getProject } from '@/content/load';

const cornerOf = (colour: string) => ({ '--corner': colour, '--corner-ink': inkOn(colour) }) as CSSProperties;

/** One client in the corner. The page takes their colour until the next one arrives at the end. */
export async function Case({ lang, slug }: { lang: Lang; slug: string }) {
  const [{ project: t }, found] = await Promise.all([getDict(lang), getProject(slug)]);
  if (!found) notFound();
  const { project: p, next } = found;
  const c = p.copy[lang];
  return (
    <article className="case" style={cornerOf(p.corner)}>
      <header className="nest case__open" data-theme="night">
        <div className="nest__panel case__panel" data-theme="night">
          <div className="case__head">
            <h1 className="display case__name"><span className="lines lines--intro"><span><span>{p.client}</span></span></span></h1>
            <p className="display t-m case__title intro" style={{ '--d': 260 } as CSSProperties}>{c.title}</p>
          </div>
          <div className="case__screen intro" style={{ '--d': 380 } as CSSProperties}>
            <SiteVideo cover={p.cover} video={p.video} focus={p.focus} alt={`${p.client}: ${c.title}`} sizes="92vw" eager />
          </div>
        </div>
        <div className="nest__strip case__strip">
          <dl className="case__facts">
            <div><dt>{t.sector}</dt><dd>{c.sector}</dd></div>
            <div><dt>{t.scope}</dt><dd>{c.scope}</dd></div>
          </dl>
          <a className="textlink case__visit" href={p.url} target="_blank" rel="noopener">
            <span>{t.visit} {p.domain}<span className="sr-only"> ({t.newTab})</span></span>
            <BendArrow />
          </a>
        </div>
      </header>

      <section className="case__business section" data-theme="night">
        <div className="wrap grid">
          <h2 className="display t-m" data-reveal>{t.business}</h2>
          <p className="case__text" data-split>{c.business}</p>
        </div>
      </section>

      <section className="case__does section" data-theme="light">
        <div className="wrap grid">
          <div className="case__list">
            <h2 className="display t-l" data-split>{t.does}</h2>
            <ul>{c.does.map((d) => <li key={d} data-reveal>{d}</li>)}</ul>
          </div>
          <div className="case__pictures">
            {p.gallery.map((g) => (
              <CornerFrame key={g.src} className={g.height > g.width ? 'case__picture case__picture--tall' : 'case__picture'}>
                <Image src={g.src} alt={g.alt[lang]} fill sizes="(max-width: 767px) 94vw, 58vw" quality={85} />
              </CornerFrame>
            ))}
          </div>
        </div>
      </section>

      <Link href={href(lang, `/work/${next.slug}`)} className="next" data-theme="night" data-corner={next.corner} style={cornerOf(next.corner)}>
        <Bend />
        <span className="next__inner wrap">
          <span className="next__label">{t.next}</span>
          <span className="display case__name">{next.client}</span>
        </span>
        <span className="next__strip wrap"><span>{next.copy[lang].title}</span><BendArrow /></span>
      </Link>
    </article>
  );
}
