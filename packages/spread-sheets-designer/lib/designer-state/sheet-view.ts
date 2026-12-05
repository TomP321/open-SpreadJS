import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';

export function applySheetViewState(
  commandName: string,
  state: CommandState,
  d: Designer,
  sheet: Worksheet,
): boolean {
  switch (commandName) {
    case 'showHideRowHeader':
      state.checked = sheet.options.rowHeaderVisible !== false;
      break;
    case 'showHideColumnHeader':
      state.checked = sheet.options.colHeaderVisible !== false;
      break;
    case 'showHideVGridLine':
      state.checked = !!sheet.options.gridline.showVerticalGridline;
      break;
    case 'showHideHGridLine':
      state.checked = !!sheet.options.gridline.showHorizontalGridline;
      break;
    case 'showHideTabStrip':
      state.checked = d.getWorkbook().options.tabStripVisible !== false;
      break;
    case 'showHideNewTab':
      state.checked = d.getWorkbook().options.newTabVisible !== false;
      break;
    case 'showFormulas':
      state.checked = !!sheet.options.showFormulas;
      break;
    default:
      return false;
  }
  return true;
}
