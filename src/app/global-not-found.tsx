import { baseDict } from '@/content/load';
import { NotFound } from '@/views/NotFound';
import { RootShell, rootMetadata, viewport } from './RootShell';

export { viewport };
export const metadata = { ...rootMetadata('en'), ...baseDict('en').meta.notFound };

/** Any unknown address outside /el. Greek has its own, in `el/[...rest]`. */
export default function Page() {
  return <RootShell lang="en"><NotFound lang="en" /></RootShell>;
}
