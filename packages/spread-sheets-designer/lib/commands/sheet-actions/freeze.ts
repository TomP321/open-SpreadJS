import type { DesignerApi as Designer } from '../../designer-api.ts';
import { activeSheet, topCell } from '../base.ts';

export function freezePanes(d: Designer, mode: string): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  switch (mode) {
    case 'viewportFreezePanes':
    case 'freezePanes':
      sheet.frozenRowCount(row);
      sheet.frozenColumnCount(col);
      break;
    case 'freezeTopRow':
      sheet.frozenRowCount(1);
      sheet.frozenColumnCount(0);
      break;
    case 'freezeFirstColumn':
      sheet.frozenRowCount(0);
      sheet.frozenColumnCount(1);
      break;
    case 'freezeBottomRow':
      sheet.frozenTrailingRowCount(1, true);
      break;
    case 'freezeLastColumn':
      sheet.frozenTrailingColumnCount(1, true);
      break;
  }
}
