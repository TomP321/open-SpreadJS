import type { IButtonGroup } from "../types.ts";
import { c, dir, g } from "./builders.ts";

export const settingsGroups: IButtonGroup[] = [
  g(
    "Spread Settings",
    "ribbon-thumbnail-spreadsettings",
    {
      children: [
        dir("horizontal", [
          c("spreadSettingGeneral"),
          dir("vertical", [
            c("spreadSettingScrollBar"),
            c("spreadSettingCalculation"),
            c("spreadSettingTabStrip"),
          ]),
        ]),
      ],
    },
    { class: "rb-spread-settings" },
  ),
  g(
    "Sheet Settings",
    "ribbon-thumbnail-sheetsettings",
    {
      children: [
        dir("horizontal", [
          c("sheetSettingGeneral"),
          dir("vertical", [
            c("sheetSettingGridLine"),
            c("sheetSettingHeaders"),
          ]),
        ]),
      ],
    },
    { class: "rb-sheet-settings" },
  ),
];
