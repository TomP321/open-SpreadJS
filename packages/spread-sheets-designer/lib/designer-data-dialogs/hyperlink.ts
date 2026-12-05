import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

export function showHyperlink(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const current = sheet.getHyperlink(row, col);
  const targets = ['blank', 'self', 'parent', 'top'];
  /* TASK 146 (links-comments/insertHyperLink val "Text to display:"): the trial prefills the field
   * EMPTY (the cell keeps its own text); an empty field on OK must not change the cell value. */
  const prefillText = '';
  d.showDialog(
    TemplateNames.HyperlinkDialogTemplate ?? 'hyperlinkDialogTemplate',
    {
      text: prefillText,
      address: String(current?.url ?? ''),
      tooltip: String(current?.tooltip ?? ''),
      // TASK 146 (links-comments/insertHyperLink struct + OK probes): the trial's color combos start EMPTY
      // (the themed `hyperlink`/`followedHyperlink` colors are applied on OK).
      target: targets[Number(current?.target ?? 0)] ?? 'blank',
      linkColor: String(current?.linkColor ?? ''),
      visitedLinkColor: String(current?.visitedLinkColor ?? ''),
      reference: '',
      email: '',
      subject: '',
      remove: false,
    },
    (data) => d.runUndoable('applyHyperlink', { data }),
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, 'hyperlink', 'Hyperlink'),
          3,
        );
    },
  );
}
