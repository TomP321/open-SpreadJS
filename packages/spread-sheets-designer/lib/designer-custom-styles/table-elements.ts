import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  emptyTableElementStyle,
  tableElementStyleFromJSON,
  TABLE_STYLE_ELEMENTS,
} from '../dialogs/TableStyleDialogs.tsx';
import {
  openFormatCellsFor,
  tableElementStyleToRecord,
} from './format-picker.ts';
import { showNewTableStyleDialog } from './table-style.ts';

/** Format... of the New Table Style dialog: the trial's Font/Border/Fill dialog. */
export function editTableStyleElement(designer: Designer, key: string): void {
  const draft = designer._tableStyleDraft;
  if (!draft) return;
  const current = draft.styles[key] ?? emptyTableElementStyle();
  openFormatCellsFor(
    designer,
    tableElementStyleToRecord(current),
    ['font', 'border', 'fill'],
    'font',
    (style) => {
      const pending = designer._tableStyleDraft;
      if (!pending) return;
      if (style) pending.styles[key] = tableElementStyleFromJSON(style);
      showNewTableStyleDialog(designer);
    },
  );
}

/** Clear of the New Table Style dialog: forgets the selected element's style. */
export function clearTableStyleElement(designer: Designer, key: string): void {
  const draft = designer._tableStyleDraft;
  if (!draft) return;
  const styles = { ...draft.styles };
  delete styles[key];
  designer._tableStyleDraft = { ...draft, styles };
  showNewTableStyleDialog(designer);
}

/** Element list key of the draft's current element (used by the dialog bodies). */
export function tableStyleElementKey(index: number): string {
  return (
    TABLE_STYLE_ELEMENTS[Math.max(0, index)]?.key ?? TABLE_STYLE_ELEMENTS[0].key
  );
}
