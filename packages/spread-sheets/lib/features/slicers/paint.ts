/**
 * Slicer painting: layout math (shared with hit-testing) and the canvas draw.
 * Every glyph (caption icons, item buttons, check marks) is our own vector
 * code; colours/fonts come from the resolved SlicerStyle, matching the trial.
 * Geometry numbers were measured black-box from trial screenshots:
 *   outer border 1px #5b9bd5 at (-0.5,-0.5,w,h); header line y=23 x9..185 #adcdea;
 *   first item top y=29, row pitch = itemHeight + 6.5; item box x=9 w=162
 *   (h = itemHeight + 4 for the first row, + 5 below), rounded ~3.5px;
 *   selected item: fill #bdd7ee (Accent 1 60), left border #999999, right #b4b9be,
 *   first row top #999999 / bottom #a3a3a3; other rows 2px rings (#cccccc outer,
 *   #abb8c4 inner top, #abb8c3 inner bottom). Unselected: white fill, #cccccc
 *   border, first row bottom #d1d1d1, other rings #e6e6e6 outer / #e5e5e5 inner.
 */
export type { ItemRect } from './slicer-grid-layout.ts';
export type { ScrollbarRect } from './slicer-grid-layout.ts';
export type { SlicerLayout } from './slicer-grid-layout.ts';
export { slicerLayout } from './slicer-grid-layout.ts';
export { scrollbarThumbOffset } from './slicer-grid-layout.ts';
export { canvasFont } from './slicer-paint-style.ts';
export { fillStyle } from './slicer-paint-style.ts';
export type { PaintState } from './slicer-paint-list.ts';
export { paintSlicer } from './slicer-paint-list.ts';
export { mixHex } from './slicer-paint-style.ts';
