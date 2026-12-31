import Image from 'next/image';
import { keepHyphens } from '@/components/hang';
import { Title } from '@/components/Title';
import type { Project } from '@/content/types';

/** What a website does, one sentence at a time, each with the piece of the website that it is about. The first is large and the others stand in pairs. */
export function Parts({ parts }: Pick<Project, 'parts'>) {
  return (
    <section className="g parts" aria-labelledby="parts-title">
      <div className="tile tile--fit parts__head"><Title id="parts-title" className="x-l">What the site does</Title></div>
      <ol className="parts__list">
        {parts.map(({ text, picture }, i) => {
          const last = parts.length !== 2 && i > 0 && i === parts.length - 1 && i % 2 === 1; // alone in its row, like the first one
          const wide = last || (parts.length !== 2 && i === 0);
          const right = !wide && (parts.length === 2 ? i === 1 : i % 2 === 0);
          return (
            <li key={text} className={`part${wide ? ' part--wide' : right ? ' part--right' : ''}${last ? ' part--last' : ''}`} data-settle="">
              <div className="part__view"><Image src={picture.src} alt={picture.alt} width={picture.width} height={picture.height} quality={85} sizes={`(max-width: 599px) 155vw, ${wide ? '67vw' : '50vw'}`} /></div>
              <div className="tile tile--free"><p className="x-s">{keepHyphens(text)}</p></div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
