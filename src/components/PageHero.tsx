import { OnMount } from './OnMount';

/** The opening of every page except the homepage, the projects and the contact page. `meta`: small facts on the line below it. `tall`: it is all there is on the page. */
export function PageHero({ label, title, meta, tall = false, children }: { label: string; title: string; meta?: readonly string[]; tall?: boolean; children: React.ReactNode }) {
  return (
    <header className={`page-hero${tall ? ' page-hero--tall' : ''}`}>
      <div className="page-hero__top">
        <p className="t-label c-blue mount-block">{label}</p>
        <OnMount className="t-display" text={title} dot />
      </div>
      <div className="page-hero__intro mount-block">{children}</div>
      {meta && <ul className="page-hero__meta t-label c-muted mount-block">{meta.map((m) => <li key={m}>{m}</li>)}</ul>}
    </header>
  );
}
