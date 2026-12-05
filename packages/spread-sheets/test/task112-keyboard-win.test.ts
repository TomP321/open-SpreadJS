// @vitest-environment jsdom
/**
 * TASK 112 (Windows keyboard, measured on the trial through `?side=official&platform=win`):
 *  - Ctrl+; opens the editor with the current date ("11/25/2026") and keeps it open;
 *  - Ctrl+Shift+; (the Windows-Excel time chord) is NOT bound on the trial — a real keydown
 *    `;`/Semicolon with Ctrl+Shift reaches the page and nothing happens — so ours stays inert.
 * Paired UI gate: `apps/designer-compare/test/task112-shortcuts.spec.ts`.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();

type ViewLike = { editor: HTMLTextAreaElement; interaction?: unknown };
function attached(): {
  wb: InstanceType<typeof Workbook>;
  sheet: InstanceType<typeof GC.Spread.Sheets.Worksheet>;
  view: ViewLike;
  interaction: Interaction;
} {
  // A Windows machine: navigator.platform "Win32" (what the ?platform=win harness fakes).
  Object.defineProperty(window.navigator, 'platform', {
    configurable: true,
    value: 'Win32',
  });
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = sheet._view() as unknown as ViewLike | undefined;
  return {
    wb,
    sheet,
    view: view!,
    interaction: view!.interaction as Interaction,
  };
}

function key(interaction: Interaction, init: KeyboardEventInit): void {
  interaction.keyboardSink.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: ';',
      code: 'Semicolon',
      bubbles: true,
      ...init,
    }),
  );
}

describe('TASK 112 Windows date/time chords', () => {
  it('Ctrl+; opens the editor with the current date, Ctrl+Shift+; stays inert like the trial', () => {
    const { sheet, view, interaction } = attached();
    sheet.setSelection(8, 0, 1, 1);
    key(interaction, { ctrlKey: true });
    expect(view.editor.style.display, 'Ctrl+; opens the editor').toBe('block');
    expect(view.editor.value, 'the editor holds the date (M/D/YYYY)').toMatch(
      /^\d{1,2}\/\d{1,2}\/\d{4}$/,
    );
    // Close the editor without committing.
    interaction.keyboardSink.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(sheet.isEditing(), 'Escape closed it').toBe(false);
    // The measured trial contract: the time chord is not bound — no editor, no value.
    key(interaction, { ctrlKey: true, shiftKey: true });
    expect(
      sheet.isEditing(),
      'Ctrl+Shift+; does not open the editor (trial: inert)',
    ).toBe(false);
    expect(view.editor.style.display).not.toBe('block');
    expect(sheet.getValue(8, 0), 'and changes nothing').toBeNull();
  });
});
