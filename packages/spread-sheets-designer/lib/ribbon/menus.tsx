/* Ribbon dropdown host and the menu contents it renders: plain command lists,
 * combo/list dropdowns, the group overflow menus, the Editing menu, function
 * galleries, the shape Size menu, the color menus, the Table and Cell Styles
 * galleries and the theme galleries. */
export { ConditionalFormattingFlyout } from './conditional-controls/ConditionalFormattingFlyout.tsx';
export { MarginsMenu } from './page-controls/MarginsMenu.tsx';
export {
  MARGIN_CANVAS_W,
  MARGIN_CANVAS_H,
  MARGIN_CARD_H,
  marginCardGeometry,
  paintMarginsCards,
} from './page-controls/margins-painter.ts';
export {
  HISTORY_LABELS,
  historyLabels,
  historyUndoSteps,
} from './menu-controls/history-model.ts';
export { MENU_ONLY_ICON } from './menu-controls/menu-only-icons.ts';
export { RibbonMenu } from './shell/RibbonMenu.tsx';
export { galleryMaxHeightFor } from './shell/popup-gallery.ts';
export { pruneAddChartElementMenu } from './shell/prune-add-chart-element-menu.ts';
