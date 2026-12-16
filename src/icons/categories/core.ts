/**
 * Core interface icons used by the layouts and navigation.
 * Original drawings on a 24×24 grid, 1.75 stroke. Phase 4 grows the library
 * to 1000+ icons in per-category files next to this one.
 */
import { defineIcons } from '../registry/types';

const dot = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="1.4" fill="currentColor" stroke="none"/>`;

export const generalIcons = defineIcons('general', [
  ['home', '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-6h4v6"/>', ['house', 'start']],
  ['search', '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', ['find', 'magnifier']],
  ['plus', 'M12 5v14M5 12h14', ['add', 'new']],
  ['minus', 'M5 12h14', ['remove', 'subtract']],
  ['check', 'm5 12.5 4.5 4.5L19 7.5', ['done', 'tick', 'ok']],
  ['close', 'M6 6l12 12M18 6 6 18', ['x', 'dismiss', 'cancel']],
  ['check-circle', '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/>', ['success', 'complete']],
  ['x-circle', '<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>', ['error', 'fail']],
  ['info', '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>', ['information', 'about']],
  ['help', '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8v.2"/>', ['question', 'support', 'faq']],
  ['alert-triangle', '<path d="M10.3 4.3 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4.5M12 17v.2"/>', ['warning', 'caution']],
  ['star', 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z', ['favorite', 'rating']],
  ['bookmark', 'M6.5 3.5h11v17l-5.5-4-5.5 4Z', ['save', 'mark']],
  ['copy', '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>', ['duplicate', 'clipboard']],
  ['refresh', '<path d="M19.5 12A7.5 7.5 0 0 1 6.3 16.9M4.5 12a7.5 7.5 0 0 1 13.2-4.9"/><path d="M17.7 3.5v3.6h-3.6M6.3 20.5v-3.6h3.6"/>', ['reload', 'sync']],
  ['reset', '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>', ['undo', 'restore']],
  ['eye', '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>', ['view', 'show', 'visible']],
  ['clock', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', ['time', 'history']],
  ['globe', '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.5 5.2 3.5 8.5s-1.1 6.2-3.5 8.5c-2.4-2.3-3.5-5.2-3.5-8.5S9.6 5.8 12 3.5Z"/>', ['world', 'web', 'language']],
  ['map-pin', '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>', ['location', 'place']],
  ['external-link', '<path d="M13.5 4.5h6v6M19.5 4.5 11 13"/><path d="M17 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7H10"/>', ['open', 'new window']],
  ['dots-vertical', dot(12, 5.5) + dot(12, 12) + dot(12, 18.5), ['more', 'menu', 'kebab']],
  ['dots-horizontal', dot(5.5, 12) + dot(12, 12) + dot(18.5, 12), ['more', 'ellipsis']],
  ['sun', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', ['light', 'day']],
  ['moon', 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z', ['dark', 'night']],
  ['droplet', 'M12 3.5s6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0c0-4.4 6.5-11 6.5-11Z', ['color', 'water', 'ink']],
  ['activity', 'M3.5 12h3.5l2.5-6 5 12 2.5-6h3.5', ['pulse', 'feed']],
]);

export const navigationIcons = defineIcons('navigation', [
  ['menu', 'M4 6h16M4 12h16M4 18h16', ['hamburger', 'bars']],
  ['chevron-down', 'm6 9 6 6 6-6', ['expand', 'caret']],
  ['chevron-up', 'm6 15 6-6 6 6', ['collapse']],
  ['chevron-right', 'm9 6 6 6-6 6', ['next', 'forward']],
  ['chevron-left', 'm15 6-6 6 6 6', ['previous', 'back']],
  ['arrow-right', 'M5 12h14M13 6l6 6-6 6', ['next']],
  ['arrow-left', 'M19 12H5M11 6l-6 6 6 6', ['back']],
  ['grid', ['4', '10', '16'].flatMap((x) => ['4', '10', '16'].map((y) => `<rect x="${x}" y="${y}" width="4" height="4" rx="1"/>`)).join(''), ['apps', 'launcher']],
  ['sitemap', '<rect x="9" y="3.5" width="6" height="4.5" rx="1"/><rect x="3" y="16" width="6" height="4.5" rx="1"/><rect x="15" y="16" width="6" height="4.5" rx="1"/><path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/>', ['hierarchy', 'structure']],
  ['layout-sidebar', '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9 4.5v15"/>', ['layout', 'vertical']],
  ['layout-top', '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17"/>', ['layout', 'horizontal']],
  ['sidebar-collapse', '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9 4.5v15M15.5 9.5 13 12l2.5 2.5"/>', ['compact', 'close']],
  ['sidebar-expand', '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9 4.5v15M13 9.5l2.5 2.5-2.5 2.5"/>', ['expand', 'open']],
  ['maximize', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', ['fullscreen', 'full width']],
  ['minimize', 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5', ['exit fullscreen', 'boxed']],
  ['log-out', '<path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14"/><path d="M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5"/>', ['sign out', 'exit']],
  ['command', '<path d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H17.5A2.5 2.5 0 1 0 15 6.5v11a2.5 2.5 0 1 0 2.5-2.5h-11A2.5 2.5 0 1 0 9 17.5Z"/>', ['shortcut', 'palette', 'keyboard']],
  ['text-direction', '<path d="M10 4.5v10M14 4.5v10M16.5 4.5H9.5a3 3 0 0 0 0 6H10"/><path d="M20 18.5H5M8 15.5l-3 3 3 3"/>', ['rtl', 'ltr', 'direction']],
]);

export const dashboardIcons = defineIcons('dashboard', [
  ['dashboard', '<rect x="3.5" y="3.5" width="7" height="9" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="15.5" width="7" height="5" rx="1.5"/>', ['overview', 'widgets']],
  ['chart-bar', 'M4 20.5h16M7 17v-6M12 17V6M17 17v-9', ['analytics', 'stats', 'graph']],
  ['chart-line', '<path d="M3.5 20.5h17"/><path d="m4.5 15.5 5-5 3.5 3.5 6.5-7"/>', ['trend', 'graph']],
  ['chart-pie', '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12Z"/><path d="M15 3.8A8.5 8.5 0 0 1 20.2 9H15Z"/>', ['share', 'percentage']],
  ['layers', '<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>', ['stack', 'levels']],
]);

export const userIcons = defineIcons('users', [
  ['user', '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>', ['person', 'profile', 'account']],
  ['users', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>', ['people', 'team', 'group']],
]);

export const securityIcons = defineIcons('security', [
  ['shield', 'M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z', ['protection', 'secure']],
  ['shield-check', '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z"/><path d="m9 12 2 2 4-4"/>', ['verified', 'roles']],
  ['lock', '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', ['password', 'locked', 'auth']],
]);

export const settingsIcons = defineIcons('settings', [
  ['settings', '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>', ['gear', 'preferences', 'cog']],
  ['sliders', '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', ['controls', 'adjust', 'filters']],
  ['palette', '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/>' + dot(7.5, 11) + dot(10, 7.2) + dot(14.5, 7.2), ['theme', 'colors', 'paint']],
  ['type', 'M5 7V5h14v2M12 5v14M9 19h6', ['font', 'typography', 'text']],
  ['radius', 'M5 19V11a6 6 0 0 1 6-6h8', ['corner', 'border radius']],
  ['monitor', '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', ['desktop', 'screen', 'system']],
]);

export const communicationIcons = defineIcons('communication', [
  ['bell', '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', ['notification', 'alert']],
  ['mail', '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>', ['email', 'envelope', 'message']],
  ['inbox', '<path d="M3.5 13.5 6 5h12l2.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19Z"/><path d="M3.5 13.5h5l1.2 2.5h4.6l1.2-2.5h5"/>', ['tray', 'messages']],
  ['chat', 'M20.5 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20.5 12Z', ['message', 'conversation', 'bubble']],
  ['megaphone', '<path d="M4 10v4a1 1 0 0 0 1 1h2l8 4.5v-15L7 9H5a1 1 0 0 0-1 1Z"/><path d="M7 15l1.2 4.5M18.5 9.5a3.5 3.5 0 0 1 0 5"/>', ['marketing', 'announce', 'campaign']],
]);

export const workIcons = defineIcons('business', [
  ['briefcase', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>', ['work', 'job', 'business']],
  ['building', '<path d="M4.5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 14.5 5v15.5M14.5 9.5H18a1.5 1.5 0 0 1 1.5 1.5v9.5M3 20.5h18M8 7.5h3M8 11h3M8 14.5h3"/>', ['company', 'office']],
  ['calendar', '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', ['date', 'schedule', 'event']],
  ['kanban', '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M7.5 7.5v8M12 7.5v4.5M16.5 7.5v10"/>', ['board', 'columns', 'tasks']],
  ['check-square', '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="m8 12.2 2.8 2.8L16 9.5"/>', ['task', 'todo', 'checkbox']],
  ['ticket', '<path d="M4 6.5h16v3.5a2 2 0 0 0 0 4v3.5H4V14a2 2 0 0 0 0-4Z"/><path d="M14 6.5v11" stroke-dasharray="2 2"/>', ['support', 'coupon']],
  ['graduation-cap', '<path d="m12 4.5 10 5-10 5-10-5Z"/><path d="M6 11.5v4.5c3.5 2.7 8.5 2.7 12 0v-4.5M22 9.5v5"/>', ['education', 'school']],
  ['heart-pulse', '<path d="M20 9.2c0 5-8 10.3-8 10.3S4 14.2 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2Z"/><path d="M4.5 12.5h4l1.5-2.5 2.5 5 1.5-2.5h5.5"/>', ['health', 'medical']],
]);

export const commerceIcons = defineIcons('ecommerce', [
  ['shopping-cart', '<path d="M3 4h2.5l2.2 10.5h10.6L20.5 7.5H6.4"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>', ['cart', 'shop', 'buy']],
  ['package', '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>', ['box', 'product', 'shipment']],
  ['tag', '<path d="M3.5 4.5v6.3a1.5 1.5 0 0 0 .4 1l8.3 8.3a1.5 1.5 0 0 0 2.1 0l5.8-5.8a1.5 1.5 0 0 0 0-2.1L11.8 3.9a1.5 1.5 0 0 0-1-.4H4.5a1 1 0 0 0-1 1Z"/><circle cx="8" cy="8" r="1.3"/>', ['price', 'label', 'category']],
  ['credit-card', '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M6.5 15h4"/>', ['payment', 'card']],
  ['receipt', '<path d="M5.5 3.5h13v17l-2.2-1.5-2.1 1.5-2.2-1.5-2.2 1.5-2.1-1.5-2.2 1.5Z"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/>', ['invoice', 'bill']],
  ['truck', '<path d="M3 6.5h11v10H3ZM14 9.5h3.8l3.2 3.5v3.5h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>', ['shipping', 'delivery']],
]);

export const fileIcons = defineIcons('files', [
  ['file', '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5Z"/><path d="M14 3.5v5h5"/>', ['document', 'page']],
  ['folder', 'M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z', ['directory']],
  ['newspaper', '<rect x="3.5" y="4.5" width="13" height="15" rx="1.5"/><path d="M16.5 8.5h3v9a2 2 0 0 1-4 0M6.5 8h7M6.5 11.5h7M6.5 15h4"/>', ['blog', 'news', 'article']],
]);

export const developmentIcons = defineIcons('development', [
  ['code', 'm8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.5 5l-3 14', ['source', 'developer']],
  ['plug', '<path d="M9 3.5V8M15 3.5V8M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0Z"/><path d="M12 17v3.5"/>', ['plugin', 'connect', 'integration']],
  ['shapes', '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><circle cx="16.75" cy="7.25" r="3.75"/><path d="M7.25 13 11 20.5H3.5Z"/><path d="m16.75 12.8 3.95 3.95-3.95 3.95-3.95-3.95Z"/>', ['components', 'ui', 'elements']],
]);

export const actionIcons = defineIcons('general', [
  ['eye-off', '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.9 3.7M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>', ['hide', 'invisible', 'password']],
  ['edit', '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>', ['pencil', 'write', 'modify']],
  ['trash', '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5A1 1 0 0 1 10 3.5h4a1 1 0 0 1 1 1V7"/>', ['delete', 'remove', 'bin']],
  ['download', '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>', ['save', 'export']],
  ['upload', '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 19.5h15"/>', ['import']],
  ['cloud-upload', '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 9"/><path d="M12 20v-7.5M9 15l3-3 3 3"/>', ['upload', 'cloud']],
  ['filter', 'M4 5h16l-6 7.5V18l-4 2v-7.5Z', ['funnel', 'sort']],
  ['send', '<path d="m21 3-9.5 18-2-8-8-2Z"/><path d="M21 3 9.5 13"/>', ['paper plane', 'submit']],
  ['save', '<path d="M5 3.5h11l3.5 3.5v12a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5Z"/><path d="M8 3.5V8h7V3.5M8 20.5v-6h8v6"/>', ['floppy', 'disk']],
  ['share', '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4"/>', ['social', 'network']],
  ['heart', 'M20 9.2c0 5-8 10.3-8 10.3S4 14.2 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2Z', ['love', 'like', 'favorite']],
  ['link', '<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L11.6 6.7"/><path d="M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.5-1.5"/>', ['url', 'chain']],
  ['phone', 'M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 3.5 5.5 1.5 1.5 0 0 1 5 4Z', ['call', 'telephone']],
  ['printer', '<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8.5" rx="1.5"/><path d="M7 14h10v6.5H7Z"/>', ['print']],
  ['zoom-in', '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8v6M8 11h6"/>', ['magnify', 'enlarge', 'zoom']],
  ['zoom-out', '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M8 11h6"/>', ['shrink', 'zoom']],
  ['pipette', '<path d="m14.5 6.5 3 3"/><path d="M16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3l-2 2-3.5-3.5Z"/><path d="m13 8-8 8v3.5h3.5l8-8"/>', ['eyedropper', 'color picker', 'sample colour']],
  ['archive', '<rect x="3" y="4" width="18" height="4.5" rx="1"/><path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4"/>', ['box', 'store']],
  ['zap', 'M13 2.5 4.5 13.5H12l-1 8 8.5-11H12Z', ['bolt', 'lightning', 'power', 'fast']],
  ['image', '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-4.5-4.5-9.5 8"/>', ['photo', 'picture']],
  ['user-plus', '<circle cx="10" cy="8" r="4"/><path d="M3 20.5a7 7 0 0 1 12.5-4.3M18.5 14v6M15.5 17h6"/>', ['add user', 'invite']],
  ['trending-up', '<path d="m3.5 17 6-6 4 4 7-7.5"/><path d="M15 7.5h5.5V13"/>', ['growth', 'increase', 'up']],
  ['trending-down', '<path d="m3.5 7 6 6 4-4 7 7.5"/><path d="M15 16.5h5.5V11"/>', ['decline', 'decrease', 'down']],
  ['lock-open', '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5"/>', ['unlock', 'unlocked']],
  ['list', 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', ['bullets', 'items']],
]);

export const moreNavigationIcons = defineIcons('navigation', [
  ['chevrons-left', 'm11 6-6 6 6 6M18 6l-6 6 6 6', ['first', 'rewind']],
  ['chevrons-right', 'm13 6 6 6-6 6M6 6l6 6-6 6', ['last', 'forward']],
  ['chevrons-up-down', 'm7 9.5 5-5 5 5M7 14.5l5 5 5-5', ['sort', 'select']],
  ['arrow-up', 'M12 19V5M6 11l6-6 6 6', ['up', 'ascending']],
  ['arrow-down', 'M12 5v14M6 13l6 6 6-6', ['down', 'descending']],
]);
