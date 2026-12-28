import { notFound } from 'next/navigation';
import { baseDict } from '@/content/load';

export const metadata = { ...baseDict('el').meta.notFound, robots: { index: false } };

/** Any address that is not a page ends up on the 404 of this language. */
export default function Page() {
  notFound();
}
