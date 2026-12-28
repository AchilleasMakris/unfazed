import { baseDict } from '@/content/load';
import { Services } from '@/views/Services';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('en', '/services', baseDict('en').meta.services);

export default function Page() {
  return <Services lang="en" />;
}
