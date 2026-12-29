import { OnMount } from './OnMount';

/** The dark opening of every page except the homepage and the projects. */
export function PageHero({ label, title, intro, meta }: { label: string; title: string; intro: string; meta: readonly [string, string, string, string] }) {
  return (
    <div className="page-hero on-dark">
      <section className="page-hero__panel">
        <div className="page-hero__top">
          <p className="t-label c-blue">{label}</p>
          <OnMount className="t-display-l c-cream" text={title} by="char" dot="pop" y={160} each={0.05} duration={1.1} delay={0.2} />
        </div>
        <div className="page-hero__intro"><p className="t-body-l c-cream mount-block">{intro}</p></div>
        <ul className="page-hero__meta t-label c-subtle">{meta.map((m) => <li key={m}>{m}</li>)}</ul>
      </section>
    </div>
  );
}
