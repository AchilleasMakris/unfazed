import Link from 'next/link';

export type Tone = 'dark' | 'cream' | 'blue';

/** What is inside every button: the label and a tile with an arrow that turns on hover. */
export function ButtonFace({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span className="btn__label t-label">{children}</span>
      <span className="btn__tile" aria-hidden="true">
        <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 2l8 8M10 3v7H3" /></svg>
      </span>
    </>
  );
}

export function Button({ href, tone = 'blue', children }: { href: string; tone?: Tone; children: React.ReactNode }) {
  return <Link className={`btn btn--${tone}`} href={href}><ButtonFace>{children}</ButtonFace></Link>;
}
