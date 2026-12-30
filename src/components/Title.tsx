import type { ElementType } from 'react';
import { hang } from './hang';

/** The title of a section. Its lines rise as it scrolls into view, and its blue mark never leaves the last word. */
export function Title({ as: Tag = 'h2', id, className, children: text, mark = '.' }: { as?: ElementType; id?: string; className: string; children: string; mark?: string }) {
  const words = text.split(' ');
  return (
    <Tag id={id} className={className} style={hang(text)} data-lines="">
      {words.map((word, i) => (i < words.length - 1 ? `${word} ` : <span key={i} className="title__end">{word}<span className="c-blue">{mark}</span></span>))}
    </Tag>
  );
}
