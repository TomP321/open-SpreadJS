import type { IButtonGroup } from '../types.ts';
import { commandId, directionGroup, dropdown, group } from './builders.ts';

export const clipboardGroup: IButtonGroup = {
  label: 'Clipboard',
  thumbnailClass: 'ribbon-thumbnail-clipboard',
  thumbnailGroupId: 'ribbon-thumbnail-clipboard',
  commandGroup: {
    children: [
      dropdown('pasteAll', [
        group({ commandName: 'PasteGroup' }, [
          commandId('pasteAll'),
          commandId('pasteFormulas'),
          commandId('pasteFormulasAndFormatting'),
          commandId('pasteFormulaAndNumberFormat'),
          commandId('pasteKeepSourceFormatting'),
          commandId('pasteNoBorders'),
          commandId('pasteColumnWidth'),
          commandId('pasteTranspose'),
        ]),
        group({ commandName: 'PasteValueGroup' }, [
          commandId('pasteValues'),
          commandId('pasteValuesAndFormatting'),
          commandId('pasteValueAndNumberFormat'),
          commandId('pasteValueAndSourceFormat'),
        ]),
        group({ commandName: 'OtherPasteGroup' }, [
          commandId('pasteFormatting'),
          commandId('pasteLink'),
          commandId('pasteLinkedPicture'),
        ]),
        { type: 'separator' },
        commandId('openPasteSpecialDialog'),
      ]),
      directionGroup('vertical', [
        commandId('cut'),
        commandId('copy'),
        commandId('formatPainter'),
      ]),
    ],
  },
};
