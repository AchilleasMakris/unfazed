import { baseDict } from '@/content/load';
import { Studio } from '@/views/Studio';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('el', '/studio', baseDict('el').meta.studio);

export default function Page() {
  return <Studio lang="el" />;
}
