import { ribbonFunctions } from '../../function-library.ts';
import { applyBorder } from '../style-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyMenuParentCommands: ExtraAction = (d, name, args, sheet) => {
  switch (name) {
    case 'zoom': {
      const value = Number(args.value);
      if (Number.isFinite(value) && value >= 0.1 && value <= 4)
        sheet.zoom(value);
      return;
    }
    /* Trial (TASK 75 probe): dropdown/gallery parents only open their menu — they carry no
     * `execute` there; `border` is the exception and applies the default (thin bottom)
     * border. Registering them as explicit no-ops keeps `executeCommand` quiet. */
    case 'border':
      applyBorder(d, 'bottomBorder');
      return;
    case 'dataBar':
    case 'colorScalesList':
    case 'colorScalesList2':
    case 'iconSetList':
    case 'clearRules':
    case 'highlightCellsRules':
    case 'topBottomRules':
    case 'namedCellTemplates':
    case 'cellEditors':
    case 'cellType':
    case 'cellDropdowns':
    case 'undoList':
    case 'redoList':
      /* TASK 135 battery (undoList/redoList.postOverlays): a bare execute opens NOTHING.
       * These dropdown/gallery parents must truly no-op — before this they fell through
       * into the formula-category cases below and wrongly opened the Function Arguments
       * dialog. */
      return;
    /* TASK 135 battery (formulaFinancial/logicalFormula/formulaText/formulaDateTime/
     * formulaLookupReference/formulaMathTrig/moreFunctions .postOverlays): a bare execute
     * opens the Function Arguments dialog (seeded with the category's first function);
     * the ribbon CLICK still opens the dropdown menu (DropdownControl, no execute). */
    case 'formulaFinancial':
      d.openFunctionArguments(ribbonFunctions('Financial')[0] ?? 'ABS');
      return;
    case 'logicalFormula':
      d.openFunctionArguments(ribbonFunctions('Logical')[0] ?? 'IF');
      return;
    case 'formulaText':
      d.openFunctionArguments(ribbonFunctions('Text')[0] ?? 'CHAR');
      return;
    case 'formulaDateTime':
      d.openFunctionArguments(ribbonFunctions('Date and Time')[0] ?? 'DATE');
      return;
    case 'formulaLookupReference':
      d.openFunctionArguments(
        ribbonFunctions('Lookup and Reference')[0] ?? 'ADDRESS',
      );
      return;
    case 'formulaMathTrig':
      d.openFunctionArguments(
        ribbonFunctions('Math and Trigonometry')[0] ?? 'ABS',
      );
      return;
    case 'moreFunctions':
      d.openFunctionArguments('ABS');
      return;
    case 'formulaStatistical':
    case 'formulaEngineering':
    case 'formulaInformation':
    case 'formulaDatabase':
    case 'formulaWeb':
    case 'gradientFill':
    case 'solidFill':
    case 'directional':
    case 'shapes':
    case 'indicators':
    case 'ratings':
    case 'whatIfAnalysis':
    case 'group':
    case 'ungroup':
    case 'dataValidation':
    case 'viewportFreezePanes':
    case 'calculationOptionsPanel':
    case 'sparklineGallery':
    case 'editingSortFilter':
    case 'orientationList':
    case 'insertPicture':
    case 'insertShape':
    case 'insertFormControlShape':
    case 'areaChartGroup':
    case 'barChartGroup':
    case 'bubbleChartGroup':
    case 'columnChartGroup':
    case 'comboChartGroup':
    case 'doughnutChartGroup':
    case 'funnelChartGroup':
    case 'lineChartGroup':
    case 'pieChartGroup':
    case 'radarChartGroup':
    case 'scatterChartGroup':
    case 'stockChartGroup':
    case 'sunburstChartGroup':
    case 'treemapChartGroup':
    case 'waterfallChartGroup':
    case 'barSparklineGroup':
    case 'calendarSparklineGroup':
    case 'lineSparklineGroup':
    case 'otherSparklineGroup':
    case 'pieSparklineGroup':
    case 'scatterSparklineGroup':
    case 'pivotTableOptionsList':
      return;
    default:
      return unhandledAction;
  }
};
