import type { Spec } from "./builders.ts";
import { rc } from "./builders.ts";

export const totalSpecs: Record<string, Spec> = {

  /* Design tab -------------------------------------------------------------- */
  pivotTableSubtotals: {
    text: rc("pivotTableSubtotals"),
    title: rc("pivotTableSubtotals"),
    type: "dropdown",
    iconClass: "ribbon-button-pivot-table-subtotal",
    bigButton: true,
    dropdownMaxWidth: 300,
    maxWidth: 62,
  },
  pivotTableSubtotalsNotShow: {
    text: rc("pivotTableSubtotalsNotShow"),
    title: rc("pivotTableSubtotalsNotShow"),
    iconClass: "ribbon-button-pivot-table-not-subtotal",
  },
  pivotTableSubtotalsAtBottom: {
    text: rc("pivotTableSubtotalsAtBottom"),
    title: rc("pivotTableSubtotalsAtBottom"),
    iconClass: "ribbon-button-pivot-table-subtotal-bottom",
  },
  pivotTableSubtotalsAtTop: {
    text: rc("pivotTableSubtotalsAtTop"),
    title: rc("pivotTableSubtotalsAtTop"),
    iconClass: "ribbon-button-pivot-table-subtotal-top",
  },
  pivotTableGrandTotals: {
    text: rc("pivotTableGrandTotals"),
    title: rc("pivotTableGrandTotals"),
    type: "dropdown",
    iconClass: "ribbon-button-pivot-table-grand-total",
    bigButton: true,
    dropdownMaxWidth: 240,
    maxWidth: 62,
  },
  pivotTableGrandTotalsOffRowColumn: {
    text: rc("pivotTableGrandTotalsOffRowColumn"),
    title: rc("pivotTableGrandTotalsOffRowColumn"),
    iconClass: "ribbon-button-pivot-table-off-row-col",
  },
  pivotTableGrandTotalsOnRowColumn: {
    text: rc("pivotTableGrandTotalsOnRowColumn"),
    title: rc("pivotTableGrandTotalsOnRowColumn"),
    iconClass: "ribbon-button-pivot-table-on-row-col",
  },
  pivotTableGrandTotalsOnRowOnly: {
    text: rc("pivotTableGrandTotalsOnRowOnly"),
    title: rc("pivotTableGrandTotalsOnRowOnly"),
    iconClass: "ribbon-button-pivot-table-on-row",
  },
  pivotTableGrandTotalsOnColumnOnly: {
    text: rc("pivotTableGrandTotalsOnColumnOnly"),
    title: rc("pivotTableGrandTotalsOnColumnOnly"),
    iconClass: "ribbon-button-pivot-table-on-col",
  },
};
