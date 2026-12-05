import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { PivotStyleDraft } from './drafts.ts';
import { nextPivotThemeName, pivotThemeManager } from './pivot-style-model.ts';
import { messageText } from '../resolve.ts';
import { PIVOT_STYLE_TEMPLATE } from './templates.ts';
import type { TableElementStyle } from '../dialogs/TableStyleDialogs.tsx';
import { buildPivotTheme } from '../dialogs/TableStyleDialogs.tsx';

/** Opens (or re-opens) the New/Modify Pivot Table Style dialog with the current draft. */
export function showNewPivotTableStyleDialog(
  designer: Designer,
  draft?: PivotStyleDraft,
): void {
  const current = draft ??
    designer._pivotStyleDraft ?? {
      name: nextPivotThemeName(designer),
      element: 0,
      styles: {},
      sizes: {},
    };
  designer._pivotStyleDraft = current;
  const data: DialogData = {
    name: current.name,
    element: current.element,
    styles: { ...current.styles },
    sizes: { ...current.sizes },
  };
  // Trial (measured): the dialog is titled "Modify Pivot Table Style" when editing an
  // existing style and "New Pivot Table Style" for a fresh one.
  if (current.original)
    data.dialogTitle = messageText(
      designer,
      'modifyPivotTableStyle',
      'Modify Pivot Table Style',
      [],
    );
  designer.showDialog(
    PIVOT_STYLE_TEMPLATE,
    data,
    (submitted) => {
      const pending = designer._pivotStyleDraft;
      designer._pivotStyleDraft = undefined;
      applyNewPivotStyle(designer, submitted, pending?.original);
    },
    () => {
      designer._pivotStyleDraft = undefined;
    },
  );
}

/** OK: register (or re-register through `update`) the theme via the public API. */
export function applyNewPivotStyle(
  designer: Designer,
  data: DialogData,
  original?: string,
): void {
  const name = String(data.name ?? '').trim();
  if (!name) return;
  // The dialog's draft stores element styles and strip sizes in these two maps.
  const styles = (data.styles ?? {}) as Record<string, TableElementStyle>;
  const sizes = (data.sizes ?? {}) as Record<string, number>;
  const theme = buildPivotTheme(designer.gc, name, styles, sizes);
  const manager = pivotThemeManager(designer);
  if (original && manager.get?.(original)) manager.update?.(original, theme);
  else manager.add?.(theme);
  designer.invalidate();
}
