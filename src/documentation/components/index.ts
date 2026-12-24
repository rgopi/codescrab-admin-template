/** Registry of component documentation pages, in display order. */
import type { ComponentDoc } from '../types';
import { advancedDocs } from './advanced';
import { buttonDocs } from './buttons';
import { contentDocs } from './content';
import { dataDocs } from './data';
import { extraDocs } from './extras';
import { feedbackDocs } from './feedback';
import { formDocs } from './forms';
import { navigationDocs } from './navigation';
import { overlayDocs } from './overlays';
import { searchSelectDocs } from './searchSelect';

export const COMPONENT_DOCS: ComponentDoc[] = [...buttonDocs, ...formDocs, ...searchSelectDocs, ...feedbackDocs, ...overlayDocs, ...navigationDocs, ...dataDocs, ...contentDocs, ...extraDocs, ...advancedDocs];

export const COMPONENT_CATEGORIES = [...new Set(COMPONENT_DOCS.map((d) => d.category))];

export const getComponentDoc = (slug: string) => COMPONENT_DOCS.find((d) => d.slug === slug);
