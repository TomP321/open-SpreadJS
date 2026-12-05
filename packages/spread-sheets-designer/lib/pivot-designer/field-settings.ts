import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotPanelTable } from './active-pivot.ts';
import { T } from '../dialogs/t.ts';
import { pivotInternals } from '../core-internals.ts';
import { pivotCommandView, reapply } from './pivot-mutation.ts';

/** Field Settings (non-value field) for one field of the panel menu. */
export function showPivotFieldSettings(d: Designer, fieldName: string): void {
  const pivot = pivotPanelTable(d);
  if (!pivot) return;
  const info = pivot.getField(fieldName);
  const dimension = info
    ? pivotCommandView(pivot).dimensionSubtotals(fieldName)
    : undefined;
  const visible = dimension?.show !== false;
  const position = dimension?.position;
  let subtotals = 'automatic';
  if (!visible) subtotals = 'none';
  else if (position === 1) subtotals = 'top';
  d.showDialog(
    'pivotFieldSettingsDialogTemplate',
    {
      dialogTitle: T('fieldSettings', 'Field Settings'),
      sourceName: info?.sourceName ?? fieldName,
      customName: fieldName,
      area: info?.pivotArea ?? 1,
      subtotals,
      customFunctions: [],
      showNoData: false,
      format: pivotInternals(pivot)._fieldFormatter?.(fieldName) ?? '',
    },
    (data) => applyFieldSettings(d, fieldName, data),
  );
}

/** Rename / re-subtotal a field per the Field Settings dialog payload. */
export function applyFieldSettings(
  d: Designer,
  fieldName: string,
  data: Record<string, unknown>,
): void {
  const pivot = pivotPanelTable(d);
  if (!pivot) return;
  d.getWorkbook().suspendPaint();
  try {
    const custom = String(data.customName ?? '').trim();
    let name = fieldName;
    if (custom && custom !== fieldName) {
      pivot.updateFieldName(fieldName, custom);
      name = custom;
    }
    const subtotals = String(data.subtotals ?? 'automatic');
    if (subtotals === 'none') pivot.subtotalVisible(name, false);
    else {
      pivot.subtotalVisible(name, true);
      if (subtotals === 'top') pivot.subtotalPosition(name, 1);
      else if (subtotals === 'bottom') pivot.subtotalPosition(name, 2);
    }
    if (data.showNoData !== undefined)
      pivot.showNoData(name, !!data.showNoData);
    const bridge = pivotInternals(pivot);
    if (
      typeof bridge._fieldFormatter === 'function' &&
      data.format !== undefined
    )
      bridge._fieldFormatter(name, String(data.format ?? '') || null);
    reapply(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}
