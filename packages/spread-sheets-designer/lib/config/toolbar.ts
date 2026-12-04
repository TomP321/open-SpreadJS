import type { IButtonGroup, IRibbonPanel } from "../types.ts";
import { commandId, directionGroup } from "./builders.ts";
import { mainTabs } from "./main-tabs.ts";

const toolbarHome: IButtonGroup[] = [
  {
    buttonGroupName: "Clipboard",
    commandGroup: {
      children: [
        directionGroup("horizontal", [
          commandId("undo"),
          commandId("redo"),
          commandId("separator"),
          commandId("pasteAll"),
          commandId("cut"),
          commandId("copy"),
          commandId("formatPainter"),
        ]),
      ],
    },
  },
  {
    overflow: true,
    overflowTitle: "More Font Options",
    commandGroup: {
      children: [
        directionGroup("horizontal", [
          commandId("fontFamily"),
          commandId("fontSize"),
          commandId("fontWeight"),
          commandId("fontItalic"),
          commandId("fontUnderline"),
          commandId("border"),
          commandId("backColor"),
          commandId("foreColor"),
        ]),
      ],
    },
  },
  {
    buttonGroupName: "Alignment",
    commandGroup: {
      children: [
        directionGroup("horizontal", [
          commandId("leftAlign"),
          commandId("centerAlign"),
          commandId("rightAlign"),
          commandId("topAlign"),
          commandId("middleAlign"),
          commandId("bottomAlign"),
          commandId("orientationList"),
          commandId("wrapText"),
          commandId("mergeCenter"),
        ]),
      ],
    },
  },
  {
    buttonGroupName: "Cells",
    commandGroup: {
      children: [
        directionGroup("horizontal", [
          commandId("ribbonNumberFormat"),
          commandId("formatPercentage"),
          commandId("formatComma"),
          commandId("increaseDecimal"),
          commandId("decreaseDecimal"),
          commandId("cellsInsert"),
          commandId("cellsDelete"),
          commandId("cellsFormat"),
        ]),
      ],
    },
  },
  {
    buttonGroupName: "Editing",
    commandGroup: {
      children: [
        directionGroup("horizontal", [
          commandId("editingAutoSum"),
          commandId("editingSortFilter"),
          commandId("editingFind"),
        ]),
      ],
    },
  },
];
export const toolbarTabs: IRibbonPanel[] = mainTabs.map((tab) =>
  tab.id === "home" ? { ...tab, buttonGroups: toolbarHome } : tab,
);
