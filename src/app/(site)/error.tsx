'use client';
import asleep from '@/drawings/horse-asleep.svg';
import { ButtonFace } from '@/components/Button';
import { PageHero } from '@/components/PageHero';
import { site } from '@/content/site';

/** A page that broke or did not arrive, for example on a bad connection. The menu and the footer stay. */
export default function PageError() {
  return (
    <PageHero title="Sorry" drawing={{ src: asleep, alt: 'A horse, asleep', name: 'asleep' }}>
      <p>This page did not load completely. Please load it again, or write to us at <a className="text-link" href={`mailto:${site.email}`}>{site.email}</a>.</p>
      {/* A full reload, because it also fetches scripts that did not arrive. */}
      <button type="button" className="btn btn--blue" onClick={() => location.reload()}><ButtonFace>Load it again</ButtonFace></button>
    </PageHero>
  );
}
