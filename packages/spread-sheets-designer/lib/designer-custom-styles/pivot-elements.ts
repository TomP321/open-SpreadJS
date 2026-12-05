import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  emptyTableElementStyle,
  tableElementStyleFromJSON,
} from '../dialogs/TableStyleDialogs.tsx';
import {
  openFormatCellsFor,
  tableElementStyleToRecord,
} from './format-picker.ts';
import { showNewPivotTableStyleDialog } from './pivot-style.ts';

/** Format... of the pivot dialog: the Format Cells dialog for one element. */
export function editPivotStyleElement(designer: Designer, key: string): void {
  const draft = designer._pivotStyleDraft;
  if (!draft) return;
  const current = draft.styles[key] ?? emptyTableElementStyle();
  openFormatCellsFor(
    designer,
    tableElementStyleToRecord(current),
    ['font', 'border', 'fill'],
    'font',
    (style) => {
      const pending = designer._pivotStyleDraft;
      if (!pending) return;
      if (style) pending.styles[key] = tableElementStyleFromJSON(style);
      showNewPivotTableStyleDialog(designer, pending);
    },
  );
}

/** Clear of the pivot dialog: forget the selected element's style. */
export function clearPivotStyleElement(designer: Designer, key: string): void {
  const draft = designer._pivotStyleDraft;
  if (!draft) return;
  const styles = { ...draft.styles };
  delete styles[key];
  showNewPivotTableStyleDialog(designer, { ...draft, styles });
}
