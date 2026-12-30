import { PageHero } from '@/components/PageHero';
import { site } from '@/content/site';
import { legal } from '@/content/legal';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/legal', { title: 'Legal', description: 'How Unfazed handles your information, and the terms for using this website.' });

/** The address in a text becomes a link. */
const withMail = (text: string) => {
  const [before, after] = text.split(site.email);
  return after === undefined ? text : <>{before}<a className="text-link" href={`mailto:${site.email}`}>{site.email}</a>{after}</>;
};

export default function Legal() {
  return (
    <>
      <PageHero label="[ Privacy, terms & cookies ]" title="Legal" meta={['Updated December 2026']}><p className="t-body-l">How we handle your information, and the terms for using this website.</p></PageHero>
      {legal.map(({ id, title, intro, blocks }) => (
        <section key={id} id={id} className="section legal" aria-labelledby={`${id}-title`}>
          <h2 id={`${id}-title`} className="legal__title t-h5">{title}</h2>
          <div className="legal__text">
            <p className="t-body-l">{intro}</p>
            {blocks.map((b) => <div key={b.title}><h3 className="t-h6">{b.title}</h3><p className="t-body c-muted">{withMail(b.text)}</p></div>)}
          </div>
        </section>
      ))}
    </>
  );
}
