// @vitest-environment jsdom
/*
 * TASK 114 — Italian users on Windows: AltGr, dead keys/IME, decimal comma and the
 * Italian formula language, exercised through the REAL keyboard pipeline (keydown ->
 * keypress -> composition), platform pinned to navigator.platform === 'Win32'.
 *
 * On Windows AltGr arrives as ctrlKey+altKey; a printable AltGr character ('@' AltGr+ò,
 * '#' AltGr+à, '€' AltGr+E, '[' ']' '{' '}' ...) must insert the character and must never
 * run a Ctrl chord (Ctrl+E, Ctrl+D fill-down, Ctrl+Q, ...). Dead keys (´ then e) and IME
 * runs arrive as a text composition and must produce exactly ONE composed character.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
const { CultureManager } = GC.Spread.Common;

stubCanvas2d();
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

const realPlatform = Object.getOwnPropertyDescriptor(
  Navigator.prototype,
  'platform',
);
function setPlatform(value: string): void {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    get: () => value,
  });
}
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).platform;
  if (realPlatform)
    Object.defineProperty(Navigator.prototype, 'platform', realPlatform);
  CultureManager.culture('en-us');
  GC.Spread.CalcEngine.LanguagePackages.languagePackages('');
});

function host() {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  return {
    workbook,
    sheet,
    view,
    editor: view.editor,
    active: () => [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
  };
}
type View = ReturnType<typeof host>;

interface KeyOptions {
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  code?: string;
  target?: EventTarget;
}

/** Dispatch the real browser event trio for a keystroke: keydown -> (keypress when the
 *  key produces a character) -> keyup. `keyCode`/`which` are pinned like the browser does,
 *  because the chord lookup reads `keyCode` (physical key), not `key` (typed character). */
function key(
  h: View,
  k: string,
  opts: KeyOptions = {},
): { keydown: KeyboardEvent; keypress?: KeyboardEvent } {
  const special: Record<string, number> = {
    Enter: 13,
    Tab: 9,
    Escape: 27,
    Backspace: 8,
    ' ': 32,
    Decimal: 110,
  };
  const code = special[k] ?? k.toUpperCase().charCodeAt(0);
  const target = (opts.target ?? h.view.root) as EventTarget;
  const fire = (type: string): KeyboardEvent => {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: k,
      code: opts.code ?? k,
      shiftKey: !!opts.shiftKey,
      ctrlKey: !!opts.ctrlKey,
      metaKey: !!opts.metaKey,
      altKey: !!opts.altKey,
    });
    Object.defineProperty(event, 'keyCode', { get: () => code });
    Object.defineProperty(event, 'which', { get: () => code });
    target.dispatchEvent(event);
    return event;
  };
  h.view.root.focus();
  const keydown = fire('keydown');
  // A real browser fires keypress only for character-producing keys: never for Enter/Tab/
  // arrows, and never for the second key of a dead-key composition (those tests fire the
  // composition events by hand instead).
  const keypress =
    k.length === 1 && (!opts.ctrlKey || opts.altKey)
      ? fire('keypress')
      : undefined;
  emulateInsertion(h, keypress, k);
  fire('keyup');
  return { keydown, keypress };
}

/** jsdom performs no native text insertion: when the product lets a character keypress
 *  through (editing branch, AltGr while editing), mirror what the browser would insert. */
function emulateInsertion(
  h: View,
  keypress: KeyboardEvent | undefined,
  k: string,
): void {
  if (
    !keypress ||
    keypress.defaultPrevented ||
    k.length !== 1 ||
    !h.sheet.isEditing()
  )
    return;
  const editor = h.view.editor;
  editor.setRangeText(
    k,
    editor.selectionStart ?? editor.value.length,
    editor.selectionEnd ?? editor.value.length,
    'end',
  );
  editor.dispatchEvent(new Event('input', { bubbles: true }));
}

/** The Windows AltGr form of `char` typed on the physical key `keyCode` (e.g. '€' keyE 69). */
function altGr(
  h: View,
  char: string,
  keyCode: number,
  code: string,
  opts: KeyOptions = {},
): { keydown: KeyboardEvent; keypress?: KeyboardEvent } {
  const target = (opts.target ?? h.view.root) as EventTarget;
  const fire = (type: string): KeyboardEvent => {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: char,
      code,
      ctrlKey: true,
      altKey: true,
      shiftKey: !!opts.shiftKey,
      metaKey: !!opts.metaKey,
    });
    Object.defineProperty(event, 'keyCode', { get: () => keyCode });
    Object.defineProperty(event, 'which', { get: () => keyCode });
    target.dispatchEvent(event);
    return event;
  };
  h.view.root.focus();
  const keydown = fire('keydown');
  const keypress = fire('keypress');
  emulateInsertion(h, keypress, char);
  fire('keyup');
  return { keydown, keypress };
}

describe('item 1: AltGr on the Italian keyboard (Windows) never fires a Ctrl chord', () => {
  const combos: [string, number, string][] = [
    ['@', 222, 'Quote'], // AltGr+ò
    ['#', 192, 'Backquote'], // AltGr+à
    ['€', 69, 'KeyE'], // AltGr+E
    ['[', 219, 'BracketLeft'], // AltGr+[
    [']', 221, 'BracketRight'], // AltGr+]
    ['{', 219, 'BracketLeft'], // AltGr+Shift+[
    ['}', 221, 'BracketRight'], // AltGr+Shift+]
  ];
  for (const [char, keyCode, code] of combos) {
    it(`idle cell: AltGr typed '${char}' starts the edit with the character, not a shortcut`, () => {
      setPlatform('Win32');
      const h = host();
      h.sheet.setActiveCell(3, 2);
      let chordFired = '';
      // Register Ctrl chords exactly like the app does for Ctrl+E / Ctrl+D fill / Ctrl+Q,
      // on the physical keys the AltGr combos sit on (69=E ...). None may fire.
      h.workbook.commandManager().register(
        'task114Probe',
        {
          execute: () => {
            chordFired = 'probe';
            return true;
          },
        },
        69,
        true,
      );
      const events = altGr(h, char, keyCode, code, {
        shiftKey: char === '{' || char === '}',
      });
      expect(events.keypress).toBeDefined();
      expect(h.sheet.isEditing()).toBe(true);
      expect(h.editor.value).toBe(char);
      expect(chordFired).toBe('');
      expect(h.active()).toEqual([3, 2]); // fill-down/selection chords did not move anything
      key(h, 'Enter');
      expect(h.sheet.getValue(3, 2)).toBe(char);
      expect(h.sheet.isEditing()).toBe(false);
    });
    it(`the plain Ctrl chord on the same physical key still works (${char})`, () => {
      setPlatform('Win32');
      const h = host();
      let fired = false;
      const kc = keyCodeOf(char);
      h.workbook.commandManager().register(
        'task114Probe',
        {
          execute: () => {
            fired = true;
            return true;
          },
        },
        kc,
        true,
      );
      // Ctrl alone on the physical key (no altKey): the chord must run.
      const event = new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key: '@',
        code,
      });
      Object.defineProperty(event, 'keyCode', { get: () => kc });
      Object.defineProperty(event, 'which', { get: () => kc });
      Object.defineProperty(event, 'ctrlKey', { get: () => true });
      h.view.root.dispatchEvent(event);
      expect(fired).toBe(true);
    });
    it(`while editing: AltGr '${char}' reaches the editor (native insertion) and fires no chord`, () => {
      setPlatform('Win32');
      const h = host();
      h.sheet.setActiveCell(0, 0);
      let chordFired = '';
      h.workbook.commandManager().register(
        'task114Probe',
        {
          execute: () => {
            chordFired = 'probe';
            return true;
          },
        },
        69,
        true,
      );
      key(h, 'x');
      expect(h.editor.value).toBe('x');
      const events = altGr(h, char, keyCodeOf(char) || 69, 'KeyE', {
        target: h.editor,
      });
      // The keystroke must stay un-prevented so the browser inserts the character itself...
      expect(events.keydown.defaultPrevented).toBe(false);
      expect(events.keypress!.defaultPrevented).toBe(false);
      // (emulateInsertion in the helper already mirrored the browser's insertion.)
      expect(chordFired).toBe('');
      expect(h.sheet.isEditing()).toBe(true);
      key(h, 'Enter');
      expect(h.sheet.getValue(0, 0)).toBe('x' + char);
    });
  }

  function keyCodeOf(char: string): number {
    return (
      { '@': 222, '#': 192, '€': 69, '[': 219, ']': 221, '{': 219, '}': 221 }[
        char
      ] ?? 69
    );
  }
});

describe('item 2: accented letters and dead keys/IME', () => {
  it('direct accented letters (à è é ì ò ù) start the edit with the single character', () => {
    setPlatform('Win32');
    for (const ch of ['à', 'è', 'é', 'ì', 'ò', 'ù']) {
      const h = host();
      h.sheet.setActiveCell(1, 1);
      key(h, ch);
      expect(h.sheet.isEditing()).toBe(true);
      expect(h.editor.value).toBe(ch);
      key(h, 'Enter');
      expect(h.sheet.getValue(1, 1)).toBe(ch);
    }
  });

  it("dead key '´' then 'e' arrives as one composition and the cell gets exactly 'é'", () => {
    setPlatform('Win32');
    const h = host();
    h.sheet.setActiveCell(2, 0);
    // Windows Chromium runs the dead-key sequence as a text composition on the focus
    // element: keydown(´) produces NO keypress/insert, compositionstart fires, keydown(e)
    // is composing and the sequence ends with compositionend data 'é'.
    const sink = h.view.interaction.keyboardSink;
    // A dead accent's keydown produces NO keypress/insert in a real browser (that is exactly
    // what the old keydown-immediately-starts-editing path got wrong): dispatch it raw.
    const dead = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: '´',
      code: 'IntlBackslash',
    });
    Object.defineProperty(dead, 'keyCode', { get: () => 192 });
    h.view.root.dispatchEvent(dead);
    expect(h.sheet.isEditing()).toBe(false);
    const down = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 'e',
      code: 'KeyE',
    });
    Object.defineProperty(down, 'isComposing', { get: () => true });
    sink.dispatchEvent(down);
    sink.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true, data: '' }),
    );
    sink.dispatchEvent(
      new CompositionEvent('compositionupdate', { bubbles: true, data: '´' }),
    );
    sink.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true, data: 'é' }),
    );
    expect(h.sheet.isEditing()).toBe(true);
    expect(h.editor.value).toBe('é');
    key(h, 'Enter');
    expect(h.sheet.getValue(2, 0)).toBe('é');
  });

  it('a full IME run over several characters starts the edit with the composed word', () => {
    setPlatform('Win32');
    const h = host();
    h.sheet.setActiveCell(4, 4);
    const sink = h.view.interaction.keyboardSink;
    sink.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true, data: '' }),
    );
    sink.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true, data: 'café' }),
    );
    expect(h.editor.value).toBe('café');
    key(h, 'Enter');
    expect(h.sheet.getValue(4, 4)).toBe('café');
  });

  it('an empty composition leaves the sheet untouched (no stray edit)', () => {
    setPlatform('Win32');
    const h = host();
    const sink = h.view.interaction.keyboardSink;
    sink.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true, data: '' }),
    );
    sink.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true, data: '' }),
    );
    expect(h.sheet.isEditing()).toBe(false);
  });
});

describe('item 3: decimal separator with the it-IT culture', () => {
  function italian() {
    CultureManager.culture('it-it');
    setPlatform('Win32');
    const h = host();
    return h;
  }

  it('typing "3,5" stores 3.5 and the cell shows "3,5"', () => {
    const h = italian();
    h.sheet.setActiveCell(0, 0);
    for (const ch of '3,5') key(h, ch);
    key(h, 'Enter');
    expect(h.sheet.getValue(0, 0)).toBe(3.5);
    expect(h.sheet.getText(0, 0)).toBe('3,5');
  });

  it('the keypad decimal key (key "Decimal", code "NumpadDecimal") inserts "," like Excel', () => {
    const h = italian();
    h.sheet.setActiveCell(1, 0);
    key(h, '3');
    const decimal = key(h, 'Decimal', { code: 'NumpadDecimal' });
    expect(decimal.keydown.defaultPrevented).toBe(true);
    // The core inserted the separator itself (a real browser would otherwise insert the
    // layout '.'; jsdom does neither — the product's own setRangeText already ran).
    key(h, '5');
    expect(h.editor.value).toBe('3,5');
    key(h, 'Enter');
    expect(h.sheet.getValue(1, 0)).toBe(3.5);
    expect(h.sheet.getText(1, 0)).toBe('3,5');
  });

  it('with the plain en-US culture the keypad key stays a "." (no interception)', () => {
    setPlatform('Win32');
    const h = host();
    h.sheet.setActiveCell(0, 0);
    key(h, '3');
    const decimal = key(h, 'Decimal', { code: 'NumpadDecimal' });
    expect(decimal.keydown.defaultPrevented).toBe(false);
  });

  it('typing "1.234,5" stores 1234.5', () => {
    const h = italian();
    h.sheet.setActiveCell(2, 0);
    for (const ch of '1.234,5') key(h, ch);
    key(h, 'Enter');
    expect(h.sheet.getValue(2, 0)).toBe(1234.5);
  });

  it('typing "25/11/2026" stores the day-first date 2026-11-25', () => {
    const h = italian();
    h.sheet.setActiveCell(3, 0);
    for (const ch of '25/11/2026') key(h, ch);
    key(h, 'Enter');
    expect(h.sheet.getValue(3, 0)).toEqual(new Date(2026, 10, 25));
    // TASK 114: the `General` text of a Date follows the culture's short pattern (day first).
    expect(h.sheet.getText(3, 0)).toBe('25/11/2026');
  });

  it('typing "25-11" and "25/11" stores November 25 of the current year', () => {
    const h = italian();
    const year = new Date().getFullYear();
    h.sheet.setActiveCell(4, 0);
    for (const ch of '25-11') key(h, ch);
    key(h, 'Enter');
    expect(h.sheet.getValue(4, 0)).toEqual(new Date(year, 10, 25));
    h.sheet.setActiveCell(4, 1);
    for (const ch of '25/11') key(h, ch);
    key(h, 'Enter');
    expect(h.sheet.getValue(4, 1)).toEqual(new Date(year, 10, 25));
  });

  it('typing "12,5%" stores 0.125', () => {
    const h = italian();
    h.sheet.setActiveCell(5, 0);
    for (const ch of '12,5%') key(h, ch);
    key(h, 'Enter');
    expect(h.sheet.getValue(5, 0)).toBeCloseTo(0.125, 12);
  });

  it('a "," or "." pair is still a number, never a partial date (trial CSV probe)', () => {
    const { GeneralFormatter } = GC.Spread.Formatter;
    // '.' and ',' stay OUT of the partial-date grammar: the trial CSV battery reads '3.5' as
    // the number 3.5 (a `2,3` field is 23 under en-US group-stripping, never a date).
    CultureManager.culture('en-us');
    expect(new GeneralFormatter('General').parse('3.5')).toBe(3.5);
    expect(new GeneralFormatter('General').parse('2,3')).not.toBeInstanceOf(
      Date,
    );
    expect(new GeneralFormatter('General').parse('2.3')).toBe(2.3);
    expect(new GeneralFormatter('General').parse('11/25')).toEqual(
      new Date(new Date().getFullYear(), 10, 25),
    );
  });

  it('the General date text is culture-correct: en M/d/yyyy, it dd/mm/yyyy, ja yyyy-MM-dd', () => {
    const { GeneralFormatter } = GC.Spread.Formatter;
    const d = new Date(2026, 10, 25);
    CultureManager.culture('en-us');
    expect(new GeneralFormatter('General').format(d)).toBe('11/25/2026');
    CultureManager.culture('it-it');
    expect(new GeneralFormatter('General').format(d)).toBe('25/11/2026');
    CultureManager.culture('ja-jp');
    expect(new GeneralFormatter('General').format(d)).toBe('2026-11-25');
    CultureManager.culture('en-us');
  });
});

describe('item 4: formulas with the Italian language package', () => {
  function withItalian() {
    setPlatform('Win32');
    CultureManager.culture('it-it');
    return host();
  }

  beforeEach(() => {
    // The core ships and registers the Italian package (TASK 89); activate it like apps do.
    expect(GC.Spread.CalcEngine.LanguagePackages.languagePackages('it')).toBe(
      'it',
    );
  });

  it('typing =SOMMA(A1;A2) computes 3 and the stored/displayed text stays Italian', () => {
    const h = withItalian();
    expect(GC.Spread.CalcEngine.LanguagePackages.languagePackages()).toBe('it');
    const s = h.sheet;
    s.setValue(0, 0, 1);
    s.setValue(1, 0, 2);
    s.setActiveCell(2, 0);
    for (const ch of '=SOMMA(A1;A2)') key(h, ch);
    key(h, 'Enter');
    expect(s.getValue(2, 0)).toBe(3);
    expect(s.getFormula(2, 0)).toBe('SOMMA(A1;A2)');
  });

  it('function names are case-insensitive and =SE(A1>0;"sì";"no") works', () => {
    const h = withItalian();
    const s = h.sheet;
    s.setValue(0, 0, 5);
    s.setActiveCell(1, 0);
    for (const ch of '=somma(A1;A1)') key(h, ch);
    key(h, 'Enter');
    expect(s.getValue(1, 0)).toBe(10);
    s.setActiveCell(2, 0);
    for (const ch of '=SE(A1>0;"sì";"no")') key(h, ch);
    key(h, 'Enter');
    expect(s.getValue(2, 0)).toBe('sì');
    expect(s.getFormula(2, 0)).toBe('SE(A1>0;"sì";"no")');
  });

  it('copy and paste a formula cell: the bar keeps the Italian names and ";" separators', () => {
    const h = withItalian();
    const s = h.sheet;
    s.setValue(0, 0, 1);
    s.setValue(1, 0, 2);
    s.setFormula(2, 0, '=SUM(A1,A2)'); // English canonical input must still be accepted...
    expect(s.getFormula(2, 0)).toBe('SOMMA(A1;A2)'); // ...and displayed Italian, ";" separators
    s.setValue(3, 0, 10);
    s.setValue(4, 0, 20);
    s.copyTo(2, 0, 5, 0, 1, 1, GC.Spread.Sheets.CopyToOptions.formula); // paste to A6
    expect(s.getFormula(5, 0)).toBe('SOMMA(A4;A5)'); // adjusted, still Italian (this is what the bar shows)
    // TASK 114 fix: the calc registration must use the RAW canonical text (a queued localized
    // 'SOMMA(...)' used to register as an unknown function -> #NAME? after paste).
    expect(s.getValue(5, 0)).toBe(30); // the pasted formula computes at the target (10+20)
    s.setValue(3, 0, 11);
    expect(s.getValue(5, 0)).toBe(31); // and it sits in the dependency graph
  });

  it('the Ctrl+C/Ctrl+V keyboard paste keeps the formula Italian AND computes', () => {
    const h = withItalian();
    const s = h.sheet;
    s.setValue(0, 0, 1);
    s.setValue(1, 0, 2);
    s.setActiveCell(2, 0);
    for (const ch of '=SOMMA(A1;A2)') key(h, ch);
    key(h, 'Enter');
    expect(s.getValue(2, 0)).toBe(3);
    s.setSelection(2, 0, 1, 1);
    const inter = h.view.interaction;
    inter._copySelection(false); // the internal keyboard-copy path
    s.setActiveCell(5, 0);
    const clip = (inter as unknown as { clipboard: { values: unknown[][] } })
      .clipboard;
    inter.pasteValues(
      clip.values.map((row: unknown[]) =>
        row.map((v: unknown) => String(v ?? '')),
      ),
    );
    expect(s.getFormula(5, 0)).toBe('SOMMA(A4;A5)'); // bar stays Italian
    expect(String(s.getValue(5, 0))).toBe('0'); // no #NAME? from the localized re-parse
  });
});
