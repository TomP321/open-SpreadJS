/**
 * Slicer view layer: each slicer owns an absolutely-positioned DOM panel with
 * its own canvas, placed by the renderer hook after every paint (scroll and
 * zoom stay correct without touching the core renderer files). All pointer
 * interaction (select, toggle items, clear filter, move, resize) happens on
 * this element, mirroring the trial's default slicer behaviour.
 */
export { renderSlicerView } from './slicer-view-layout.ts';
export { paintSlicerInto } from './slicer-view-paint.ts';
export { isFiltered } from './slicer-view-paint.ts';
export { hitTest } from './slicer-hit-test.ts';
export { applyItemClick } from './slicer-item-click.ts';
