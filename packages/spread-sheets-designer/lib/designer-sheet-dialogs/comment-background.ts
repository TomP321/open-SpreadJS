import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import { internals } from '../core-internals.ts';

/** Format Comment... dialog for the legacy comment at the active cell. */
export function showFormatComment(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const existing = sheet.comments.get(row, col);
  d.showDialog(
    TemplateNames.FormatCommentDialogTemplate ?? 'formatCommentDialogTemplate',
    { text: existing?.text() ?? '', author: 'Author' },
    (data) => {
      sheet.comments.add(row, col, String(data.text ?? ''));
      d.invalidate();
    },
  );
}
/** Sheet Background: opens the native file picker and stores the image URL. */
export function pickWorksheetBackground(d: Designer): void {
  const sheet = activeSheet(d);
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.style.display = 'none';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    input.remove();
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const option = internals(sheet).getBackgroundImageInfo().option;
      sheet.backgroundImage(String(reader.result ?? ''), {
        layout: option.layout,
        paintOrder: option.paintOrder,
      });
      d.invalidate();
    };
    reader.readAsDataURL(file);
  });
  document.body.appendChild(input);
  input.click();
}
