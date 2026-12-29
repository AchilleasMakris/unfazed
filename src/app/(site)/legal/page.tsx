import { PageHero } from '@/components/PageHero';
import { legal } from '@/content/legal';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/legal', { title: 'Legal', description: 'How Unfazed handles your information, and the terms for using this website.' });

export default function Legal() {
  return (
    <>
      <PageHero label="[ Privacy, terms & cookies ]" title="Legal" intro="How we handle your information, and the terms for using this website." meta={['Privacy', 'Terms', 'Cookies', 'Updated December 2026']} />
      {legal.map(({ id, label, title, intro, blocks }) => (
        <section key={id} id={id} className="legal" aria-labelledby={`${id}-title`}>
          <p className="legal__label t-label c-muted">{label}</p>
          <div className="legal__text">
            <h2 id={`${id}-title`} className="t-h5">{title}</h2>
            <p className="t-body-l">{intro}</p>
            {blocks.map((b) => [<h3 key={b.title} className="t-h6">{b.title}</h3>, <p key={`${b.title}-text`} className="t-body-l">{b.text}</p>])}
          </div>
        </section>
      ))}
    </>
  );
}
