'use client';
import { ButtonFace } from '@/components/Button';
import { PageHero } from '@/components/PageHero';
import { site } from '@/content/site';

/** A page that broke or did not arrive, for example on a bad connection. The menu and the footer stay. */
export default function PageError() {
  return (
    <section className="lost lost--word on-blue">
      <PageHero title="Sorry">
        <p className="t-body-l">This page did not load completely. Please load it again, or write to us at <a className="lost__mail" href={`mailto:${site.email}`}>{site.email}</a>.</p>
        {/* A full reload, because it also fetches scripts that did not arrive. */}
        <button type="button" className="btn btn--dark" onClick={() => location.reload()}><ButtonFace>Load it again</ButtonFace></button>
      </PageHero>
    </section>
  );
}
