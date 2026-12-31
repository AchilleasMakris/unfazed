import { Living } from '@/components/Living';
import drawing from '@/drawings/horse.svg';

/** The horse of the opening, see horse-life.ts. */
export function Horse() {
  return <div className="horse"><Living src={drawing} alt="A calm horse with closed eyes, its mane in the wind" name="horse" first /></div>;
}
