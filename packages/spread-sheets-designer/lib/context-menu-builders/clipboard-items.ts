import type { DesignerApi as Designer } from '../designer-api.ts';
import type { ContextItem, ContextSubItem } from './types.ts';
import { cm } from './labels.ts';

export const PASTE_ROW = (
  d: Designer,
  anchor: () => void,
): ContextItem['pasteRow'] => {
  // The trial pastes into the right-clicked cell, so every button re-anchors the selection first.
  const mode = (command: string) => () => {
    anchor();
    d.executeBuiltin(command);
  };
  // Trial row order (TASK 55): clipboard+page, +fx, +123, +%-brush, +%-123, +%-fx.
  return [
    {
      id: 'pasteAll',
      icon: 'context-paste-all',
      title: cm('pasteAll'),
      menuName: 'designerPasteAll',
      action: mode('pasteAll'),
    },
    {
      id: 'pasteFormula',
      icon: 'context-paste-formula',
      title: cm('pasteFormula'),
      menuName: 'pasteFormula',
      action: mode('pasteFormulas'),
    },
    {
      id: 'pasteValues',
      icon: 'context-paste-values',
      title: cm('pasteValue'),
      menuName: 'designerPasteValues',
      action: mode('pasteValues'),
    },
    {
      id: 'pasteFormatting',
      icon: 'context-paste-formatting',
      title: cm('pasteFormatting'),
      menuName: 'designerPasteFormatting',
      action: mode('pasteFormatting'),
    },
    {
      id: 'pasteValuesFormatting',
      icon: 'context-paste-values-formatting',
      title: cm('valuesFormatting'),
      menuName: 'pasteValuesFormatting',
      action: mode('pasteValuesAndFormatting'),
    },
    {
      id: 'pasteFormulaFormatting',
      icon: 'context-paste-formula-formatting',
      title: cm('formulaFormatting'),
      menuName: 'pasteFormulaFormatting',
      action: mode('pasteFormulasAndFormatting'),
    },
  ];
};

export function shiftSubmenu(
  d: Designer,
  kind: 'copied' | 'cut',
  run: (action: () => void) => () => void,
): ContextSubItem[] {
  const prefix =
    kind === 'copied'
      ? 'gc.spread.contextMenu.insertCopiedCells'
      : 'gc.spread.contextMenu.insertCutCells';
  return [
    {
      id: 'shiftRight',
      label: cm('shiftCellsRight'),
      menuName: `${prefix}shiftCellsRight`,
      icon: 'context-insert-columns-right',
      action: run(() =>
        d.runUndoable(
          kind === 'copied'
            ? 'insertCopiedCellsDirection'
            : 'insertCutCellsDirection',
          { direction: 'right' },
        ),
      ),
    },
    {
      id: 'shiftDown',
      label: cm('shiftCellsDown'),
      menuName: `${prefix}shiftCellsDown`,
      icon: 'context-insert-rows-below',
      action: run(() =>
        d.runUndoable(
          kind === 'copied'
            ? 'insertCopiedCellsDirection'
            : 'insertCutCellsDirection',
          { direction: 'down' },
        ),
      ),
    },
  ];
}
