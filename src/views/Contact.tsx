import type { CSSProperties } from 'react';
import { Lines } from '@/components/Lines';
import { site, type Lang } from '@/content';
import { getDict } from '@/content/load';
import { Form } from './contact/Form';

/** The free corner. The form sits inside the bend and the facts rest on the corner. */
export async function Contact({ lang }: { lang: Lang }) {
  const { contactPage: t } = await getDict(lang);
  return (
    <section className="nest contact" data-theme="night">
      <div className="nest__panel contact__panel" data-theme="night">
        <div className="wrap grid">
          <div className="contact__head">
            <h1 className="display t-xl"><Lines lines={t.title} intro /></h1>
            <p className="lead muted intro" style={{ '--d': 320 } as CSSProperties}>{t.intro}</p>
          </div>
          <div className="contact__form intro" style={{ '--d': 420 } as CSSProperties}><Form lang={lang} t={t.form} /></div>
        </div>
      </div>
      <dl className="nest__strip contact__facts wrap">
        <div><dt>{t.details.email}</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
        <div><dt>{t.details.studio}</dt><dd>{t.details.place}</dd></div>
        <div><dt>{t.details.availability}</dt><dd>{t.details.slots}</dd></div>
      </dl>
    </section>
  );
}
