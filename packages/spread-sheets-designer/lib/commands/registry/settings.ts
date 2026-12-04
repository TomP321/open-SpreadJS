import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createSettingsSpecs = (): Record<string, Spec> => ({
  spreadSettingGeneral: {
    text: rc("spreadSettingGeneralText"),
    title: rc("spreadSettingGeneral"),
    iconClass: "ribbon-button-spreadgeneral",
    bigButton: true,
    maxWidth: 54.703125,
  },
  spreadSettingScrollBar: {
    maxWidth: 92.69,
    text: rc("spreadSettingScrollBar"),
    title: rc("spreadSettingScrollBar"),
    iconClass: "ribbon-button-scrollbars",
  },
  spreadSettingCalculation: {
    maxWidth: 97.38,
    text: rc("spreadSettingCalculation"),
    title: rc("spreadSettingCalculation"),
    iconClass: "ribbon-button-calculation",
  },
  spreadSettingTabStrip: {
    maxWidth: 85.36,
    text: rc("spreadSettingTabStrip"),
    title: rc("spreadSettingTabStrip"),
    iconClass: "ribbon-button-tabstrip",
  },
  sheetSettingGeneral: {
    text: rc("sheetSettingGeneralText"),
    title: rc("sheetSettingGeneral"),
    iconClass: "ribbon-button-sheetgeneral",
    bigButton: true,
    maxWidth: 54.703125,
  },
  sheetSettingGridLine: {
    maxWidth: 89.36,
    text: rc("sheetSettingGridLine"),
    title: rc("sheetSettingGridLine"),
    iconClass: "ribbon-button-gridlines",
  },
  sheetSettingHeaders: {
    maxWidth: 83.36,
    text: rc("sheetSettingHeaders"),
    title: rc("sheetSettingHeaders"),
    iconClass: "ribbon-button-headers",
  },
});
