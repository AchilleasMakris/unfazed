import { PageHero } from '@/components/PageHero';
import { legal } from '@/content/legal';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/legal', { title: 'Legal', description: 'How Unfazed handles your information, and the terms for using this website.' });

export default function Legal() {
  return (
    <>
      <PageHero title="Legal" lanes="none" meta={['Updated December 2026']}><p className="t-body-l">How we handle your information, and the terms for using this website.</p></PageHero>
      {legal.map(({ id, title, intro, blocks }) => (
        <section key={id} id={id} className="legal" aria-labelledby={`${id}-title`}>
          <h2 id={`${id}-title`} className="legal__title t-h3">{title}</h2>
          <div className="legal__text">
            <p className="t-body-l">{intro}</p>
            {blocks.map((b) => [<h3 key={b.title} className="t-h5">{b.title}</h3>, <p key={`${b.title}-text`} className="t-body-l c-muted">{b.text}</p>])}
          </div>
        </section>
      ))}
    </>
  );
}
