import { Living } from '@/components/Living';
import drawing from '@/drawings/mountain.svg';

/** The mountain at the end of a page: it does not move, whatever the wind does. Its sky does, see sky-life.ts. */
export function Mountain({ alt }: { alt: string }) {
  return <div className="mountain"><Living src={drawing} alt={alt} name="mountain" /></div>;
}
