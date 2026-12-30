import { Living } from '@/components/Living';
import drawing from '@/drawings/horse.svg';

/** The horse of the opening, see horse-life.ts. */
export function Horse() {
  return <div className="horse"><Living src={drawing} alt="Ένα ήρεμο άλογο με κλειστά μάτια και τη χαίτη του στον άνεμο" lang="el" name="horse" first /></div>;
}
