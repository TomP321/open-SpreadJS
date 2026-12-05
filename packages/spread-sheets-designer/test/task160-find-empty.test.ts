/*
 * TASK 160 — Find/Replace empty-input and message-box icons, re-measured live on both sides
 * (`?side=official` vs `?side=ours`, real mouse):
 * - `Find All` with an EMPTY "Find what": the trial answers NOTHING (no box, dialog open).
 * - `Find Next` with an empty input: the trial answers the cannot-find box.
 * - `qqq` (no matches) Find All / Replace All: the trial answers the cannot-find box; a
 *   successful Replace All answers "All done, We made 1 replacements." — every one of these
 *   trial boxes carries the WARNING icon (icon element class `alert-icon icon-warning`,
 *   yellow triangle), not the info circle.
 * - On the Replace tab the trial GREYS OUT Replace All and Replace while the search is empty
 *   (Find All / Find Next stay enabled).
 * The "Go To" invalid-reference boxes (TASK 149b trigger) answer the same warning icon.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { FindReplaceController } from '../lib/find.ts';
import {
  FIND_REPLACE_TEMPLATE,
  registerBuiltinTemplates,
} from '../lib/dialogs/templates.ts';
import { getTemplate } from '../lib/designer-registry.ts';

type Box = { text: string; title: string; icon: number };

function makeDesigner() {
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(1);
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 'Region');
  sheet.setValue(1, 0, 'North');
  const boxes: Box[] = [];
  const designer = {
    getWorkbook: () => workbook,
    resources: {},
    invalidate: () => undefined,
    showMessageBox: (text: string, title: string, icon: number) => {
      boxes.push({ text, title, icon });
    },
  };
  return { designer, boxes, sheet, workbook };
}

const options = (searchText: string, replaceText = '') =>
  ({
    searchText,
    replaceText,
    within: 'sheet',
    lookIn: 'formulas',
    searchOrder: 'rows',
  }) as never;

describe('Find/Replace empty-input behaviour matches the trial (TASK 160)', () => {
  it('Find All with an empty search answers NO box and leaves the dialog state untouched', () => {
    const { designer, boxes } = makeDesigner();
    const controller = new FindReplaceController(designer as never);
    const results = controller.findAll(options(''));
    expect(results).toEqual([]);
    expect(boxes.length, 'trial: silent no-op on empty Find All').toBe(0);
  });

  it('Find Next with an empty search answers the cannot-find box with the WARNING icon', () => {
    const { designer, boxes } = makeDesigner();
    const controller = new FindReplaceController(designer as never);
    expect(controller.findNext(options(''))).toBe(false);
    expect(boxes.length).toBe(1);
    expect(boxes[0].text).toContain('cannot find');
    expect(
      boxes[0].icon,
      'trial icon: yellow warning triangle (type 2), not the info circle',
    ).toBe(2);
  });

  it('Find All with no matches answers the cannot-find box (warning icon) like the trial', () => {
    const { designer, boxes } = makeDesigner();
    const controller = new FindReplaceController(designer as never);
    expect(controller.findAll(options('qqq'))).toEqual([]);
    expect(boxes.length).toBe(1);
    expect(boxes[0].icon).toBe(2);
  });

  it('Replace All: empty search is a silent 0 (buttons are disabled), no-match answers the box (warning), success answers "All done" (warning)', () => {
    const { designer, boxes } = makeDesigner();
    const controller = new FindReplaceController(designer as never);
    expect(controller.replaceAll(options(''))).toBe(0);
    expect(boxes.length, 'empty Replace All stays silent').toBe(0);
    expect(controller.replaceAll(options('qqq'))).toBe(0);
    expect(boxes.length).toBe(1);
    expect(boxes[0].icon, 'cannot-find box warning icon').toBe(2);
    expect(controller.replaceAll(options('Region', 'Rgn'))).toBe(1);
    expect(boxes[1].text).toContain('All done');
    expect(
      boxes[1].icon,
      'trial Replace-All box uses the same warning triangle',
    ).toBe(2);
  });

  it('Replace Next with no match answers the cannot-find box (warning icon)', () => {
    const { designer, boxes } = makeDesigner();
    const controller = new FindReplaceController(designer as never);
    expect(controller.replaceNext(options('qqq'))).toBe(false);
    expect(boxes.length).toBe(1);
    expect(boxes[0].icon).toBe(2);
  });

  it('the Find template disables Replace All / Replace while the search is empty (trial grey-out)', () => {
    const { workbook } = makeDesigner();
    const designer = { getWorkbook: () => workbook } as never;
    registerBuiltinTemplates(designer);
    const template = getTemplate(FIND_REPLACE_TEMPLATE);
    const buttons = template?.buttons ?? [];
    const byName = (caption: string) =>
      buttons.find(
        (b) =>
          String(b.text).includes(caption.toLowerCase()) ||
          (/replaceAll|replaceNext/.test(String(b.className ?? '')) &&
            String(b.text) === caption),
      );
    const replaceAll = buttons.find((b) => /replaceAll/.test(String(b.text)));
    const replaceNext = buttons.find(
      (b) =>
        /replace/.test(String(b.text)) &&
        b !== replaceAll &&
        /replaceNext/.test(String(b.text)),
    );
    void byName;
    expect(replaceAll, 'replaceAll button').toBeTruthy();
    expect(replaceNext, 'replaceNext button').toBeTruthy();
    expect(
      replaceAll!.disabledWhen?.({ searchText: '' }),
      'empty search disables Replace All',
    ).toBe(true);
    expect(
      replaceAll!.disabledWhen?.({ searchText: '   ' }),
      'whitespace-only counts as empty',
    ).toBe(true);
    expect(replaceAll!.disabledWhen?.({ searchText: 'x' })).toBe(false);
    expect(
      replaceNext!.disabledWhen?.({ searchText: '' }),
      'empty search disables Replace',
    ).toBe(true);
    const findNext = buttons.find((b) => /findnext/.test(String(b.text)));
    const findAll = buttons.find((b) => /findall/.test(String(b.text)));
    expect(
      findNext?.disabledWhen?.({ searchText: '' }) ?? false,
      'Find Next stays enabled when empty (trial)',
    ).toBe(false);
    expect(
      findAll?.disabledWhen?.({ searchText: '' }) ?? false,
      'Find All stays enabled when empty (trial)',
    ).toBe(false);
  });
});
