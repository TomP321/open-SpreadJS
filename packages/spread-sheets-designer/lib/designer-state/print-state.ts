import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import { currentMarginPreset, currentPaperName } from './paper-and-margins.ts';
import { PAPER_ITEMS } from '../page-setup.ts';
import { localizedText } from '../resolve.ts';

export function applyPrintState(
  commandName: string,
  state: CommandState,
  d: Designer,
  sheet: Worksheet,
): boolean {
  switch (commandName) {
    case 'pageLayoutViewGridlines':
      state.checked = !!sheet.options.gridline.showVerticalGridline;
      break;
    case 'pageLayoutPrintGridlines':
      state.checked = !!sheet.printInfo().showGridLine();
      break;
    case 'pageLayoutViewHeadings':
      state.checked =
        sheet.options.rowHeaderVisible !== false &&
        sheet.options.colHeaderVisible !== false;
      break;
    // Official: with inherit (0) the headings print, so the checkbox starts checked; only an explicit hide (1) unchecks it.
    case 'pageLayoutPrintHeadings':
      state.checked =
        Number(sheet.printInfo().showRowHeader()) !== 1 &&
        Number(sheet.printInfo().showColumnHeader()) !== 1;
      break;
    case 'printLineVisible':
      state.checked = sheet.isPrintLineVisible();
      break;
    case 'orientationPortrait':
      state.checked = Number(sheet.printInfo().orientation()) !== 2;
      break;
    case 'orientationLandscape':
      state.checked = Number(sheet.printInfo().orientation()) === 2;
      break;
    case 'marginSelector':
    case 'marginNormal':
    case 'marginWide':
    case 'marginNarrow':
      state.checked =
        currentMarginPreset(sheet) === commandName.slice('margin'.length);
      break;
    case 'paperKindSelector':
      state.text = localizedText(
        d.resources,
        currentPaperName(sheet),
        'ribbon.papers',
      );
      break;
    case 'paperLetter':
    case 'paperLegal':
    case 'paperA4':
    case 'paperA3': {
      const kind = PAPER_ITEMS.find(
        (item) => item.text === commandName.slice('paper'.length),
      )?.kind;
      state.checked =
        kind !== undefined &&
        Number(sheet.printInfo().paperSize().kind()) === kind;
      break;
    }
    default:
      return false;
  }
  return true;
}
