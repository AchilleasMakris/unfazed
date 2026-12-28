import { baseDict } from '@/content/load';
import { Legal } from '@/views/Legal';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('el', '/legal', baseDict('el').meta.legal);

export default function Page() {
  return <Legal lang="el" />;
}
