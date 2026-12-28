import { Lines } from '@/components/Lines';
import { site, type Lang } from '@/content';
import { getDict } from '@/content/load';

const withMail = (text: string) => {
  const [before, after] = text.split(site.email);
  return after === undefined ? text : <>{before}<a className="link" href={`mailto:${site.email}`}>{site.email}</a>{after}</>;
};

export async function Legal({ lang }: { lang: Lang }) {
  const { legal: t } = await getDict(lang);
  return (
    <section className="legal" data-theme="light">
      <div className="wrap grid pagehead">
        <h1 className="display t-xl"><Lines lines={t.title} intro /></h1>
        <p className="lead muted">{t.intro}</p>
      </div>
      <div className="wrap grid legal__body">
        <nav className="legal__nav" aria-label={t.sections.map((s) => s.title).join(', ')}>
          <ul>{t.sections.map((s) => <li key={s.id}><a className="navlink" href={`#${s.id}`}>{s.title}</a></li>)}</ul>
          <p className="muted small">{t.updated}</p>
        </nav>
        <div className="legal__text">
          {t.sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2 className="display t-l">{s.title}</h2>
              {s.blocks.map((b) => (
                <div key={b.text}>
                  {b.heading && <h3>{b.heading}</h3>}
                  <p>{withMail(b.text)}</p>
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
