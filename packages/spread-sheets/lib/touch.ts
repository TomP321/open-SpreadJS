// GC.Spread.Sheets.Touch — touch toolstrip model + DOM (TASK 44 item 2).
// Contract: public d.ts Touch namespace (TouchToolStrip, TouchToolStripItem,
// TouchToolStripSeparator). Trial semantics recorded through the black-box probe
// .probe/api-sweep-probe.mjs (segments `touch*`): model defaults, item and
// separator naming counters, render timing, `canExecute` gating, DOM structure
// (tags/classes observed through the public API only — official CSS and icon
// bitmaps are never read or copied). All glyphs are our own SVG paths.

export {
  touchContextFor,
  createWorkbookTouchToolStrip,
} from './touch/context.ts';
export { TouchToolStripItem } from './touch/item.ts';
export { TouchToolStripSeparator } from './touch/separator.ts';
export type { TouchToolStripEntry } from './touch/entry.ts';
export { TouchToolStrip } from './touch/strip.ts';
