import type { CSSProperties } from 'react';
import { Bend } from '@/bend/Bend';
import { ButtonLink, TextLink } from '@/components/Button';
import { Lines } from '@/components/Lines';
import { href, type Lang } from '@/content';
import { baseDict } from '@/content/load';

/** The lanes stop before the turn. */
export function NotFound({ lang }: { lang: Lang }) {
  const { notFound: t } = baseDict(lang);
  return (
    <section className="lost" data-theme="night">
      <Bend />
      <div className="wrap lost__inner">
        <h1 className="display t-hero"><Lines lines={t.title} intro /></h1>
        <p className="lead muted intro" style={{ '--d': 320 } as CSSProperties}>{t.text}</p>
      </div>
      <div className="wrap lost__corner">
        <ButtonLink href={href(lang)} tone="solid" className="btn--night">{t.home}</ButtonLink>
        <TextLink href={href(lang, '/work')}>{t.work}</TextLink>
      </div>
    </section>
  );
}
