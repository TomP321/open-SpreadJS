/**
 * ItemSlicer and DOMTableSlicer: the DOM-hosted slicer variants of the public
 * API. They render the same item list as the canvas slicer (header + buttons)
 * into their own element, driven by the shared GeneralSlicerData model.
 */
import { applySelection } from './state.ts';

export { applySelection };
export { ItemSlicer } from './dom-item-slicer.ts';
export { DOMTableSlicer } from './dom-table-slicer.ts';
