/**
 * Arrows: drawn once pointing up and rotated for each direction, so every
 * direction is a distinct, meaningful icon (arrow-circle-down-left, ...).
 */
import { circle, line, polyline, rect, rotate, solid } from '../registry/draw';
import { defineIcons } from '../registry/types';

const DIRS: [name: string, deg: number][] = [
  ['up', 0],
  ['up-right', 45],
  ['right', 90],
  ['down-right', 135],
  ['down', 180],
  ['down-left', 225],
  ['left', 270],
  ['up-left', 315],
];
const STRAIGHT = DIRS.filter(([, d]) => d % 90 === 0);

const arrowUp = line(12, 19, 12, 5) + polyline([[6, 11], [12, 5], [18, 11]]);
const smallArrowUp = line(12, 16, 12, 8) + polyline([[8.5, 11.5], [12, 8], [15.5, 11.5]]);

const family = (prefix: string, body: (deg: number) => string, dirs = DIRS, tags: string[] = []) =>
  dirs.map(([d, deg]) => [`${prefix}-${d}`, body(deg), [...tags, d.replace('-', ' '), 'direction']] as [string, string, string[]]);

export const arrowIcons = defineIcons('arrows', [
  // Diagonal plain arrows (straight ones live in core).
  ...family('arrow', (deg) => rotate(deg, arrowUp), DIRS.filter(([, d]) => d % 90 !== 0), ['arrow']),
  ...family('arrow-circle', (deg) => circle(12, 12, 9) + rotate(deg, smallArrowUp), DIRS, ['arrow', 'circle']),
  ...family('arrow-square', (deg) => rect(3, 3, 18, 18, 3) + rotate(deg, smallArrowUp), DIRS, ['arrow', 'square', 'box']),
  ...family('chevron-circle', (deg) => circle(12, 12, 9) + rotate(deg, polyline([[8, 13.5], [12, 9.5], [16, 13.5]])), STRAIGHT, ['chevron', 'circle']),
  ...family('arrow-bar', (deg) => rotate(deg, line(12, 20, 12, 8) + polyline([[7, 13], [12, 8], [17, 13]]) + line(5, 4, 19, 4)), STRAIGHT, ['to edge', 'top', 'bottom', 'collapse']),
  ...family('arrow-big', (deg) => rotate(deg, '<path d="M12 3.5 20 12h-4.5v8.5h-7V12H4Z"/>'), STRAIGHT, ['arrow', 'bold']),
  ...family('arrow-narrow', (deg) => rotate(deg, line(12, 21, 12, 3) + polyline([[9, 6], [12, 3], [15, 6]])), STRAIGHT, ['arrow', 'thin', 'long']),
  ...family('arrow-dashed', (deg) => rotate(deg, '<path d="M12 20v-2M12 15v-2M12 10V5"/>' + polyline([[7.5, 9.5], [12, 5], [16.5, 9.5]])), STRAIGHT, ['arrow', 'dotted', 'path']),
  ...family('caret', (deg) => rotate(deg, solid('M12 8 18 15H6Z')), STRAIGHT, ['triangle', 'sort', 'dropdown']),
  ...family('triangle-arrow', (deg) => rotate(deg, '<path d="M12 5 19.5 18h-15Z"/>'), STRAIGHT, ['play', 'triangle', 'outline']),
  ['chevrons-up', 'm7 11.5 5-5 5 5M7 17.5l5-5 5 5', ['double', 'expand', 'up']],
  ['chevrons-down', 'm7 6.5 5 5 5-5M7 12.5l5 5 5-5', ['double', 'expand', 'down']],
  ['chevrons-left-right', 'm9 7-5 5 5 5M15 7l5 5-5 5', ['horizontal', 'resize', 'width']],
  ['corner-up-left', '<path d="M20 20v-7a4 4 0 0 0-4-4H4"/><path d="M8.5 4.5 4 9l4.5 4.5"/>', ['reply', 'back', 'return']],
  ['corner-up-right', '<path d="M4 20v-7a4 4 0 0 1 4-4h12"/><path d="M15.5 4.5 20 9l-4.5 4.5"/>', ['forward', 'redirect']],
  ['corner-down-left', '<path d="M20 4v7a4 4 0 0 1-4 4H4"/><path d="M8.5 10.5 4 15l4.5 4.5"/>', ['enter', 'return', 'key']],
  ['corner-down-right', '<path d="M4 4v7a4 4 0 0 0 4 4h12"/><path d="M15.5 10.5 20 15l-4.5 4.5"/>', ['subitem', 'indent', 'child']],
  ['corner-left-up', '<path d="M20 20h-7a4 4 0 0 1-4-4V4"/><path d="M4.5 8.5 9 4l4.5 4.5"/>', ['turn', 'up']],
  ['corner-right-up', '<path d="M4 20h7a4 4 0 0 0 4-4V4"/><path d="M10.5 8.5 15 4l4.5 4.5"/>', ['turn', 'up']],
  ['corner-left-down', '<path d="M20 4h-7a4 4 0 0 0-4 4v12"/><path d="M4.5 15.5 9 20l4.5-4.5"/>', ['turn', 'down']],
  ['corner-right-down', '<path d="M4 4h7a4 4 0 0 1 4 4v12"/><path d="M10.5 15.5 15 20l4.5-4.5"/>', ['turn', 'down']],
  ['arrows-up-down', '<path d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/>', ['sort', 'order', 'swap vertical']],
  ['arrows-left-right', '<path d="M4 8h16M16 4l4 4-4 4M20 16H4M8 12l-4 4 4 4"/>', ['swap', 'exchange', 'transfer']],
  ['arrows-move', '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>', ['drag', 'pan', 'move', 'reposition']],
  ['arrows-expand', '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>', ['fullscreen', 'enlarge', 'diagonal']],
  ['arrows-shrink', '<path d="M20 10h-6V4M4 14h6v6M14 10l6.5-6.5M10 14l-6.5 6.5"/>', ['exit fullscreen', 'collapse', 'diagonal']],
  ['arrows-split', '<path d="M12 21v-7l-6-6M12 14l6-6"/><path d="M4 12V6h6M20 12V6h-6"/>', ['split', 'branch', 'diverge']],
  ['arrows-merge', '<path d="M12 3v7l-6 6M12 10l6 6"/><path d="M4 12v6h6M20 12v6h-6"/>', ['merge', 'join', 'converge']],
  ['rotate-cw', '<path d="M20 4v5h-5"/><path d="M19.5 9A8 8 0 1 0 20 14"/>', ['clockwise', 'rotate', 'redo']],
  ['rotate-ccw', '<path d="M4 4v5h5"/><path d="M4.5 9A8 8 0 1 1 4 14"/>', ['counterclockwise', 'rotate', 'undo']],
  ['undo', '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', ['back', 'revert']],
  ['redo', '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>', ['forward', 'again']],
  ['repeat', '<path d="m17 2.5 3.5 3.5L17 9.5"/><path d="M3.5 11.5v-1A4.5 4.5 0 0 1 8 6h12.5M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5v1A4.5 4.5 0 0 1 16 18H3.5"/>', ['loop', 'recurring', 'cycle']],
  ['repeat-once', '<path d="m17 2.5 3.5 3.5L17 9.5"/><path d="M3.5 11.5v-1A4.5 4.5 0 0 1 8 6h12.5M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5v1A4.5 4.5 0 0 1 16 18H3.5"/><path d="M11 11l1.5-1v5"/>', ['loop once', 'repeat one']],
  ['shuffle', '<path d="M3 6.5h3.5c4.5 0 6.5 11 11 11H21M3 17.5h3.5c1.8 0 3-1.7 4.1-3.8M21 6.5h-3.5c-1.8 0-3 1.7-4.1 3.8"/><path d="m18 3.5 3 3-3 3M18 14.5l3 3-3 3"/>', ['random', 'mix']],
  ['refresh-ccw', '<path d="M4.5 12a7.5 7.5 0 0 1 13.2-4.9M19.5 12a7.5 7.5 0 0 1-13.2 4.9"/><path d="M6.3 3.5v3.6h3.6M17.7 20.5v-3.6h-3.6"/>', ['reload', 'sync', 'counter']],
  ['switch-horizontal', '<path d="M16 3.5 20 7.5l-4 4M20 7.5H4M8 20.5 4 16.5l4-4M4 16.5h16"/>', ['swap', 'toggle', 'exchange']],
  ['switch-vertical', '<path d="M3.5 8 7.5 4l4 4M7.5 4v16M20.5 16l-4 4-4-4M16.5 20V4"/>', ['swap', 'reorder']],
  ['trending-flat', '<path d="M3 12h17"/><path d="m16 8 4 4-4 4"/>', ['stable', 'flat', 'no change']],
  ['arrow-curve-right', '<path d="M4 19c0-7.5 4-11.5 13-11.5"/><path d="m13.5 4 3.5 3.5-3.5 3.5"/>', ['curve', 'next', 'turn']],
  ['arrow-curve-left', '<path d="M20 19c0-7.5-4-11.5-13-11.5"/><path d="M10.5 4 7 7.5l3.5 3.5"/>', ['curve', 'previous', 'turn']],
  ['arrow-u-turn', '<path d="M8 20V9.5a4.5 4.5 0 0 1 9 0V16"/><path d="m13.5 13 3.5 3.5 3.5-3.5"/>', ['u turn', 'return', 'go back']],
  ['arrow-loop', '<path d="M4 12h9a4 4 0 1 0-4-4v12"/><path d="m6 17 3 3 3-3"/>', ['loop', 'cycle', 'return']],
]);
