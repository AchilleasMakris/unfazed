import { Lanes } from '@/sections/Lanes';
import { OnMount } from './OnMount';

type Props = {
  title: string;
  children: React.ReactNode;
  meta?: readonly string[];
  /** Where the symbol runs: around the top right corner, around the top left one, or down into the page.
   *  `road`: the lanes on the right belong to the list of projects below. */
  lanes?: 'corner' | 'left' | 'down' | 'road' | 'none';
};

/** The opening of every page except the homepage and the projects. */
export function PageHero({ title, children, meta, lanes = 'corner' }: Props) {
  return (
    <section className={`page-hero page-hero--${lanes}`}>
      {lanes !== 'none' && lanes !== 'road' && <Lanes cropped />}
      <OnMount className="t-display" text={title} by="char" dot="pop" y={160} each={0.05} duration={1.1} delay={0.2} />
      <div className="page-hero__foot">
        <div className="page-hero__intro mount-block">{children}</div>
        {meta && <ul className="page-hero__meta t-label c-muted">{meta.map((m) => <li key={m}>{m}</li>)}</ul>}
      </div>
    </section>
  );
}
