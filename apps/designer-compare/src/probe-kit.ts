/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 107 probe kit: installed into the compare page from the browser probes
// (dev-only helper, never imported by the shipped app). It drives BOTH sides with the
// same script: `window.__H = (await import('/src/probe-kit.ts')).install()`.
// The side is read from the URL (?side=official / ?side=ours), results are stored in
// localStorage so a probe run on one side can be diffed against the other side's run.

const selectors = {
  official: {
    colorPicker: (name: string) =>
      `[aria-label="${name === 'backColor' ? 'Background Color' : 'Font Color'}"]`,
    focus: 'textarea',
  },
  ours: {
    colorPicker: (name: string) =>
      `[data-command="ribbon.${name}"] .gc-designer-color-picker-button`,
    focus: '.gc-spread-sheets[tabindex="0"]',
    swatch: '.gc-designer-color-cell',
  },
  officialSwatch: '.gc-designer-color-picker-color',
};

export function install(): any {
  const side =
    location.search.indexOf('side=official') >= 0 ? 'official' : 'ours';
  const wait = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  const H: any = { side, wait };
  H.spread = () => (window as any).__designerCompare.spread;
  H.sh = () => H.spread().getActiveSheet();
  H.focusTarget = () =>
    side === 'official'
      ? document.querySelector(selectors.official.focus)
      : document.querySelector(selectors.ours.focus);
  H.key = (k: string, m: any = {}) => {
    const t = H.focusTarget();
    if (!t) return 'no target';
    t.focus();
    const U = k.toUpperCase();
    const init: any = {
      key: k,
      code: 'Key' + U,
      keyCode: U.charCodeAt(0),
      which: U.charCodeAt(0),
      bubbles: true,
      cancelable: true,
      view: window,
      ctrlKey: !!m.ctrl,
      metaKey: !!m.meta,
      shiftKey: !!m.shift,
      altKey: !!m.alt,
    };
    t.dispatchEvent(new KeyboardEvent('keydown', init));
    t.dispatchEvent(new KeyboardEvent('keyup', init));
    return 'key ' + k;
  };
  H.clickEl = (el: any) => {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return 'no el';
    const r = el.getBoundingClientRect();
    const init: any = {
      bubbles: true,
      cancelable: true,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
      view: window,
    };
    el.dispatchEvent(new MouseEvent('mousedown', init));
    el.dispatchEvent(new MouseEvent('mouseup', init));
    el.dispatchEvent(new MouseEvent('click', init));
    return (
      'click ' +
      (el.getAttribute('aria-label') ||
        el.getAttribute('data-command') ||
        el.tagName)
    );
  };
  H.clickAt = (el: any, dx: number, dy: number) => {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return 'no el';
    const r = el.getBoundingClientRect();
    const init: any = {
      bubbles: true,
      cancelable: true,
      clientX: r.left + dx,
      clientY: r.top + dy,
      view: window,
    };
    el.dispatchEvent(new MouseEvent('mousedown', init));
    el.dispatchEvent(new MouseEvent('mouseup', init));
    el.dispatchEvent(new MouseEvent('click', init));
    return 'clicked';
  };
  H.cmd = (name: string) => H.clickEl(`[data-command="ribbon.${name}"]`);
  // Split-button caret: the trial nests it as `.gc-designer-ribbon-list-hover-item.dropdown-btn`
  // (an icon sibling `[class*=dropdown]` belongs to the MAIN half and opens nothing), ours uses
  // the same hover-item class; combos use `.gc-designer-ribbon-list-btn`.
  H.caret = (name: string) =>
    document.querySelector(
      `[data-command="ribbon.${name}"] .gc-designer-ribbon-list-hover-item[class*=dropdown]`,
    ) ||
    document.querySelector(
      `[data-command="ribbon.${name}"] [class*=list-btn]`,
    ) ||
    document.querySelector(
      `[data-command="ribbon.${name}"] [class*=list-triang]`,
    ) ||
    document.querySelector(`[data-command="ribbon.${name}"] [class*=dropdown]`);
  H.picker = (name: string) =>
    side === 'official'
      ? document.querySelector(selectors.official.colorPicker(name))
      : document.querySelector(selectors.ours.colorPicker(name));
  H.swatchSel = () =>
    side === 'official' ? selectors.officialSwatch : selectors.ours.swatch;
  H.gallery = async (name: string) => {
    const c = H.picker(name);
    if (!c) return null;
    H.clickAt(c, 3, 3);
    await wait(450);
    return document.querySelector('.gc-designer-ribbon-dropdown');
  };
  H.menu = () => {
    const c = document.querySelector('.gc-designer-ribbon-dropdown');
    if (!c) return null;
    const items: any[] = [];
    c.querySelectorAll('*').forEach((e: any) => {
      const r = e.getBoundingClientRect();
      let own = 0;
      e.childNodes.forEach((n: any) => {
        if (n.nodeType === 3 && (n.textContent || '').trim()) own = 1;
      });
      if (r.width > 0 && r.height > 0 && (own || e.getAttribute('aria-label')))
        items.push({
          txt: (e.textContent || '').trim().slice(0, 22),
          aria: e.getAttribute('aria-label') || '',
          title: e.getAttribute('title') || '',
          dc: e.getAttribute('data-command'),
          cls: (e.className || '').toString().slice(0, 40),
          x: Math.round(r.x),
          y: Math.round(r.y),
          w: Math.round(r.width),
          h: Math.round(r.height),
        });
    });
    const r = c.getBoundingClientRect();
    return {
      cls: (c.className || '').toString().slice(0, 70),
      x: Math.round(r.x),
      y: Math.round(r.y),
      w: Math.round(r.width),
      ht: Math.round(r.height),
      items,
    };
  };
  H.dismiss = async () => {
    for (
      let i = 0;
      i < 4 && document.querySelector('.gc-designer-ribbon-dropdown');
      i++
    ) {
      H.escape();
      await wait(220);
    }
    return !document.querySelector('.gc-designer-ribbon-dropdown');
  };
  H.escape = () =>
    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true,
        view: window,
      }),
    );
  H.pickText = async (text: string) => {
    const c = document.querySelector('.gc-designer-ribbon-dropdown');
    if (!c) return 'no menu';
    const list: any[] = [];
    c.querySelectorAll('*').forEach((e: any) => {
      if ((e.textContent || '').trim() === text) list.push(e);
    });
    if (!list.length) return 'no item ' + text;
    return H.clickEl(list[list.length - 1]);
  };
  H.setSel = (r: number, c: number, rows?: number, cols?: number) =>
    H.sh().setSelection(r, c, rows || 1, cols || 1);
  /* TASK 107: the sheet canvas is the largest <canvas> on the page (the first one matched is a
   * zero-size helper). Cell coordinates from `getCellRect` are canvas-local, so the page point is
   * canvasRect.left/top + rect.x/y; `hitTest` confirms the cell the point lands on. */
  H.sheetCanvas = () => {
    let best: any = null;
    document.querySelectorAll('canvas').forEach((c: any) => {
      const r = c.getBoundingClientRect();
      // >= keeps the LAST canvas of the same size: that is the interaction surface on top of the
      // sheet canvas (ours draws the sheet on `gc-sheet-canvas` and hits on `gc-selection-canvas`).
      if (!best || r.width * r.height >= best.width * best.height) best = c;
    });
    return best;
  };
  H.cellPoint = (r: number, c: number) => {
    const cv = H.sheetCanvas();
    if (!cv) return null;
    const vr = cv.getBoundingClientRect();
    const rect = H.sh().getCellRect(r, c);
    return {
      x: vr.left + rect.x + rect.width / 2,
      y: vr.top + rect.y + rect.height / 2,
    };
  };
  H.clickCell = (r: number, c: number) => {
    const cv = H.sheetCanvas();
    const p = H.cellPoint(r, c);
    if (!cv || !p) return 'no canvas';
    const init: any = {
      bubbles: true,
      cancelable: true,
      clientX: p.x,
      clientY: p.y,
      view: window,
      button: 0,
      buttons: 1,
      pointerId: 1,
    };
    cv.dispatchEvent(new PointerEvent('pointerdown', init));
    cv.dispatchEvent(new MouseEvent('mousedown', init));
    cv.dispatchEvent(new PointerEvent('pointerup', init));
    cv.dispatchEvent(new MouseEvent('mouseup', init));
    cv.dispatchEvent(new MouseEvent('click', init));
    const sel = (H.sh().getSelections() || []).map((s: any) => [
      s.row,
      s.col,
      s.rowCount,
      s.colCount,
    ]);
    return sel;
  };
  H.span = (r: number, c: number) => {
    try {
      const s = H.sh().getSpan(r, c);
      return s ? [s.row, s.col, s.rowCount, s.colCount] : null;
    } catch (e: any) {
      return 'ERR ' + e.message;
    }
  };
  H.tab = async (name: string) => {
    const el = Array.from(
      document.querySelectorAll('.gc-designer-ribbon-tab-nav-text'),
    ).find((e: any) => {
      const t = (e.textContent || '').trim();
      return t === name || t === name + name;
    });
    if (!el) return 'no tab ' + name;
    H.clickEl(el);
    await H.wait(420);
    return 'tab ' + name;
  };
  H.dlg = () => {
    const d =
      document.querySelector('.gc-designer-dialog') ||
      document.querySelector('.gc-designer-message-box');
    if (!d) return null;
    const r = (d as HTMLElement).getBoundingClientRect();
    const fields: any[] = [];
    d.querySelectorAll(
      'input,select,textarea,button,[role=button],[role=checkbox],label,span',
    ).forEach((e: any) => {
      const rect = e.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const txt = (e.textContent || '').trim().slice(0, 30);
      const label =
        e.getAttribute('aria-label') ||
        e.getAttribute('title') ||
        e.getAttribute('placeholder') ||
        '';
      if (
        !txt &&
        !label &&
        !['input', 'select', 'textarea'].includes(e.tagName.toLowerCase())
      )
        return;
      fields.push({
        tag: e.tagName,
        type: e.getAttribute('type') || '',
        txt,
        label,
        cls: (e.className || '').toString().slice(0, 34),
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        w: Math.round(rect.width),
      });
    });
    return {
      cls: (d.className || '').toString().slice(0, 60),
      title:
        d
          .querySelector('.gc-dialog-title, .gc-designer-dialog-title')
          ?.textContent?.trim() || '',
      x: Math.round(r.x),
      y: Math.round(r.y),
      w: Math.round(r.width),
      h: Math.round(r.height),
      fields: fields.slice(0, 40),
    };
  };
  H.values = (
    rows: number,
    cols: number,
    fromRow?: number,
    fromCol?: number,
  ) => {
    const out: any[] = [];
    const r0 = fromRow || 0,
      c0 = fromCol || 0;
    for (let r = r0; r < r0 + rows; r++)
      out.push(
        Array.from({ length: cols }, (_, i) => {
          const v = H.sh().getValue(r, c0 + i);
          return v === null || v === undefined ? '' : v;
        }),
      );
    return out;
  };

  H.dump = (r: number, c: number, rows?: number, cols?: number) => {
    const rng = H.sh().getRange(r, c, rows || 1, cols || 1);
    const names: Record<string, string> = {
      font: 'font',
      fs: 'fontSize',
      ff: 'fontFamily',
      fsi: 'fontStyle',
      fwt: 'fontWeight',
      fore: 'foreColor',
      back: 'backColor',
      fmt: 'formatter',
      hA: 'hAlign',
      vA: 'vAlign',
      ind: 'textIndent',
      wrap: 'wordWrap',
      dec: 'textDecoration',
      bT: 'borderTop',
      bB: 'borderBottom',
      bL: 'borderLeft',
      bR: 'borderRight',
      locked: 'locked',
    };
    const keep: Record<string, unknown> = {};
    for (const k of Object.keys(names)) {
      let v: any;
      try {
        v = (rng as any)[names[k]]();
      } catch (e: any) {
        v = 'ERR:' + e.message;
      }
      if (v === undefined || v === null) continue;
      if (typeof v === 'function') continue;
      if (v && typeof v === 'object' && v.color !== undefined)
        v = [v.color, v.style];
      keep[k] = v;
    }
    try {
      keep.val = rng.value();
    } catch {
      /* getter not available on this side */
    }
    return keep;
  };
  H.styleJSON = (r: number, c: number) => {
    try {
      const s = H.sh().getStyle(r, c);
      return s ? JSON.stringify(s) : null;
    } catch (e: any) {
      return 'ERR ' + e.message;
    }
  };
  H.spans = () => {
    try {
      return (H.sh().getSpans(0, 0, 200, 20) || []).map((s: any) => [
        s.row,
        s.col,
        s.rowCount,
        s.colCount,
      ]);
    } catch (e: any) {
      return 'ERR ' + e.message;
    }
  };
  H.save = (key: string, val: unknown) => {
    localStorage.setItem(key, JSON.stringify(val));
    return key;
  };
  H.load = (key: string) => {
    const s = localStorage.getItem(key);
    return s ? JSON.parse(s) : null;
  };
  H.diff = (aKey: string, bKey: string) => {
    const A = H.load(aKey) || {},
      B = H.load(bKey) || {};
    const out: string[] = [];
    const labels = Array.from(new Set([...Object.keys(A), ...Object.keys(B)]));
    for (const l of labels) {
      const a = A[l],
        b = B[l];
      if (JSON.stringify(a) === JSON.stringify(b)) continue;
      if (typeof a === 'object' && a && typeof b === 'object' && b) {
        const keys = Array.from(
          new Set([...Object.keys(a), ...Object.keys(b)]),
        );
        for (const k of keys) {
          const x = JSON.stringify((a as any)[k]),
            y = JSON.stringify((b as any)[k]);
          if (x !== y) out.push(`${l}.${k}: official=${x} ours=${y}`);
        }
      } else
        out.push(
          `${l}: official=${JSON.stringify(a)} ours=${JSON.stringify(b)}`,
        );
    }
    return out;
  };
  /* ---- TASK 114: Italian keyboard / culture battery (identical script on both sides) ---- */
  const mkKey = (type: string, k: string, m: any, el: any, keyCode: number) => {
    const init: any = {
      key: k,
      code: m.code ?? 'Key' + k.toUpperCase(),
      keyCode,
      which: keyCode,
      bubbles: true,
      cancelable: true,
      view: window,
      ctrlKey: !!m.ctrl,
      metaKey: !!m.meta,
      shiftKey: !!m.shift,
      altKey: !!m.alt,
    };
    const event = new KeyboardEvent(type, init);
    if (m.charCode)
      Object.defineProperty(event, 'charCode', { get: () => m.charCode });
    el.dispatchEvent(event);
    return event;
  };
  // Full browser trio keydown -> keypress -> keyup on the focus target; returns what the
  // page did with it (defaultPrevented, editor state). `target` may override the element.
  H.press = (k: string, m: any = {}) => {
    const el = m.target ?? H.focusTarget();
    if (!el) return 'no target';
    el.focus?.();
    const keyCode =
      m.keyCode ?? (k.length === 1 ? k.toUpperCase().charCodeAt(0) : 0);
    const down = mkKey('keydown', k, { ...m, code: m.code }, el, keyCode);
    let pressed: KeyboardEvent | undefined;
    if (k.length === 1 && (!m.ctrl || m.alt))
      pressed = mkKey('keypress', k, { ...m, code: m.code }, el, keyCode);
    mkKey('keyup', k, { ...m, code: m.code }, el, keyCode);
    return {
      downPrevented: down.defaultPrevented,
      pressPrevented: pressed ? pressed.defaultPrevented : null,
      active: document.activeElement?.tagName,
      editing: H.isEditing(),
    };
  };
  // AltGr on Windows: ctrlKey+altKey, physical key `keyCode`, producing character `char`.
  H.altGr = (char: string, keyCode: number, code: string, m: any = {}) =>
    H.press(char, { ...m, ctrl: true, alt: true, keyCode, code });
  // A completed dead-key/IME composition on the element that currently owns the focus.
  H.compose = (data: string, target?: any) => {
    const el = target ?? document.activeElement ?? H.focusTarget();
    el.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true, data: '' }),
    );
    if (data) {
      el.dispatchEvent(
        new CompositionEvent('compositionupdate', {
          bubbles: true,
          data: data.slice(0, 1),
        }),
      );
      el.dispatchEvent(
        new CompositionEvent('compositionend', { bubbles: true, data }),
      );
    } else
      el.dispatchEvent(
        new CompositionEvent('compositionend', { bubbles: true, data: '' }),
      );
    return {
      active: document.activeElement?.tagName,
      editing: H.isEditing(),
      editorText: H.editorText(),
    };
  };
  H.isEditing = () => {
    try {
      return !!H.sh().isEditing();
    } catch (e: any) {
      return 'ERR ' + e.message;
    }
  };
  H.editorEl = () =>
    document.querySelector('textarea.gc-cell-editor, input.gc-cell-editor') ||
    document.activeElement;
  H.editorText = () => {
    const el: any = H.editorEl();
    return el ? (el.value ?? el.textContent) : null;
  };
  // "Type" a full string into a cell like a user would: start the edit with a real first
  // keystroke, then fill the editor (untrusted keypress inserts nothing) and commit.
  H.typeCell = async (
    r: number,
    c: number,
    text: string,
    firstKey?: string,
  ) => {
    H.clickCell(r, c);
    await wait(60);
    H.press(firstKey ?? text.slice(0, 1));
    await wait(80);
    const el: any = H.editorEl();
    if (!el || !H.isEditing())
      return { started: false, editing: H.isEditing() };
    if ('value' in el) el.value = text;
    else el.textContent = text;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(40);
    const before = H.editorText();
    mkKey('keydown', 'Enter', {}, el, 13);
    mkKey('keyup', 'Enter', {}, el, 13);
    await wait(120);
    const sh = H.sh();
    return {
      started: true,
      editorBeforeEnter: before,
      value:
        sh.getValue(r, c) instanceof Date
          ? 'DATE:' + sh.getValue(r, c).toISOString()
          : sh.getValue(r, c),
      text: sh.getText(r, c),
      stillEditing: H.isEditing(),
    };
  };
  // Press the keypad point key while the cell editor is open; the answer to whether the page
  // intercepts it is `downPrevented` (plus the editor text when the page inserts itself).
  H.numpadDot = async () => {
    const el: any = H.editorEl();
    const res = H.press('Decimal', {
      keyCode: 110,
      code: 'NumpadDecimal',
      target: el ?? undefined,
    });
    await wait(40);
    return { ...res, editorText: H.editorText() };
  };
  H.formulaBar = () =>
    document.querySelector(
      '.gc-formula-bar-input, .sheetsmith-formula-input, .gc-designer-formula-bar textarea, .gc-designer-formula-bar input, [class*=formula] textarea, [class*=formula] input',
    );
  (window as any).__H = H;
  return H;
}
