import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeCellAndPageDialog(
  d: Designer,
  name: string,
  value: unknown,
): boolean {
  switch (name) {
    case 'formatCells':
      d.showFormatCells();
      return true;
    /* TASK 68: the trial routes these commandMap names through executeCommand, too. */
    case 'insertCells':
      d.showInsertCellsDialog();
      return true;
    case 'deleteCells':
      d.showDeleteCellsDialog();
      return true;
    case 'defaultRowHeight':
      d.showDefaultDimensionDialog('row');
      return true;
    case 'defaultColumnWidth':
      d.showDefaultDimensionDialog('column');
      return true;
    case 'indicatorPage':
      // The legacy command forwards every string, including unknown tab ids, unchanged.
      d.showPageSetup(
        typeof value === 'string'
          ? (value as 'page' | 'margins' | 'header' | 'print')
          : 'page',
      );
      return true;
    /* TASK 152 (`.probe/t152/cmdshape.json`: the trial executes these; each opens its dialog
     * on the tab its group owns — the Page Layout "Sheet Options" indicator lands on the
     * dialog's last tab, the Home group indicators land on their Format Cells tab). */
    case 'indicatorSheet':
      d.showPageSetup('print');
      return true;
    case 'indicatorAlignment':
      d.showFormatCells('alignment');
      return true;
    case 'indicatorFonts':
      d.showFormatCells('font');
      return true;
    case 'indicatorNumbers':
      d.showFormatCells('number');
      return true;
    default:
      return false;
  }
}
