import type { DesignerApi as Designer } from '../designer-api.ts';

// Core-only event names are absent from the public contract and may not be available.
export type WorkbookEvents = Designer["gc"]["Spread"]["Sheets"]["Events"] & {
  EnterCellInternal?: string;
  ActiveCellChanged?: string;
  ZoomChangedInternal?: string;
  ShapeDoubleClickInternal?: string;
};
