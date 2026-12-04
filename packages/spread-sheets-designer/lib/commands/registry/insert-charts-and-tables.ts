import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createInsertChartsAndTablesSpecs = (): Record<string, Spec> => ({
  insertTable: {
    text: rc("insertTableText"),
    title: rc("insertTable"),
    iconClass: "ribbon-button-table",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertTableFromDataTable: {
    text: rc("insertTableFromDataTableText"),
    title: rc("insertTableFromDataTable"),
    type: "dropdown",
    dropdownArrow: true,
    iconClass: "ribbon-button-table-from-data-table",
  },
  insertChart: {
    text: rc("insertChartText"),
    title: rc("insertChart"),
    iconClass: "ribbon-button-chart",
    bigButton: true,
    maxWidth: 50,
  },
  columnOrBarChartPreview: {
    title: rc("columnOrBarChartPreview"),
    iconClass: "ribbon-button-chart-column",
    dropdownMaxWidth: 220,
  },
  treeMapOrSunburstChartPreview: {
    title: rc("treeMapOrSunburstChartPreview"),
    iconClass: "ribbon-button-chart-treemap",
    dropdownMaxWidth: 190,
  },
  funnelOrStockChartPreview: {
    title: rc("funnelOrStockChartPreview"),
    iconClass: "ribbon-button-chart-funnel",
    dropdownMaxWidth: 220,
  },
  lineOrAreaChartPreview: {
    title: rc("lineOrAreaChartPreview"),
    iconClass: "ribbon-button-chart-line",
    dropdownMaxWidth: 220,
  },
  pieOrDoughnutChartPreview: {
    title: rc("pieOrDoughnutChartPreview"),
    iconClass: "ribbon-button-chart-pie",
    dropdownMaxWidth: 180,
  },
  comboChartPreview: {
    title: rc("comboChartPreview"),
    iconClass: "ribbon-button-chart-combo",
    dropdownMaxWidth: 210,
  },
  scatterOrBubbleChartPreview: {
    title: rc("scatterOrBubbleChartPreview"),
    iconClass: "ribbon-button-chart-scatter",
    dropdownMaxWidth: 210,
  },
});
