import type { Spec } from "./builders.ts";
import { rc } from "./builders.ts";

export const fieldSpecs: Record<string, Spec> = {

  /* PivotTable Analyze tab -------------------------------------------------- */
  pivotTableNameLabel: {
    text: rc("pivotTableNameLabel"),
    title: rc("pivotTableNameLabel"),
    type: "label",
    maxWidth: 99,
  },
  pivotTableName: {
    title: rc("pivotTableName"),
    type: "comboBox",
    comboWidth: 110,
  },
  pivotTableOptions: {
    text: rc("pivotTableOptionsText"),
    title: rc("pivotTableOptions"),
    iconClass: "ribbon-button-pivot-table-analyze-options",
    type: "button",
  },
  pivotTableOptionsSub: {
    text: rc("pivotTableOptionsSubText"),
    title: rc("pivotTableOptionsSub"),
  },
  pivotTableShowReportFilterPages: {
    text: rc("pivotTableShowReportFilterPagesText"),
    title: rc("pivotTableShowReportFilterPages"),
  },
  pivotTableActiveFieldLabel: {
    text: rc("pivotTableActiveFieldLabel"),
    title: rc("pivotTableActiveFieldLabel"),
    type: "label",
    maxWidth: 105,
  },
  pivotTableActiveField: {
    title: rc("pivotTableActiveField"),
    type: "comboBox",
    comboWidth: 108,
  },
  pivotTableFieldSetting: {
    text: rc("pivotTableFieldSettingText"),
    title: rc("pivotTableFieldSetting"),
    iconClass: "ribbon-button-pivot-table-field-setting",
    type: "button",
  },
  pivotTableExpandField: {
    text: rc("pivotTableExpandField"),
    title: rc("pivotTableExpandField"),
    iconClass: "ribbon-button-pivot-table-expand-field",
  },
  pivotTableCollapseField: {
    text: rc("pivotTableCollapseField"),
    title: rc("pivotTableCollapseField"),
    iconClass: "ribbon-button-pivot-table-collapse-field",
  },
};
