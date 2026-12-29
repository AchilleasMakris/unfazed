import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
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
    <div>
      <PageHero title="Legal"><p className="t-body-l">How we handle your information, and the terms for using this website.</p><p className="t-label c-muted">Updated December 2026</p></PageHero>
      {legal.map(({ id, title, intro, blocks }) => (
        <section key={id} id={id} className="legal" aria-labelledby={`${id}-title`}>
          <Title id={`${id}-title`} className="legal__title t-h2">{title}</Title>
          <div className="legal__text">
            <p className="t-body-l">{intro}</p>
            {blocks.map((b) => [<h3 key={b.title} className="t-h4">{b.title}</h3>, <p key={`${b.title}-text`} className="t-body-l c-muted">{withMail(b.text)}</p>])}
          </div>
        </section>
      ))}
    </div>
  );
}
