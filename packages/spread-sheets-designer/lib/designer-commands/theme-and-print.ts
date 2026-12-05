import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';
import { internals } from '../core-internals.ts';
import { activeSheet } from '../commands/actions.ts';

export function executeThemeAndPrint(d: Designer, name: string): boolean {
  switch (name) {
    /* TASK 135 battery: a bare execute of the three theme commands answers the message
     * box (title "SpreadJS Designer", text transcribed from the running official) — the
     * ribbon CLICK opens the theme gallery, which the controls now do directly. */
    case 'ThemeSetting':
    case 'ThemeColors':
    case 'ThemeFonts':
      d.showMessageBox(
        messageText(
          d,
          'themeProtectedNote',
          'You cannot use this command on a protected sheet. To use this command, please remove all sheet protections.',
        ),
        'SpreadJS Designer',
        1,
      );
      return true;
    case 'print':
    case 'filePrint':
      d.print();
      return true;
    case 'worksheetBackground':
      d.pickWorksheetBackground();
      return true;
    case 'deleteWorksheetBackground':
      internals(activeSheet(d)).backgroundImage(null);
      d.invalidate();
      return true;
    case 'printTitles':
      d.showPageSetup('print');
      return true;
    // Like the trial, the Page Setup big buttons open their dropdown menu;
    // only the menu items and the group launcher act on the model/dialog.
    case 'margins':
    case 'printArea':
    case 'breaks':
    case 'paperSize':
    case 'orientation':
      d.openThemeMenu(name);
      return true;
    case 'customMargins':
      d.showPageSetup('margins');
      return true;
    default:
      return false;
  }
}
