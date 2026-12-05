import { internals } from '../../core-internals.ts';
import { activeRanges } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyCalculationBindingCommands: ExtraAction = (
  d,
  name,
  _args,
  sheet,
) => {
  switch (name) {
    case 'calculationOptionAutomatic':
      d.setCalculationMode('automatic');
      return;
    case 'calculationOptionPartial':
      d.setCalculationMode('partial');
      return;
    case 'calculationOptionManual':
      d.setCalculationMode('manual');
      return;
    case 'calculateNow':
      d.calculate(true);
      return;
    case 'calculateSheet':
      d.calculate(false);
      return;
    case 'insertCheckbox': {
      /* Trial (TASK 75 probe): the CheckBox ribbon button does not write a boolean value —
       * it stamps the modern checkbox cell type (plus centring) onto the selection. */
      const cellType = {
        typeName: '5',
        boxSize: 'auto',
        mode: 'modern',
        hitTestMode: 'checkbox',
        textEditable: false,
      };
      for (const range of activeRanges(sheet)) {
        const rows =
          range.rowCount < 0
            ? [range.row]
            : Array.from(
                { length: range.rowCount },
                (_, i) => Math.max(0, range.row) + i,
              );
        const cols =
          range.colCount < 0
            ? [range.col]
            : Array.from(
                { length: range.colCount },
                (_, i) => Math.max(0, range.col) + i,
              );
        for (const row of rows)
          for (const col of cols) {
            internals(sheet)._setStyleProperty(row, col, 'cellType', cellType);
            internals(sheet)._setStyleProperty(row, col, 'hAlign', 1);
            internals(sheet)._setStyleProperty(row, col, 'vAlign', 0);
          }
      }
      return;
    }
    case 'templateDesignMode':
      /* TASK 135 battery: a bare execute flips the command's `checked` (the trial enters
       * its template-design model); the ribbon's Data-Binding group itself stays off —
       * full design-mode UI is not ported (documented). */
      d._templateDesignChecked = !d._templateDesignChecked;
      return;
    case 'editLinks':
      d.notImplementedPlugin('Edit Links');
      return;
    case 'bindDataManager':
      d.notImplementedPlugin('Bind Data Manager Table');
      return;
    case 'loadSchema':
    case 'clearBindingPath':
      /* TASK 135 battery (loadSchema/clearBindingPath.postOverlays): on a plain workbook
       * with no schema/binding loaded the official opens NOTHING (dialogCount stays 0).
       * These data-binding commands are a context no-op there, not plugin features — a
       * modal would be a deviation, so a bare execute does nothing. */
      return;
    case 'saveSchema':
      /* TASK 135 battery: the trial opens its backstage "Save File" dialog (.json filter). */
      d.openSaveFileDialog('json');
      return;
    case 'autoGenerateLabel':
      /* TASK 135 battery: the execute flips the checkbox (label generation flag). */
      d._autoGenerateLabel = !d._autoGenerateLabel;
      return;
    case 'showScenarioPanel':
      /* TASK 135 battery: the trial opens the Scenario Manager dock pane and the button
       * reads checked; our dock pane for scenarios is not implemented (documented). */
      d._scenarioPanelOpen = !d._scenarioPanelOpen;
      return;
    case 'dataTable':
      d.notImplementedPlugin('Data Table');
      return;
    default:
      return unhandledAction;
  }
};
