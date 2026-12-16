import { DocsIndexView } from '@/documentation/DocsIndexView';
import { PLUGIN_CATEGORIES, PLUGIN_DOCS } from '@/documentation/plugins';

export default function PluginsIndexPage() {
  return (
    <DocsIndexView
      docs={PLUGIN_DOCS}
      categories={[...PLUGIN_CATEGORIES]}
      basePath="/ui/plugins"
      title="Plugins"
      description={`${PLUGIN_DOCS.length} plugins written from scratch, with no third-party UI, date or chart packages. Each page has a live demo, options, API, usage and source.`}
      noun="plugins"
    />
  );
}
