import { Fragment, type ElementType } from 'react';

/** A title that rises word by word as it comes into view. The coloured mark never leaves the last word. */
export function Title({ as: Tag = 'h2', id, className, children: text, mark = '.' }: { as?: ElementType; id?: string; className: string; children: string; mark?: string }) {
  const words = text.split(' ');
  return (
    <Tag id={id} className={className} data-text="rise" data-y="48" data-each="0.06">
      {words.map((word, i) => (i < words.length - 1 ? <Fragment key={i}>{word} </Fragment> : <span key={i} className="title__end">{word}<span className="c-accent">{mark}</span></span>))}
    </Tag>
  );
}
