import { baseDict } from '@/content/load';
import { Legal } from '@/views/Legal';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('en', '/legal', baseDict('en').meta.legal);

export default function Page() {
  return <Legal lang="en" />;
}
