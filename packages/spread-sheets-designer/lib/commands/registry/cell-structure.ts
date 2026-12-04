import type { Spec } from "./spec.ts";
import { r, rc } from "./resources.ts";

export const createCellStructureSpecs = (): Record<string, Spec> => ({
  cellsInsert: {
    title: r("insert"),
    text: r("insert"),
    iconClass: "ribbon-button-insert",
    bigButton: true,
  },
  insertCells: {
    title: r("insertCells"),
    iconClass: "ribbon-button-insert-cells",
  },
  insertSheetRows: {
    title: r("insertSheetRows"),
    iconClass: "ribbon-button-insert-sheet-rows",
  },
  insertSheetColumns: {
    title: r("insertSheetColumns"),
    iconClass: "ribbon-button-insert-sheet-columns",
  },
  insertSheet: {
    title: r("insertSheet"),
    iconClass: "ribbon-button-insert-sheet",
  },
  cellsDelete: {
    title: r("delete"),
    text: r("delete"),
    iconClass: "ribbon-button-delete",
    bigButton: true,
  },
  deleteCells: {
    title: r("deleteCells"),
    iconClass: "ribbon-button-delete-cells",
  },
  deleteSheetRows: {
    title: r("deleteSheetRows"),
    iconClass: "ribbon-button-delete-sheet-rows",
  },
  deleteSheetColumns: {
    title: r("deleteSheetColumns"),
    iconClass: "ribbon-button-delete-sheet-columns",
  },
  deleteSheet: {
    title: r("deleteSheet"),
    iconClass: "ribbon-button-delete-sheet",
  },
  cellsFormat: {
    title: r("format"),
    text: r("format"),
    iconClass: "ribbon-button-format",
    bigButton: true,
  },
  cellFormatRowHeight: {
    title: r("rowHeight"),
    iconClass: "ribbon-button-row-height",
  },
  autoFitRowHeight: { title: r("autofitRowHeight") },
  defaultRowHeight: { title: r("defaultHeight") },
  cellFormatColumnWidth: {
    title: r("columnWidth"),
    iconClass: "ribbon-button-column-width",
  },
  autoFitColumnWidth: { title: r("autofitColumnWidth") },
  defaultColumnWidth: { title: r("defaultWidth") },
  hideRows: { title: r("hideRows") },
  hideColumns: { title: r("hideColumns") },
  unHideRows: { title: r("unHideRows") },
  unHideColumns: { title: r("unHideColumns") },
  headers: { title: rc("headers") },
  cellFormatProtectSheet: {
    title: r("protectSheet"),
    iconClass: "ribbon-button-protect-sheet",
  },
  unProtectSheet: {
    title: r("unProtectSheet"),
    iconClass: "ribbon-button-protect-sheet",
  },
  lockCells: {
    title: r("lockCells"),
    iconClass: "ribbon-button-protect-sheet",
  },
  unLockCells: {
    title: r("unLockCells"),
    iconClass: "ribbon-button-unlock-cells",
  },
});
