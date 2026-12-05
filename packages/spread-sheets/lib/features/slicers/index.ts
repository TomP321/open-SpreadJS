/**
 * Slicers feature entry point. Importing this module registers the public
 * classes on the GC namespaces (see install.ts) — worksheet.ts pulls it in so
 * the registration always happens with the core bundle.
 */
import './install.ts';

export { GeneralSlicerData } from './general-data.ts';
export { TableSlicerData } from './table-data.ts';
export { Slicer } from './slicer.ts';
export { SlicerCollection } from './collection.ts';
export { ItemSlicer, DOMTableSlicer } from './dom-slicer.ts';
export {
  SlicerBorder,
  SlicerStyle,
  SlicerStyleInfo,
  SlicerStyles,
  TimelineStyle,
  TimelineStyles,
  resolveSlicerColor,
} from './styles.ts';
export {
  CustomSlicerThemeManager,
  CustomTimelineThemeManager,
} from './themes-manager.ts';
export type {
  ISlicerConditional,
  ISlicerDataItem,
  ISlicerFilteredData,
  ISlicerListener,
  ISlicerRangeConditional,
  SlicerItem,
  SlicerBorderStyle,
  ISlicerChangedEventArgs,
} from './types.ts';
