import { OnMount } from './OnMount';
import { Road, type Lay } from './Road';

/** The opening of every page except the homepage, the projects and the contact page. `road`: its own piece of the path. `tall`: it is all there is on the page. */
export function PageHero({ title, road, tall = false, children }: { title: string; road?: readonly Lay[]; tall?: boolean; children: React.ReactNode }) {
  return (
    <header className={`g page-hero${tall ? ' page-hero--tall' : ''}`}>
      {road && <Road lays={road} />}
      <OnMount className="x-xxl" text={title} dot />
      <div className="page-hero__intro x-s mount-block">{children}</div>
    </header>
  );
}
