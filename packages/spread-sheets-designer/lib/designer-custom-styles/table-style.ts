import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import type { TableStyleDraft } from './drafts.ts';
import { TABLE_STYLE_TEMPLATE } from './templates.ts';
import type { TableElementStyle } from '../dialogs/TableStyleDialogs.tsx';
import { buildTableTheme } from '../dialogs/TableStyleDialogs.tsx';

const nextThemeName = (designer: Designer): string => {
  // The workbook exposes this custom theme registry only at runtime.
  const manager = recordView(designer.getWorkbook()).customTableThemes as {
    get?: (name: string) => unknown;
  };
  let index = 1;
  while (manager.get?.(`New Table Style ${index}`)) index++;
  return `New Table Style ${index}`;
};

/** Opens (or re-opens) the New Table Style dialog with the current draft. */
export function showNewTableStyleDialog(designer: Designer): void {
  const draft: TableStyleDraft = designer._tableStyleDraft ?? {
    name: nextThemeName(designer),
    element: 0,
    styles: {},
    sizes: {},
  };
  designer._tableStyleDraft = draft;
  const data: DialogData = {
    name: draft.name,
    element: draft.element,
    styles: { ...draft.styles },
    sizes: { ...draft.sizes },
  };
  designer.showDialog(
    TABLE_STYLE_TEMPLATE,
    data,
    (submitted) => {
      designer._tableStyleDraft = undefined;
      applyNewTableStyle(designer, submitted);
    },
    () => {
      designer._tableStyleDraft = undefined;
    },
  );
}

/** OK of the New Table Style dialog: register the theme through the public API. */
export function applyNewTableStyle(designer: Designer, data: DialogData): void {
  const name = String(data.name ?? '').trim();
  if (!name) return;
  // The dialog's draft stores element styles and strip sizes in these two maps.
  const styles = (data.styles ?? {}) as Record<string, TableElementStyle>;
  const sizes = (data.sizes ?? {}) as Record<string, number>;
  const theme = buildTableTheme(designer.gc, name, styles, sizes);
  // The workbook exposes this custom theme registry only at runtime.
  const manager = recordView(designer.getWorkbook()).customTableThemes as {
    add?: (value: unknown) => unknown;
  };
  manager.add?.(theme);
  designer.invalidate();
}
