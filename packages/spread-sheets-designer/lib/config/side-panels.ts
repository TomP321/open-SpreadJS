export const sidePanels = [
  {
    position: "top" as const,
    allowResize: true,
    minHeight: "34px",
    maxHeight: "200px",
    height: "34px",
    command: "formulaBarPanel",
    uiTemplate: "formulaBarTemplate",
  },
  {
    position: "bottom" as const,
    command: "statusBarPanel",
    uiTemplate: "statusBarPanelTemplate",
  },
  {
    position: "full" as const,
    command: "fileMenuPanel",
    uiTemplate: "fileMenuPanelTemplate",
  },
];
