import { Button } from './Button';
import { OnMount } from './OnMount';

export function NotFound() {
  return (
    <div className="page-hero page-hero--tall on-dark">
      <section className="page-hero__panel">
        <div className="page-hero__top">
          <p className="t-label c-blue">[ Page not found ]</p>
          <OnMount className="t-display-l c-cream" text="404" by="char" dot="pop" y={160} each={0.05} duration={1.1} delay={0.2} />
        </div>
        <div className="page-hero__intro"><div className="mount-block"><p className="t-body-l c-cream">This page does not exist or has moved.</p><Button href="/">Back to the homepage</Button></div></div>
      </section>
    </div>
  );
}
