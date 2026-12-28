import { baseDict } from '@/content/load';
import { Studio } from '@/views/Studio';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('en', '/studio', baseDict('en').meta.studio);

export default function Page() {
  return <Studio lang="en" />;
}
