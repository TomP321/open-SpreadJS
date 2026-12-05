import type { GC } from '@mescius/spread-sheets';

/* -------------------------------------------------------- contract types --- */

export type Workbook = GC.Spread.Sheets.Workbook;
export type Worksheet = GC.Spread.Sheets.Worksheet;
export type Style = GC.Spread.Sheets.Style;
export type Hyperlink = GC.Spread.Sheets.IHyperlink;
export type PrintInfo = GC.Spread.Sheets.Print.PrintInfo;
export type Table = GC.Spread.Sheets.Tables.Table;
export type DataValidator =
  GC.Spread.Sheets.DataValidation.DefaultDataValidator;
export type SheetArea = GC.Spread.Sheets.SheetArea;
export type StorageType = GC.Spread.Sheets.StorageType;

/** The GC namespace root, as handed around by `Designer.gc` / `globalThis.GC`. */
export type GCRoot = typeof GC;
