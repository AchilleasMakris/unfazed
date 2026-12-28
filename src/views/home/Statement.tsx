import { Brighten } from '@/components/Brighten';
import { TextLink } from '@/components/Button';
import { href, type Dict } from '@/content';

export function Statement({ dict }: { dict: Pick<Dict, 'lang' | 'statement'> }) {
  return (
    <section className="statement section" data-theme="night">
      <div className="wrap grid">
        <Brighten className="statement__text display t-xl">{dict.statement.text}</Brighten>
        <div className="statement__link" data-reveal>
          <TextLink href={href(dict.lang, '/studio')}>{dict.statement.link}</TextLink>
        </div>
      </div>
    </section>
  );
}
