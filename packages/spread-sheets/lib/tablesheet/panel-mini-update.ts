import { CheckBox } from '../features/cell-types.ts';
import { Style } from '../primitives.ts';
import { MINI_ROW_HEIGHT } from './panel-constants.ts';
import { type PanelState } from './panel-state.ts';

export function updateMini(this: PanelState): void {
  const sheet = this.sheet;
  const mini = this.mini?.getActiveSheet();
  if (!sheet || !mini) return;
  const columns = this.columns();
  const rows = columns.length + 1;
  if (mini.getRowCount() !== rows) mini.setRowCount(rows);
  const checkbox = new CheckBox();
  checkbox.mode('modern'); // the reference renders the mini-sheet checkboxes in modern mode
  const checkStyle = new Style();
  checkStyle.hAlign = 2;
  checkStyle.vAlign = 2;
  const labelStyle = new Style();
  labelStyle.vAlign = 2;
  labelStyle.textIndent = 3;
  mini.setRowHeight(0, MINI_ROW_HEIGHT);
  mini.setStyle(0, 0, checkStyle);
  mini.setStyle(0, 1, labelStyle);
  mini.setCellType(0, 0, checkbox);
  // Reference select-all checkbox: checked whenever ANY field is visible (probe
  // .probe/api-sweep-item1b.json: hiding one field keeps the header checkbox true;
  // a header click while mixed sets every field hidden).
  mini.setValue(
    0,
    0,
    columns.length > 0 && columns.some((column) => column.visible !== false),
  );
  mini.setFormula(0, 1, null);
  mini.setValue(0, 1, sheet.getDataView()?.name ?? this.name);
  const showSource = this.options.showSource ?? 0;
  columns.forEach((column, index) => {
    const row = index + 1;
    mini.setRowHeight(row, MINI_ROW_HEIGHT);
    mini.setStyle(row, 0, checkStyle);
    mini.setStyle(row, 1, labelStyle);
    mini.setCellType(row, 0, checkbox);
    mini.setValue(row, 0, sheet.getColumnVisible(this.viewportColumn(index)));
    const field = this.fieldName(column);
    const caption = String(column.caption ?? field);
    if (field.startsWith('=')) {
      const formula = field.slice(1);
      try {
        mini.setFormula(row, 1, formula);
      } catch {
        mini.setValue(row, 1, field);
      }
    } else {
      mini.setFormula(row, 1, null);
      const text =
        showSource === 3 || showSource === 1
          ? `${caption} (${field})`
          : caption;
      if (showSource) mini.setValue(row, 1, text);
      else mini.setValue(row, 1, { richText: [{ text }], text });
    }
  });
}

export function addCalculateRow(this: PanelState): void {
  const mini = this.mini?.getActiveSheet();
  if (!mini) return;
  const row = mini.getRowCount();
  mini.setRowCount(row + 1);
  mini.setRowHeight(row, MINI_ROW_HEIGHT);
  mini.setSelection(row, 1, 1, 1);
}
