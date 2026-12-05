import type { RibbonMenuState } from '../../designer-api.ts';
import type { ICommand } from '../../types.ts';

export function popupFlipWidth(
  menu: RibbonMenuState,
  command: ICommand | undefined,
  galleryWidth: number,
) {
  // Flip only when the menu's *known* width would overflow the ribbon (the trial opens at the
  // button left unless that overflows). Unknown-width menus must not flip on an estimate
  // (TASK 51: cellsFormat is really 171.7px wide and opens at its button); they are corrected
  // after render instead, which is exactly the trial behaviour.
  if (galleryWidth) return galleryWidth;
  switch (menu.command) {
    case 'cellStyles':
      return 644;
    case 'formatTable2':
      return 520;
    case 'pasteAll':
      return 175;
    case 'margins':
      return 270;
    case 'paperSize':
      return 170;
    case 'conditionFormat':
    case 'ribbonNumberFormat':
      return 185.72;
    case 'fontFamily':
      return 131.578;
    default:
      return command?.dropdownMaxWidth ?? 0;
  }
}

export function popupExplicitWidth(
  menu: RibbonMenuState,
  command: ICommand | undefined,
  galleryWidth: number,
  isCombo: boolean,
) {
  // Combo popups match the trial: as wide as the combo box itself (TASK 51: fitPageWidth 83.36px).
  // The trial also allows a few narrow non-combo popups below the 120px CSS floor.
  const narrowWidths: Record<string, number> = {
    calculationOptionsPanel: 108.36,
  };
  if (galleryWidth) return galleryWidth;
  switch (menu.command) {
    case 'fontFamily':
      return 131.578;
    case 'fontSize':
      return 43.36;
    case 'sparklineWeight':
      return 147;
    case 'ribbonNumberFormat':
    case 'conditionFormat':
      return 185.72;
    case 'pasteAll':
      return 175;
    case 'margins':
      return 270;
    case 'paperSize':
      return 170;
    default:
      if (isCombo && command?.comboWidth) return command.comboWidth + 3.36;
      return narrowWidths[menu.command];
  }
}
