import Link from 'next/link';

export const Arrow = () => <svg className="arrow" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 2l8 8M10 3v7H3" /></svg>;

/** What is inside a button: the label and an arrow that turns under the pointer. */
export const ButtonFace = ({ children }: { children: React.ReactNode }) => <><span className="btn__label">{children}</span><Arrow /></>;

/** The one step we want a visitor to take. Everything else that leads somewhere is a `More`. */
export function Button({ href, tone = 'blue', children }: { href: string; tone?: 'blue' | 'dark'; children: React.ReactNode }) {
  return <Link className={`btn btn--${tone} t-label`} href={href}><ButtonFace>{children}</ButtonFace></Link>;
}

/** A quiet link that stands on its own, after a text or at the end of a section. `away`: it opens another website. */
export function More({ href, away = false, children }: { href: string; away?: boolean; children: React.ReactNode }) {
  const face = <><span className="more__label">{children}</span><Arrow /></>;
  if (away) return <a className="more t-body-l" href={href} target="_blank" rel="noopener">{face}<span className="sr-only"> (opens in a new tab)</span></a>;
  return <Link className="more t-body-l" href={href}>{face}</Link>;
}

/** The way back, at the top of a page. */
export const Back = ({ href, children }: { href: string; children: React.ReactNode }) => <Link className="more back t-label" href={href}><span className="more__label">{children}</span><Arrow /></Link>;
