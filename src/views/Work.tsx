import Link from 'next/link';
import { BendArrow } from '@/components/Button';
import { Closing } from '@/components/Closing';
import { CornerFrame } from '@/components/CornerFrame';
import { Lines } from '@/components/Lines';
import { SiteVideo } from '@/components/SiteVideo';
import { href, type Lang } from '@/content';
import { getDict, getProjects } from '@/content/load';

// Column spans repeat every five projects: one wide, then two pairs that lean opposite ways.
const sizes = ['96vw', '58vw', '40vw', '40vw', '58vw'];

export async function Work({ lang }: { lang: Lang }) {
  const [dict, projects] = await Promise.all([getDict(lang), getProjects()]);
  return (
    <>
      <section className="works" data-theme="night">
        <div className="wrap grid pagehead">
          <h1 className="display t-hero"><Lines lines={dict.work.title} intro /></h1>
          <p className="lead muted intro" style={{ '--d': 380 } as React.CSSProperties}>{dict.work.intro}</p>
        </div>
        <ul className="wrap grid works__list">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Link href={href(lang, `/work/${p.slug}`)} className="work" data-corner={p.corner}>
                <CornerFrame corner={p.corner} className="work__frame">
                  <SiteVideo cover={p.cover} video={p.video} focus={p.focus} alt="" sizes={`(max-width: 767px) 94vw, ${sizes[i % 5]}`} eager={i === 0} />
                </CornerFrame>
                <span className="work__row">
                  <h2 className="display t-l">{p.client}</h2>
                  <span className="work__sector muted">{p.copy[lang].sector}</span>
                  <BendArrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing dict={dict} />
    </>
  );
}
