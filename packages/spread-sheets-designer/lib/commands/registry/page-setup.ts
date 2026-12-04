import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createPageSetupSpecs = (): Record<string, Spec> => ({
  ThemeSetting: {
    text: rc("ThemeSetting"),
    title: rc("ThemeSetting"),
    type: "ThemeSetting",
    iconClass: "ribbon-thumbnail-themes",
    bigButton: true,
    dropdownMaxWidth: 210,
  },
  ThemeColors: {
    text: rc("ThemeColorsText"),
    title: rc("ThemeColors"),
    type: "ThemeColors",
  },
  ThemeFonts: {
    text: rc("ThemeFontsText"),
    title: rc("ThemeFonts"),
    type: "ThemeFonts",
  },
  margins: {
    text: rc("margins"),
    title: rc("margins"),
    iconClass: "ribbon-button-margins",
    bigButton: true,
    dropdownMaxWidth: 270,
  },
  orientation: {
    text: rc("orientationText"),
    title: rc("orientation"),
    type: "dropdown",
    iconClass: "ribbon-button-page-layout-orientation",
    bigButton: true,
    dropdownMaxWidth: 180,
  },
  paperSize: {
    text: rc("paperSize"),
    title: rc("paperSize"),
    type: "dropdown",
    iconClass: "ribbon-button-paper-size",
    bigButton: true,
    dropdownMaxWidth: 170,
  },
  printArea: {
    text: rc("printArea"),
    title: rc("printArea"),
    type: "dropdown",
    iconClass: "ribbon-button-print-area",
    bigButton: true,
    dropdownMaxWidth: 160,
  },
  breaks: {
    text: rc("breaks"),
    title: rc("breaks"),
    type: "dropdown",
    iconClass: "ribbon-button-breaks",
    bigButton: true,
    dropdownMaxWidth: 180,
  },
  printTitles: {
    text: rc("printTitles"),
    title: rc("printTitles"),
    iconClass: "ribbon-button-print-titles",
    bigButton: true,
    maxWidth: 68.015625,
  },
  worksheetBackground: {
    maxWidth: 70,
    text: rc("worksheetBackgroundText"),
    title: rc("worksheetBackground"),
    iconClass: "ribbon-button-page-setup-background",
    bigButton: true,
  },
  // TASK 110: the trial's swap-in button (visible only while a worksheet background is set).
  deleteWorksheetBackground: {
    maxWidth: 70,
    text: rc("deleteWorksheetBackgroundText"),
    title: rc("deleteWorksheetBackground"),
    iconClass: "ribbon-button-page-setup-background",
    bigButton: true,
  },
  worksheetBackgroundRepeat: {
    text: rc("worksheetBackgroundRepeat"),
    title: rc("worksheetBackgroundRepeat"),
    type: "checkbox",
  },
  worksheetBackgroundOverContent: {
    text: rc("worksheetBackgroundOverContent"),
    title: rc("worksheetBackgroundOverContent"),
    type: "checkbox",
  },
});
