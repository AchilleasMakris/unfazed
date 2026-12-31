import { OnMount } from './OnMount';
import { Standing, type Drawing } from './Standing';

/** The opening of every page except the homepage, the projects and the contact page. `drawing`: who stands beside the title. */
export function PageHero({ title, text, drawing, children }: { title: string; text: React.ReactNode; drawing?: Drawing; children?: React.ReactNode }) {
  return (
    <header className={`g page-hero${drawing ? ` page-hero--drawn page-hero--${drawing.name}` : ''}`}>
      {drawing && <Standing {...drawing} first />}
      <div className="tile tile--fit page-hero__title"><OnMount className="x-xxl" text={title} dot /></div>
      <div className="page-hero__intro mount-block"><div className="tile tile--free"><p className="x-s">{text}</p></div>{children}</div>
    </header>
  );
}
