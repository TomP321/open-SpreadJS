import type { ISidePanel } from "../types.ts";

export const sidePanels = [
  {
    position: "top",
    allowResize: true,
    minHeight: "34px",
    maxHeight: "200px",
    height: "34px",
    command: "formulaBarPanel",
    uiTemplate: "formulaBarTemplate",
  },
  {
    position: "bottom",
    command: "statusBarPanel",
    uiTemplate: "statusBarPanelTemplate",
  },
  {
    position: "full",
    command: "fileMenuPanel",
    uiTemplate: "fileMenuPanelTemplate",
  },
] satisfies ISidePanel[];
