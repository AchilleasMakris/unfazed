import { baseDict } from '@/content/load';
import { Work } from '@/views/Work';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('el', '/work', baseDict('el').meta.work);

export default function Page() {
  return <Work lang="el" />;
}
