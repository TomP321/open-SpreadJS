import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';

export function applyCalculationAndFilterState(
  commandName: string,
  state: CommandState,
  d: Designer,
  sheet: Worksheet,
): boolean {
  switch (commandName) {
    case 'calculationOptionAutomatic':
      state.checked = d.calculationMode === 'automatic';
      break;
    case 'calculationOptionPartial':
      state.checked = d.calculationMode === 'partial';
      break;
    case 'calculationOptionManual':
      state.checked = d.calculationMode === 'manual';
      break;
    case 'setFilterData':
      state.checked = !!sheet.rowFilter();
      break;
    case 'reapplyFilter':
    case 'reapplyFilterData':
      state.enabled = !!sheet.rowFilter();
      break;
    case 'selectionPaneButton':
      state.checked = d._selectionPaneOpen;
      state.enabled = !sheet.options.isProtected;
      break;
    default:
      return false;
  }
  return true;
}
