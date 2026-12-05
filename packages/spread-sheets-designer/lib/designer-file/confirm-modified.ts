import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';
import {
  MessageBoxIcon,
  MessageBoxButtons,
  MessageBoxResult,
} from '../types.ts';
import { exportWorkbook } from './export-workbook.ts';

/**
 * TASK 128 (trial probe `.probe/t128-probe21.json`): the backstage New / Open / Import ask
 * "Warning: Current file has been modified. Do you want to save your changes?" whenever the
 * workbook changed since the last file operation. Yes first saves the current workbook
 * through the "Save File" dialog (SSJSON), then continues; No continues directly; Cancel
 * aborts and leaves the workbook untouched. Returns false when the operation must abort.
 */
export async function confirmFileModified(d: Designer): Promise<boolean> {
  if (!d._fileModified) return true;
  const answer = await new Promise<number>((resolve) => {
    d.showMessageBox(
      messageText(
        d,
        'fileModifiedWarning',
        'Warning: Current file has been modified. Do you want to save your changes?',
      ),
      messageText(d, 'designerDialogTitle', 'SpreadJS Designer'),
      MessageBoxIcon.warning,
      (result: number) => resolve(result),
      () => resolve(MessageBoxResult.none),
      MessageBoxButtons.yesNoCancel,
    );
  });
  if (answer === MessageBoxResult.yes) {
    const saved = await d.openSaveFileDialog('json');
    if (saved) await exportWorkbook(d, 'json', { ...saved });
  }
  return answer === MessageBoxResult.yes || answer === MessageBoxResult.no;
}
