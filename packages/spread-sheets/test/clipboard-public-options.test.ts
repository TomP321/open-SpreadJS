// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.ts';

stubCanvas2d();
const SS = GC.Spread.Sheets;

it('announces cut and reset actions and the supported paste option during a clipboard move', () => {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { value: 640 },
    clientHeight: { value: 480 },
  });
  document.body.append(host);
  const workbook = new SS.Workbook(host);
  try {
    const sheet = workbook.getActiveSheet();
    const interaction = workbook._renderer()?.interaction;
    if (!interaction) throw new Error('The workbook renderer was not attached');
    const actions: unknown[] = [];
    const pasteOptions: unknown[] = [];
    sheet.bind(SS.Events.ClipboardChanging, (_event, info) =>
      actions.push(info.action),
    );
    sheet.bind(SS.Events.ClipboardPasting, (_event, info) =>
      pasteOptions.push(info.pasteOption),
    );
    sheet.setValue(0, 0, 'move me');
    sheet.setSelection(0, 0, 1, 1);
    interaction._copySelection(false);
    interaction._copySelection(true);
    sheet.setSelection(2, 1, 1, 1);
    interaction.pasteValues([['move me']]);
    expect(actions).toEqual([
      SS.ClipboardActionType.copy,
      SS.ClipboardActionType.cut,
      SS.ClipboardActionType.reset,
    ]);
    expect(pasteOptions).toEqual([SS.ClipboardPasteOptions.all]);
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(sheet.getValue(2, 1)).toBe('move me');
  } finally {
    workbook.destroy();
    host.remove();
  }
});
