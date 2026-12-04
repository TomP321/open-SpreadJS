import type { Spec } from "./builders.ts";
import { rc } from "./builders.ts";

export const calculationSpecs: Record<string, Spec> = {
  pivotTableFieldsItemsSets: {
    text: rc("pivotTableFieldsItemsSetsText"),
    title: rc("pivotTableFieldsItemsSets"),
    type: "dropdown",
    iconClass: "ribbon-button-pivot-table-fields-items-sets",
    bigButton: true,
    dropdownMaxWidth: 200,
  },
  pivotTableCalculatedField: {
    text: rc("pivotTableCalculatedFieldText"),
    title: rc("pivotTableCalculatedField"),
  },
  PivotTableCalculatedItem: {
    text: rc("PivotTableCalculatedItemText"),
    title: rc("PivotTableCalculatedItem"),
  },
  PivotTableSolveOrder: {
    text: rc("PivotTableSolveOrderText"),
    title: rc("PivotTableSolveOrder"),
  },
  pivotTableListFormulas: {
    text: rc("pivotTableListFormulas"),
    title: rc("pivotTableListFormulas"),
    iconClass: "ribbon-button-pivot-table-analyze-options",
  },
  pivotTableFieldList: {
    text: rc("pivotTableFieldList"),
    title: rc("pivotTableFieldList"),
    type: "checkbox",
    iconClass: "ribbon-button-pivot-table-field-list",
    bigButton: true,
    maxWidth: 62,
  },
  pivotTableButtons: {
    text: rc("pivotTableButtons"),
    title: rc("pivotTableButtons"),
    type: "checkbox",
    iconClass: "ribbon-button-pivot-table-drill-button",
    bigButton: true,
  },
  pivotTableShowHeaders: {
    text: rc("pivotTableShowHeaders"),
    title: rc("pivotTableShowHeaders"),
    type: "checkbox",
    iconClass: "ribbon-button-pivot-table-field-headers",
    bigButton: true,
    maxWidth: 76,
  },
};
