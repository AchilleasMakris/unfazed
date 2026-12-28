import { caseMetadata, caseParams } from '../../../case';
import { Case } from '@/views/Case';

export const generateStaticParams = caseParams;
export const generateMetadata = ({ params }: PageProps<'/work/[slug]'>) => caseMetadata('en', params);

export default async function Page({ params }: PageProps<'/work/[slug]'>) {
  return <Case lang="en" slug={(await params).slug} />;
}
