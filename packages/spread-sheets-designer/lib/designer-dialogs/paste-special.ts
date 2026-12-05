import type { DesignerApi as Designer } from '../designer-api.ts';
import { pasteClipboard } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

/** Paste Special... dialog (the trial's eleven paste options, five operations, skip blanks/transpose). */
export function showPasteSpecial(d: Designer): void {
  d.showDialog(
    'pasteSpecialDialogTemplate',
    {
      paste: 'all',
      operation: 'none',
      skipBlanks: false,
      transpose: false,
      pasteLink: false,
    },
    (data) => {
      const paste = String(data.paste ?? 'all');
      const mode: Record<string, string> = {
        all: 'all',
        formulas: 'formulas',
        values: 'values',
        formats: 'formatting',
        comments: 'comments',
        validation: 'validation',
        sourceTheme: 'source-theme',
        noBorders: 'no-borders',
        columnWidths: 'column-widths',
        formulasNumberFormat: 'formulas-numberformat',
        valuesNumberFormat: 'values-numberformat',
      };
      const operation = String(data.operation ?? 'none');
      // The template provides a Paste Special operation token; keep the existing fallback for transform.
      const options = {
        operation:
          operation === 'transform'
            ? 'none'
            : (operation as
                'none' | 'add' | 'subtract' | 'multiply' | 'divide'),
        skipBlanks: !!data.skipBlanks,
        transpose: !!data.transpose || !!data.pasteLink,
      };
      if (data.pasteLink)
        d.showMessageBox(
          messageText(
            d,
            'pasteLinkNote',
            'Paste Link pastes the copied range; a live link to the source is not supported yet.',
          ),
          messageText(d, 'pasteSpecial', 'Paste Special'),
          1,
        );
      pasteClipboard(d, mode[paste] ?? 'all', options);
    },
    () => undefined,
  );
}
