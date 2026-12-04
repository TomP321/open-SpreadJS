import type { IButtonGroup, IRibbonPanel } from "../types.ts";
import { c, dir } from "./builders.ts";
import { mainTabs } from "./main-tabs.ts";

const toolbarHome: IButtonGroup[] = [
  {
    buttonGroupName: "Clipboard",
    commandGroup: {
      children: [
        dir("horizontal", [
          c("undo"),
          c("redo"),
          c("separator"),
          c("pasteAll"),
          c("cut"),
          c("copy"),
          c("formatPainter"),
        ]),
      ],
    },
  },
  {
    overflow: true,
    overflowTitle: "More Font Options",
    commandGroup: {
      children: [
        dir("horizontal", [
          c("fontFamily"),
          c("fontSize"),
          c("fontWeight"),
          c("fontItalic"),
          c("fontUnderline"),
          c("border"),
          c("backColor"),
          c("foreColor"),
        ]),
      ],
    },
  },
  {
    buttonGroupName: "Alignment",
    commandGroup: {
      children: [
        dir("horizontal", [
          c("leftAlign"),
          c("centerAlign"),
          c("rightAlign"),
          c("topAlign"),
          c("middleAlign"),
          c("bottomAlign"),
          c("orientationList"),
          c("wrapText"),
          c("mergeCenter"),
        ]),
      ],
    },
  },
  {
    buttonGroupName: "Cells",
    commandGroup: {
      children: [
        dir("horizontal", [
          c("ribbonNumberFormat"),
          c("formatPercentage"),
          c("formatComma"),
          c("increaseDecimal"),
          c("decreaseDecimal"),
          c("cellsInsert"),
          c("cellsDelete"),
          c("cellsFormat"),
        ]),
      ],
    },
  },
  {
    buttonGroupName: "Editing",
    commandGroup: {
      children: [
        dir("horizontal", [
          c("editingAutoSum"),
          c("editingSortFilter"),
          c("editingFind"),
        ]),
      ],
    },
  },
];
export const toolbarTabs: IRibbonPanel[] = mainTabs.map((tab) =>
  tab.id === "home" ? { ...tab, buttonGroups: toolbarHome } : tab,
);
