// @vitest-environment jsdom
/*
 * TASK 160 — the recorded editor-commit residual (STATUS `TASK 138` battery note, re-measured
 * 2026-12-02 on both sides of apps/designer-compare `?side=official|ours&embed=1&platform=win`,
 * probe `.probe/t160/editor-commit.json`): a workbook reseed (`Workbook.fromJSON`) WHILE the
 * cell editor is open DISCARDS the pending edit on the trial — the editor closes with NO
 * `EditEnd`/`CellChanged`/`ValueChanged`, `isEditing()` is false, and the reloaded sheet keeps
 * its serialised value (the trial formula bar then shows the new sheet state `old`/Ready).
 * Ours used to keep the editor open, so the next action committed the stale text into the NEW
 * sheet (the sequential battery leak: case N's write landed in case N+1's event log).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook, Events } = GC.Spread.Sheets;

interface SheetLike {
  name(): string;
  bind(event: unknown, handler: () => void): void;
  setValue(row: number, col: number, value: unknown): unknown;
  getValue(row: number, col: number): unknown;
  isEditing(): boolean;
  startEdit(selectAll?: boolean, defaultText?: string): void;
  setActiveCell(row: number, col: number): void;
}
interface Host {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  workbook: any;
  sheet: SheetLike;
  view: {
    root: HTMLElement;
    editor: HTMLTextAreaElement;
    layout(): void;
    computeSlots(): void;
  };
}

function host(): Host {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0) as SheetLike;
  const view = (
    workbook as unknown as { _renderer(): Host['view'] }
  )._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view };
}

describe('TASK 160: a workbook reseed while editing discards the pending edit (trial behaviour)', () => {
  it('fromJSON during an open editor closes it silently — no events, the new sheet keeps its value', async () => {
    const h = host();
    h.sheet.setValue(0, 0, 'old');
    const events: string[] = [];
    for (const name of ['EditEnd', 'EditEnded', 'CellChanged', 'ValueChanged'])
      h.sheet.bind(Events[name as keyof typeof Events], () =>
        events.push(name),
      );
    // Open the editor with pending text (the battery types, then reseeds without committing).
    h.sheet.setActiveCell(0, 0);
    h.sheet.startEdit(true);
    h.view.editor.value = '999';
    expect(h.sheet.isEditing()).toBe(true);
    await h.workbook.fromJSON(JSON.parse(JSON.stringify(h.workbook.toJSON())));
    const reloaded = h.workbook.getSheet(0) as SheetLike;
    expect(events).toEqual([]); // trial: NOTHING is announced
    expect(reloaded.isEditing()).toBe(false); // trial: the edit session is abandoned
    expect(reloaded.getValue(0, 0)).toBe('old'); // trial: the pending 999 never reaches the sheet
    expect(h.view.editor.style.display).toBe('none'); // the editor DOM is closed
    // The abandoned session must not leak into the reloaded sheet's next edit either.
    reloaded.setActiveCell(0, 0);
    reloaded.startEdit(true);
    h.view.editor.value = '7';
    expect(h.view.editor.value).toBe('7');
  });

  it('the load hook announces the reload (the Designer refreshes its chrome the way the trial shows Ready/old)', async () => {
    const h = host();
    let notified = 0;
    (h.workbook as { _hooks?: { workbookReloaded?: () => void } })._hooks = {
      workbookReloaded: () => {
        notified++;
      },
    };
    await h.workbook.fromJSON(JSON.parse(JSON.stringify(h.workbook.toJSON())));
    expect(notified).toBe(1);
  });

  it('a normal Enter commit still writes through — the abandonment only covers the replaced sheet', async () => {
    const h = host();
    h.sheet.setActiveCell(2, 1);
    h.sheet.startEdit(true);
    h.view.editor.value = '42';
    const interaction = (
      h.workbook as { _renderer(): { interaction: { endEdit(): boolean } } }
    )._renderer().interaction;
    expect(interaction.endEdit()).toBe(true);
    expect(h.sheet.getValue(2, 1)).toBe(42);
  });
});
