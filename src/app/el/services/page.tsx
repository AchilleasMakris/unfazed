import { baseDict } from '@/content/load';
import { Services } from '@/views/Services';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('el', '/services', baseDict('el').meta.services);

export default function Page() {
  return <Services lang="el" />;
}
