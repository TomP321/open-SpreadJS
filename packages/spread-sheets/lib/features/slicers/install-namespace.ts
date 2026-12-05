import { GC } from '../../generated/enums.ts';
import { SlicerCollection } from './collection.ts';
import { Slicer } from './slicer.ts';
import { GeneralSlicerData } from './general-data.ts';
import { TableSlicerData } from './table-data.ts';
import { ItemSlicer, DOMTableSlicer } from './dom-slicer.ts';
import {
  SlicerBorder,
  SlicerStyle,
  SlicerStyleInfo,
  SlicerStyles,
  TimelineStyle,
  TimelineStyles,
} from './styles.ts';
import {
  CustomSlicerThemeManager,
  CustomTimelineThemeManager,
} from './themes-manager.ts';

// The generated namespace type does not include all runtime-registered constructors.
const sheetsNamespace = GC.Spread.Sheets as Record<
  string,
  Record<string, unknown>
>;

// The top-level alias is likewise populated in place before fallback registration.
const topNamespace = GC.Spread as Record<string, Record<string, unknown>>;

const slicersNamespace = (sheetsNamespace.Slicers ??= {});

const topSlicersNamespace = (topNamespace.Slicers ??= {});

export function registerNamespace(): void {
  slicersNamespace.Slicer = Slicer;
  slicersNamespace.SlicerCollection = SlicerCollection;
  slicersNamespace.SlicerBorder = SlicerBorder;
  slicersNamespace.SlicerStyle = SlicerStyle;
  slicersNamespace.SlicerStyleInfo = SlicerStyleInfo;
  slicersNamespace.SlicerStyles = SlicerStyles;
  slicersNamespace.TimelineStyle = TimelineStyle;
  slicersNamespace.TimelineStyles = TimelineStyles;
  slicersNamespace.TableSlicerData = TableSlicerData;
  slicersNamespace.ItemSlicer = ItemSlicer;
  slicersNamespace.DOMTableSlicer = DOMTableSlicer;
  slicersNamespace.CustomSlicerThemeManager = CustomSlicerThemeManager;
  slicersNamespace.CustomTimelineThemeManager = CustomTimelineThemeManager;
  topSlicersNamespace.GeneralSlicerData = GeneralSlicerData;
}
