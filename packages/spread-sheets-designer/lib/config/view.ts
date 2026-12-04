import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown, g } from "./builders.ts";

export const viewGroups: IButtonGroup[] = [
  g(
    "Show/Hide",
    "ribbon-thumbnail-showhide",
    {
      children: [
        dir("horizontal", [
          dir("vertical", [c("showHideRowHeader"), c("showHideColumnHeader")]),
          dir("vertical", [c("showHideVGridLine"), c("showHideHGridLine")]),
          dir("vertical", [c("showHideTabStrip"), c("showHideNewTab")]),
          dir("vertical", [
            dropdown("focusCell", [
              c("focusCellMenuItem"),
              dropdown("focusCellColor", [c("focusCellColorPicker")]),
              c("focusCellShowAutoHighlight"),
            ]),
          ]),
        ]),
      ],
    },
    { class: "rb-showhide" },
  ),
  g("Zoom", "ribbon-thumbnail-zoom", {
    commands: [c("zoom"), c("zoomDefault"), c("zoomSelection")],
  }),
  g("Viewport", "ribbon-thumbnail-viewport", {
    children: [
      dir("horizontal", [
        dropdown("viewportFreezePanes", [
          c("freezePanes"),
          c("freezeTopRow"),
          c("freezeFirstColumn"),
          c("freezeBottomRow"),
          c("freezeLastColumn"),
        ]),
        c("unfreezePanes"),
      ]),
    ],
  }),
  g(
    "Pane",
    "ribbon-thumbnail-chart-alt-text",
    { commands: [c("selectionPaneButton")] },
    { visibleWhen: "!ReportSheetActive" },
  ),
  g("Command Palette", "", {
    children: [dir("horizontal", [c("commandPaletteButton")])],
  }),
];
