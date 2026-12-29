import { OnMount } from './OnMount';

/** The opening of every page except the homepage, the projects and the contact page: the title, and what the page is about. */
export function PageHero({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header className="page-hero">
      <OnMount className="t-display" text={title} dot />
      <div className="page-hero__intro mount-block">{children}</div>
    </header>
  );
}
