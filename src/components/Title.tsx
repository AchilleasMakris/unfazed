import { Fragment, type ElementType } from 'react';

/** The title of a section. It comes up as it scrolls into view, and its blue mark never leaves the last word. */
export function Title({ as: Tag = 'h2', id, className, children: text, mark = '.' }: { as?: ElementType; id?: string; className: string; children: string; mark?: string }) {
  const words = text.split(' ');
  return (
    <Tag id={id} className={className} data-rise="">
      {words.map((word, i) => (i < words.length - 1 ? <Fragment key={i}>{word} </Fragment> : <span key={i} className="title__end">{word}<span className="c-blue">{mark}</span></span>))}
    </Tag>
  );
}
