import { Logo } from './Logo';

/** The logo from edge to edge, at the end of every page. Each letter has a place of its own, so its width is known. */
export function Name({ text }: { text: string }) {
  return <div className="name" aria-hidden="true"><p><span className="name__symbol"><Logo /></span>{[...text].map((l, i) => <span key={i}>{l}</span>)}</p></div>;
}
