import { Lanes } from '@/sections/Lanes';
import { OnMount } from './OnMount';

/** The opening of every page except the homepage and the projects. */
export function PageHero({ title, children, meta }: { title: string; children: React.ReactNode; meta?: readonly string[] }) {
  return (
    <section className="page-hero">
      <Lanes cropped />
      <OnMount className="t-display" text={title} by="char" dot="pop" y={160} each={0.05} duration={1.1} delay={0.2} />
      <div className="page-hero__foot">
        <div className="page-hero__intro mount-block">{children}</div>
        {meta && <ul className="page-hero__meta t-label c-muted">{meta.map((m) => <li key={m}>{m}</li>)}</ul>}
      </div>
    </section>
  );
}
