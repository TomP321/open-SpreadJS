import { selectMatchingCells } from './selectMatchingCells.ts';
import { selectVisibleCells } from './selectVisibleCells.ts';
import { selectLastCell } from './selectLastCell.ts';
import { selectFormulaRelations } from './selectFormulaRelations.ts';
import { selectColumnDifferences } from './selectColumnDifferences.ts';
import { selectRowDifferences } from './selectRowDifferences.ts';
import { selectCurrentArray } from './selectCurrentArray.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GoToSpecialData } from './go-to-special-data.ts';
import { type SheetSelectionResult, specialScope, boundingRange } from './special-selection-ranges.ts';
import { currentRegion } from '../data-engine.ts';
import { recordView } from '../core-internals.ts';

/**
 * The cells `Go To Special` selects for `data`, inside `scope`. `null` means
 * the trial's `No cells were found.` report.
 */
export function computeSpecialSelection(designer: Designer, data: GoToSpecialData): SheetSelectionResult | null {
  const sheet = designer.getWorkbook().getActiveSheet();
  const scope = specialScope(sheet);
  const activeRow = Math.max(0, sheet.getActiveRowIndex());
  const activeCol = Math.max(0, sheet.getActiveColumnIndex());
  const matches: { row: number; col: number }[] = [];
  const forEach = (visit: (row: number, col: number) => void): void => {
    for (let r = scope.row; r < scope.row + scope.rowCount; r++) {
      for (let c = scope.col; c < scope.col + scope.colCount; c++) visit(r, c);
    }
  };
  switch (data.option) {
    case 'notes':
    case 'constants':
    case 'formulas':
    case 'blanks':
      return selectMatchingCells(sheet, scope, data);
    case 'currentRegion': {
      // TASK 149 (ex/gotospecial r-Current-region-ok, official): the trial selects the whole region
      // and the active cell lands on its top-left corner.
      const region = currentRegion(sheet, { row: activeRow, col: activeCol, rowCount: 1, colCount: 1 });
      return { ranges: [region], active: { row: region.row, col: region.col } };
    }
    case 'currentArray':
      return selectCurrentArray(sheet, scope, activeRow, activeCol);
    case 'objects': {
      const shapes = sheet.shapes.all();
      if (!shapes.length) return null;
      for (const shape of shapes) shape.isSelected(true);
      return { ranges: [], active: { row: activeRow, col: activeCol } };
    }
    case 'rowDifferences':
      return selectRowDifferences(sheet, scope);
    case 'columnDifferences':
      return selectColumnDifferences(sheet, scope);
    case 'precedents':
    case 'dependents':
      return selectFormulaRelations(sheet, data, activeRow, activeCol);
    case 'lastCell':
      return selectLastCell(sheet);
    case 'visibleCells':
      return selectVisibleCells(sheet, scope);
    case 'conditionalFormats': {
      const conditionalFormats = recordView(sheet.conditionalFormats);
      const getRules = conditionalFormats.getRules as ((row: number, col: number) => unknown[]) | undefined;
      if (!getRules) return null;
      const rulesFor = (row: number, col: number): unknown[] => getRules.call(sheet.conditionalFormats, row, col) ?? [];
      const activeRules = rulesFor(activeRow, activeCol);
      forEach((row, col) => {
        const rules = rulesFor(row, col);
        if (!rules.length) return;
        if (data.level === 'same') {
          if (!activeRules.length) return;
          if (!rules.some((rule) => activeRules.includes(rule))) return;
        }
        matches.push({ row, col });
      });
      return boundingRange(matches, scope);
    }
    case 'dataValidation': {
      const activeValidator = sheet.getDataValidator(activeRow, activeCol);
      forEach((row, col) => {
        const validator = sheet.getDataValidator(row, col);
        if (!validator) return;
        if (data.level === 'same') {
          if (!activeValidator) return;
          if (validator.type() !== (activeValidator as { type(): unknown }).type()) return;
        }
        matches.push({ row, col });
      });
      return boundingRange(matches, scope);
    }
    default:
      return null;
  }
}
