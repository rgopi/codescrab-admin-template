import { useParams } from 'react-router-dom';
import { COMPONENT_DOCS } from '@/documentation/components';
import { DocPageView } from '@/documentation/DocPageView';

const COLLECTION = { docs: COMPONENT_DOCS, basePath: '/ui/components', label: 'Components', singular: 'component' };

export default function ComponentDocPage() {
  const { slug = '' } = useParams();
  return <DocPageView key={slug} slug={slug} collection={COLLECTION} />;
}
