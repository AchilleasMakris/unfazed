import { OnMount } from './OnMount';

/** The opening of every page except the homepage, the projects and the contact page. */
export function PageHero({ title, children, meta }: { title: string; children: React.ReactNode; meta?: readonly string[] }) {
  return (
    <header className="page-hero">
      <OnMount className="t-display" text={title} dot />
      <div className="page-hero__foot">
        <div className="page-hero__intro mount-block">{children}</div>
        {meta && <ul className="page-hero__meta t-label c-muted">{meta.map((m) => <li key={m}>{m}</li>)}</ul>}
      </div>
    </header>
  );
}
