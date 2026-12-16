import { useParams } from 'react-router-dom';
import { DocPageView } from '@/documentation/DocPageView';
import { PLUGIN_DOCS } from '@/documentation/plugins';

const COLLECTION = { docs: PLUGIN_DOCS, basePath: '/ui/plugins', label: 'Plugins', singular: 'plugin', propsTitle: 'Options' };

export default function PluginDocPage() {
  const { slug = '' } = useParams();
  return <DocPageView key={slug} slug={slug} collection={COLLECTION} />;
}
