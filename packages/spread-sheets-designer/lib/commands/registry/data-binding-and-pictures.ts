import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createDataBindingAndPicturesSpecs = (): Record<string, Spec> => ({
  // Data Binding (template design mode) and Picture placement: labels transcribed from the
  // trial UI (TASK 51) — keep the trial's exact spelling (BindingPath, AutoGenerateLabel).
  loadSchema: {
    text: rc("loadSchema"),
    title: rc("loadSchema"),
    iconClass: "ribbon-button-load-schema",
  },
  saveSchema: {
    text: rc("saveSchema"),
    title: rc("saveSchema"),
    iconClass: "ribbon-button-save-schema",
  },
  clearBindingPath: {
    text: rc("clearBindingPath"),
    title: rc("clearBindingPath"),
    iconClass: "ribbon-button-clear-bindingpath",
  },
  autoGenerateLabel: {
    text: rc("autoGenerateLabel"),
    title: rc("autoGenerateLabel"),
    iconClass: "ribbon-checkbox-unchecked",
    type: "checkbox",
  },
  bindDataManager: {
    text: rc("bindDataManager"),
    title: rc("bindDataManager"),
    iconClass: "ribbon-button-bind-datamanager",
  },
  placeInCells: {
    text: rc("placeInCells"),
    title: rc("placeInCells"),
    iconClass: "ribbon-button-place-in-cells",
  },
  placeOverCells: {
    text: rc("placeOverCells"),
    title: rc("placeOverCells"),
    iconClass: "ribbon-button-place-over-cells",
  },
});
