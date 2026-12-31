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
      <PageHero title="Legal" text="How we handle your information, and the terms for using this website. Updated December 2026." />
      {legal.map(({ id, title, intro, blocks }) => (
        <section key={id} id={id} className="g legal" aria-labelledby={`${id}-title`}>
          <div className="tile tile--free"><h2 id={`${id}-title`} className="x-m">{title}</h2></div>
          <div>
            <div className="tile tile--free"><p className="x-s">{intro}</p></div>
            {blocks.map((b) => <div key={b.title} className="tile"><h3 className="x-s">{b.title}</h3><p className="x-xs c-muted">{withMail(b.text)}</p></div>)}
          </div>
        </section>
      ))}
    </>
  );
}
