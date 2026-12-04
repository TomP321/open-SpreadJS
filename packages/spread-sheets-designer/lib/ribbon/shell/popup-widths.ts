import type { RibbonMenuState } from "../../designer-api.ts";
import type { ICommand } from "../../types.ts";

export function popupFlipWidth(menu: RibbonMenuState, command: ICommand | undefined, galleryWidth: number) {
  // Flip only when the menu's *known* width would overflow the ribbon (the trial opens at the
  // button left unless that overflows). Unknown-width menus must not flip on an estimate
  // (TASK 51: cellsFormat is really 171.7px wide and opens at its button); they are corrected
  // after render instead, which is exactly the trial behaviour.
  const flipWidth =
    galleryWidth ||
    (menu.command === "cellStyles"
      ? 644
      : menu.command === "formatTable2"
        ? 520
        : menu.command === "pasteAll"
          ? 175
          : menu.command === "margins"
            ? 270
            : menu.command === "paperSize"
              ? 170
              : menu.command === "conditionFormat" ||
                  menu.command === "ribbonNumberFormat"
                ? 185.72
                : menu.command === "fontFamily"
                  ? 131.578
                  : (command?.dropdownMaxWidth ?? 0));
  return flipWidth;
}

export function popupExplicitWidth(menu: RibbonMenuState, command: ICommand | undefined, galleryWidth: number, isCombo: boolean) {
  // Combo popups match the trial: as wide as the combo box itself (TASK 51: fitPageWidth 83.36px).
  // The trial also allows a few narrow non-combo popups below the 120px CSS floor.
  const narrowWidths: Record<string, number> = {
    calculationOptionsPanel: 108.36,
  };
  const explicitWidth =
    galleryWidth ||
    (menu.command === "fontFamily"
      ? 131.578
      : menu.command === "sparklineWeight"
        ? 147
        : menu.command === "ribbonNumberFormat" ||
            menu.command === "conditionFormat"
          ? 185.72
          : menu.command === "pasteAll"
            ? 175
            : menu.command === "margins"
              ? 270
              : menu.command === "paperSize"
                ? 170
                : isCombo && command?.comboWidth
                  ? command.comboWidth + 3.36
                  : narrowWidths[menu.command]);
  return explicitWidth;
}
