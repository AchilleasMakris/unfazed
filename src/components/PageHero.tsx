import { OnMount } from './OnMount';
import { Standing, type Drawing } from './Standing';

/** The opening of every page except the homepage, the projects and the contact page. `drawing`: who stands beside the title. */
export function PageHero({ title, drawing, children }: { title: string; drawing?: Drawing; children: React.ReactNode }) {
  return (
    <header className={`g page-hero${drawing ? ' page-hero--drawn' : ''}`}>
      {drawing && <Standing {...drawing} first />}
      <OnMount className="x-xxl" text={title} dot />
      <div className="page-hero__intro x-s mount-block">{children}</div>
    </header>
  );
}
