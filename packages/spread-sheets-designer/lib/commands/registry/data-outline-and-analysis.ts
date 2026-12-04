import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createDataOutlineAndAnalysisSpecs = (): Record<string, Spec> => ({
  group: {
    text: rc("group"),
    title: rc("group"),
    iconClass: "ribbon-button-innerGroup",
    dropdownMaxWidth: 190,
  },
  innerGroup: {
    text: rc("innerGroupText"),
    title: rc("innerGroup"),
    iconClass: "ribbon-button-innerGroup",
  },
  autoOutline: { text: rc("autoOutline"), title: rc("autoOutline") },
  ungroup: {
    text: rc("ungroup"),
    title: rc("ungroup"),
    iconClass: "ribbon-button-innerUngroup",
    dropdownMaxWidth: 190,
  },
  innerUngroup: {
    text: rc("innerUngroupText"),
    title: rc("innerUngroup"),
    iconClass: "ribbon-button-innerUngroup",
  },
  clearOutline: { text: rc("clearOutline"), title: rc("clearOutline") },
  subtotal: {
    maxWidth: 79.05,
    text: rc("subtotal"),
    title: rc("subtotal"),
    iconClass: "ribbon-button-subtotal",
  },
  showDetail: {
    title: rc("showDetail"),
    iconClass: "ribbon-button-showdetail",
  },
  hideDetail: {
    title: rc("hideDetail"),
    iconClass: "ribbon-button-hidedetail",
  },
  whatIfAnalysis: {
    text: rc("whatIfAnalysisText"),
    title: rc("whatIfAnalysis"),
    iconClass: "ribbon-button-whatIfAnalysis",
    bigButton: true,
    dropdownMaxWidth: 200,
  },
  showScenarioPanel: {
    text: rc("showScenarioPanelText"),
    title: rc("showScenarioPanel"),
  },
  goalSeek: { text: rc("goalSeekText"), title: rc("goalSeek") },
  dataTable: { text: rc("dataTableText"), title: rc("dataTable") },
});
