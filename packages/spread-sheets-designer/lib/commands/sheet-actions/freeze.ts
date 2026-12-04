import type { DesignerApi as Designer } from '../../designer-api.ts';
import { activeSheet, topCell } from '../base.ts';

export function freezePanes(d: Designer, mode: string): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  if (mode === 'viewportFreezePanes' || mode === 'freezePanes') {
    sheet.frozenRowCount(row); sheet.frozenColumnCount(col);
  } else if (mode === 'freezeTopRow') { sheet.frozenRowCount(1); sheet.frozenColumnCount(0); }
  else if (mode === 'freezeFirstColumn') { sheet.frozenRowCount(0); sheet.frozenColumnCount(1); }
  else if (mode === 'freezeBottomRow') sheet.frozenTrailingRowCount(1, true);
  else if (mode === 'freezeLastColumn') sheet.frozenTrailingColumnCount(1, true);
}
