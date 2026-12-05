// @vitest-environment jsdom
/**
 * TASK 159 (final regression ui.mjs `s12_formula_pointing` + `.probe/t159/w19-enterkeys.mjs`,
 * both sides): Ctrl+Enter while editing behaves like Alt+Enter on the trial — the editor gets
 * the newline appended, stays open, and NOTHING is committed or moved (the trial's editor shows
 * `5\u200b`, its documented newline form per TASK 138; ours `5\n`). A later plain Enter commits
 * the text with the trailing newline trimmed by the number parse (value `5`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

type ViewLike = { editor: HTMLTextAreaElement; interaction: Interaction };
function attached(): {
  sheet: InstanceType<typeof GC.Spread.Sheets.Worksheet>;
  view: ViewLike;
} {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = sheet._view() as unknown as ViewLike;
  return { sheet, view };
}

function key(interaction: Interaction, init: KeyboardEventInit): void {
  interaction.keyboardSink.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      bubbles: true,
      ...init,
    }),
  );
}

describe('TASK 159 Ctrl+Enter while editing (trial: newline like Alt+Enter)', () => {
  // Supervisor (2026-12-02, merge with TASK 161): Cmd+Enter is INERT on the trial ('abc' Cmd+Enter 'def' Enter
  // commits "abcdef"; re-probed on the compare page) — only the literal Ctrl key breaks the line. The Meta case
  // is asserted in `task161-ctrl-enter.test.ts`.
  for (const mod of ['ctrlKey'] as const) {
    it(`${mod}+Enter appends the newline, keeps the editor open and commits nothing`, () => {
      const { sheet, view } = attached();
      const { interaction } = view;
      sheet.setActiveCell(3, 1);
      interaction.startEdit(false, '5');
      view.editor.selectionStart = view.editor.selectionEnd =
        view.editor.value.length;
      key(interaction, { [mod]: true });
      expect(view.editor.value, 'the editor text gained the newline').toBe(
        '5\n',
      );
      expect(
        sheet.isEditing(),
        'the editor stays open (nothing committed)',
      ).toBe(true);
      expect(
        sheet.getValue(3, 1) ?? null,
        'nothing is written to the cell',
      ).toBeNull();
      expect(
        [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
        'the active cell does not move',
      ).toEqual([3, 1]);
      // A later plain Enter commits, and the trailing newline does not reach the number parse.
      key(interaction, {});
      expect(sheet.isEditing()).toBe(false);
      expect(sheet.getValue(3, 1)).toBe(5);
      expect(
        [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
        'plain Enter moves down',
      ).toEqual([4, 1]);
    });
  }

  it('Alt+Enter keeps its newline behavior (regression guard)', () => {
    const { sheet, view } = attached();
    sheet.setActiveCell(2, 0);
    view.interaction.startEdit(false, '7');
    key(view.interaction, { altKey: true });
    expect(view.editor.value).toBe('7\n');
    expect(sheet.isEditing()).toBe(true);
  });

  // Ctrl+Shift+Enter was not measured by TASK 159; TASK 161 measured it on the trial (commit + fill the
  // selection as one undo step) and asserts it in `task161-ctrl-enter.test.ts`.

  it("the grown editor box follows the font's NATURAL line box, not a fixed 17px (trial w51: 12px font -> 19/28/42)", () => {
    // `.probe/t159/w51-lines.mjs` (both sides): with the compare page's 12px editor font the
    // trial's editor measures 19/28/42 (inner) for 1/2/3 soft lines — a 14px step (line-height:
    // normal), while our old fixed 17px/line gave 19/34/51. The box height must now come from the
    // font's measured line box; jsdom has no layout, so the test emulates Chromium's natural box.
    const { sheet, view } = attached();
    const { interaction } = view;
    const style = new GC.Spread.Sheets.Style();
    style.fontSize = 12;
    sheet.setStyle(0, 0, style);
    // jsdom has no layout: give the cell the trial's 62x20 box (task 56 probe) so the row floor exists.
    (
      view as unknown as {
        cellRect: () => { x: number; y: number; width: number; height: number };
      }
    ).cellRect = () => ({ x: 10, y: 10, width: 62, height: 20 });
    const realRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function (
      this: Element,
    ): DOMRect {
      const el = this as HTMLElement;
      if (el.tagName === 'SPAN' && el.style.visibility === 'hidden') {
        // Chromium reports line-height:normal ≈ 14px for a 12px font (17px for 14.67px Calibri).
        const fs = parseFloat(el.style.font) || 14.6667;
        return {
          ...realRect.call(el),
          width: fs * 0.6,
          height: fs > 13 ? 17 : 14,
        } as DOMRect;
      }
      return realRect.call(el);
    };
    try {
      sheet.setActiveCell(0, 0);
      interaction.startEdit(false, 'A');
      const container = (
        interaction as unknown as { editorContainer?: HTMLElement }
      ).editorContainer;
      expect(
        container,
        'positionEditor() created the sizing container',
      ).toBeTruthy();
      // 1 line: the row floor wins (20px row - 1) -> 19 + 4px frame = 23.
      expect(container!.style.height, '1 line keeps the row-height floor').toBe(
        '23px',
      );
      const position = (
        interaction as unknown as { positionEditor: () => void }
      ).positionEditor.bind(interaction);
      view.editor.value = 'A\nB';
      position();
      expect(
        container!.style.height,
        '2 lines grow by the 14px natural line box (trial 28 + 4)',
      ).toBe('32px');
      view.editor.value = 'A\nB\nC';
      position();
      expect(
        container!.style.height,
        '3 lines: trial 42 + 4 (the old fixed 17px gave 55 here)',
      ).toBe('46px');
    } finally {
      Element.prototype.getBoundingClientRect = realRect;
    }
  });

  it('the newline re-runs the TASK 56 editor sizing (ui.mjs s12: the grown editor must cover the cell below)', () => {
    // The trial's editor is a DIV that reflows automatically; our textarea only grows when
    // positionEditor() re-runs after the newline — the s12 diff was exactly this: the trial's
    // editor kept covering the click on the cell below, ours (un-resized) did not.
    const { sheet, view } = attached();
    const { interaction } = view;
    sheet.setActiveCell(0, 0);
    interaction.startEdit(false, '5');
    // Count positionEditor calls (it creates/positions the sizing container).
    const calls: string[] = [];
    const realPosition = interaction.positionEditor.bind(interaction);
    let sawNewline = false;
    (interaction as unknown as { positionEditor: () => void }).positionEditor =
      () => {
        if (view.editor.value.includes('\n')) {
          sawNewline = true;
        }
        calls.push(view.editor.value);
        realPosition();
      };
    view.editor.selectionStart = view.editor.selectionEnd = 1;
    key(interaction, { ctrlKey: true });
    expect(view.editor.value).toBe('5\n');
    expect(
      sawNewline,
      'positionEditor() re-ran AFTER the newline insert (editor grows)',
    ).toBe(true);
    expect(sheet.isEditing(), 'the editor is still open').toBe(true);
  });
});
