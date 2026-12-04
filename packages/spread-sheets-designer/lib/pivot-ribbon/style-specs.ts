import type { Spec } from "./builders.ts";
import { rc } from "./builders.ts";

export const styleSpecs: Record<string, Spec> = {
  pivotTableRowHeaders: {
    text: rc("pivotTableRowHeaders"),
    title: rc("pivotTableRowHeaders"),
    type: "checkbox",
  },
  pivotTableColumnHeaders: {
    text: rc("pivotTableColumnHeaders"),
    title: rc("pivotTableColumnHeaders"),
    type: "checkbox",
  },
  pivotTableBandedRows: {
    text: rc("pivotTableBandedRows"),
    title: rc("pivotTableBandedRows"),
    type: "checkbox",
  },
  pivotTableBandedColumns: {
    text: rc("pivotTableBandedColumns"),
    title: rc("pivotTableBandedColumns"),
    type: "checkbox",
  },
  pivotTableStyle: {
    text: rc("pivotTableStyle"),
    title: rc("pivotTableStyle"),
    type: "dropdown",
    iconClass: "ribbon-button-formattable",
    bigButton: true,
    dropdownMaxWidth: 510,
  },
  newPivotTableStyle: {
    text: rc("newPivotTableStyleText"),
    title: rc("newPivotTableStyle"),
    iconClass: "ribbon-button-new-pivot-table-style",
  },
  clearPivotTableStyle: {
    text: rc("clearPivotTableStyle"),
    title: rc("clearPivotTableStyle"),
    iconClass: "ribbon-button-clear-pivot-table-style",
  },
};
