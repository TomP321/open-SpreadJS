/**
 * `GC.Spread.Pivot.PivotPanel` (TASK 42 item 5): the "PivotTable Fields" side
 * panel built with our own DOM/CSS/SVG. The class names, `data-*` attributes
 * and section texts follow the trial's customization contract (users style and
 * script against them); every pixel is drawn by our CSS, and the structure was
 * read black-box from the running trial (never from its sources).
 *
 * Sections (bitmask `PivotPanelSection`): fields (1), areas (2), viewList (4).
 * Layouts (`PivotPanelLayoutType`): stack (0, 2x2 area grid) / flow (1, areas
 * stacked in one column).
 */
export { PivotPanel } from './panel-class.ts';
