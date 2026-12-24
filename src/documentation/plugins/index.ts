import type { ComponentDoc } from '../types';
import { advancedPluginDocs } from './advanced';
import { boardPluginDocs } from './boards';
import { builderPluginDocs } from './builders';
import { chartPluginDocs } from './charts';
import { datePluginDocs } from './dates';
import { editorPluginDocs } from './editors';
import { inputPluginDocs } from './inputs';
import { mapPluginDocs } from './maps';
import { mediaPluginDocs } from './media';
import { notificationPluginDocs } from './notifications';
import { showcasePluginDocs } from './showcase';
import { tablePluginDocs } from './tables';

/** Plugin explorer order. */
export const PLUGIN_CATEGORIES = ['Date and time', 'Inputs', 'Editors', 'Media', 'Boards and trees', 'Builders and tools', 'Notifications and dialogs', 'Charts', 'Maps and flags', 'Data'] as const;

export const PLUGIN_DOCS: ComponentDoc[] = [...datePluginDocs, ...inputPluginDocs, ...editorPluginDocs, ...mediaPluginDocs, ...boardPluginDocs, ...builderPluginDocs, ...notificationPluginDocs, ...chartPluginDocs, ...mapPluginDocs, ...tablePluginDocs, ...showcasePluginDocs, ...advancedPluginDocs].sort(
  (a, b) => PLUGIN_CATEGORIES.indexOf(a.category as (typeof PLUGIN_CATEGORIES)[number]) - PLUGIN_CATEGORIES.indexOf(b.category as (typeof PLUGIN_CATEGORIES)[number]),
);
