import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';

export function applyGalleryState(
  commandName: string,
  state: CommandState,
  d: Designer,
): boolean {
  switch (commandName) {
    // Formula-category dropdown parents and the gallery containers read checked=true
    // in the official registry (formulaFinancial/formulaDateTime have no getState).
    case 'logicalFormula':
    case 'formulaText':
    case 'formulaLookupReference':
    case 'formulaMathTrig':
    case 'moreFunctions':
    case 'formatTableListContent':
    case 'namedCellTemplatesListContent':
    case 'focusCellColorPicker':
      state.checked = true;
      break;
    /* TASK 135 battery v8 (cellStylesListContent.preState.checked / postState.checked): the
     * both-sides battery re-measured this gallery container as checked=TRUE on the official
     * (the earlier v7 "false" probe did not reproduce), matching formatTableListContent. */
    case 'cellStylesListContent':
      state.checked = true;
      break;
    case 'templateDesignMode':
      state.checked = !!d._templateDesignChecked;
      break;
    case 'showScenarioPanel':
      state.checked = !!d._scenarioPanelOpen;
      break;
    case 'autoGenerateLabel':
      state.checked = !!d._autoGenerateLabel;
      break;
    default:
      return false;
  }
  return true;
}
