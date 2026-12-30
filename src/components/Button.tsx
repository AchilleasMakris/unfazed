import Link from 'next/link';

export const Arrow = () => <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 2l8 8M10 3v7H3" /></svg>;

/** What is inside every button: the label, and a tile with an arrow that turns under the pointer. */
export function ButtonFace({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span className="btn__label t-label">{children}</span>
      <span className="btn__tile" aria-hidden="true"><Arrow /></span>
    </>
  );
}

/** `blue` is the one step we want a visitor to take, `cream` is every other one, `ink` stands on blue, `line` is a second choice beside another. `away`: it opens another website. */
export function Button({ href, tone = 'blue', away = false, children }: { href: string; tone?: 'blue' | 'cream' | 'ink' | 'line'; away?: boolean; children: React.ReactNode }) {
  const className = `btn btn--${tone}${away ? ' btn--away' : ''}`;
  if (away) return <a className={className} href={href} target="_blank" rel="noopener"><ButtonFace>{children}<span className="sr-only"> (opens in a new tab)</span></ButtonFace></a>;
  return <Link className={className} href={href}><ButtonFace>{children}</ButtonFace></Link>;
}
