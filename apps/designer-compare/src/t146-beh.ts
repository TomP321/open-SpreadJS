/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 dev-only behavior battery: for each dialog, drive a representative fill through the
// SAME steps on both sides (DOM clicks / native input events), press OK, then compare the
// normalized workbook state captured by t146-batt.wbState(). A second pass presses Cancel after
// the same fill: the workbook must stay untouched on both sides. All selectors are text/aria
// based so one script runs unchanged against both implementations.

import {
  openDialog,
  openPageSetup,
  closeDialog,
  snapshot,
  wbState,
} from './t146-batt.js';

const wait = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms));
const dsn = (): any => (window as any).__designerCompare.designer;

const clickAt = (el: HTMLElement): void => {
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
};

const findVisibleText = (text: string): HTMLElement | undefined =>
  Array.from(
    document.querySelectorAll(
      'button,span,div,label,[role=button],[role=radio],[role=checkbox],li,a',
    ),
  ).find((e) => {
    const own = Array.from(e.childNodes).some(
      (n: any) => n.nodeType === 3 && (n.textContent || '').trim() === text,
    );
    if (!own) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }) as HTMLElement | undefined;

/** Click the first visible element whose own trimmed text equals `text`. */
export async function clickText(text: string): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const el = findVisibleText(text);
    if (el) {
      clickAt(el);
      await wait(300);
      return 'click ' + text;
    }
    await wait(400);
  }
  return 'no el ' + text;
}

/** Open a combo box (by its accessible name) and click an option in the popup list. */
export async function pickCombo(
  label: string,
  option: string,
): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const roots = Array.from(
      document.querySelectorAll(
        '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box, .gc-popup-gc-dialog1',
      ),
    ).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const combos = roots
      .flatMap(
        (root) =>
          Array.from(
            root.querySelectorAll(
              '[role=combobox],[type=combobox],button,[role=button]',
            ),
          ) as HTMLElement[],
      )
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 0 &&
          (e.getAttribute('aria-label') === label ||
            (e.getAttribute('title') || '') === label)
        );
      });
    if (combos.length) {
      clickAt(combos[0]);
      await wait(600);
      const res = await clickText(option);
      if (!res.startsWith('no el')) return 'combo ' + label + ' -> ' + res;
    }
    await wait(500);
  }
  return 'no combo ' + label;
}

/** Set the value of a field found by aria-label (first matching candidate) and fire input events. */
export async function typeInto(
  labels: string | string[],
  value: string,
): Promise<string> {
  const wanted = Array.isArray(labels) ? labels : [labels];
  for (let round = 0; round < 4; round++) {
    const scope =
      Array.from(
        document.querySelectorAll(
          '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box, .gc-popup-gc-dialog1',
        ),
      ).filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      })[0] || document.body;
    const fields = Array.from(scope.querySelectorAll('input,textarea')) as (
      HTMLInputElement | HTMLTextAreaElement
    )[];
    const el =
      fields.find((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 0 && wanted.includes(e.getAttribute('aria-label') || '')
        );
      }) ||
      fields.find((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 0 &&
          wanted.some(
            (w) =>
              (e.closest('label,legend,div')?.textContent || '').trim() === w,
          )
        );
      }) ||
      // TASK 146 probe: the trial's Data Validation min/max inputs carry a generic aria-label; find
      // them by the visible caption (same row on our side, directly below the caption row on the
      // trial — probe `.probe/t146/probe-dvgeom.json`: caption div y=465, input y=488).
      (() => {
        for (const w of wanted) {
          const cap = Array.from(
            scope.querySelectorAll('span,div,label,p,td'),
          ).find(
            (e) =>
              (e.textContent || '').trim() === w &&
              e.getBoundingClientRect().width > 0 &&
              !e.querySelector('input,textarea'),
          );
          if (!cap) continue;
          const lr = cap.getBoundingClientRect();
          const near = fields
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return (
                r.width > 0 &&
                r.height > 0 &&
                ((Math.abs(r.top - lr.top) < 14 &&
                  r.left > lr.right - 30 &&
                  r.left - lr.right < 300) ||
                  (r.top >= lr.top &&
                    r.top - lr.bottom < 45 &&
                    r.left >= lr.left - 20 &&
                    r.left < lr.right))
              );
            })
            .sort(
              (a, b) =>
                a.getBoundingClientRect().left - b.getBoundingClientRect().left,
            )[0];
          if (near) return near;
        }
        return undefined;
      })();
    if (el) {
      el.focus();
      const proto =
        el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) setter.call(el, value);
      else (el as any).value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      await wait(250);
      return 'type ' + wanted[0] + '=' + value;
    }
    await wait(500);
  }
  return 'no field ' + wanted[0];
}

/** Type into the visible content comment composer (thread card editor).
 *  TASK 146 probe: the trial's thread card is a custom element tree (`sjs-threaded-comment` →
 *  shadow `SJS-CONTENT-BLOCKS-EDITOR` → `.editor-input`); ours renders in the light DOM. Walk
 *  shadow roots, skip the formula bar. */
function walkShadow(
  root: Document | ShadowRoot,
  selector: string,
): HTMLElement[] {
  const out = Array.from(root.querySelectorAll(selector)) as HTMLElement[];
  for (const e of Array.from(root.querySelectorAll('*'))) {
    const sr = (e as any).shadowRoot as ShadowRoot | undefined;
    if (sr) out.push(...walkShadow(sr, selector));
  }
  return out;
}

export async function typeComposer(value: string): Promise<string> {
  const editables = walkShadow(document, '[contenteditable=true]').filter(
    (e) => {
      const r = e.getBoundingClientRect();
      return r.width > 60 && !String(e.className || '').includes('formula-bar');
    },
  );
  const el =
    editables.find((e) => String(e.className || '').includes('editor-input')) ||
    editables[0];
  if (!el) return 'no composer';
  el.focus();
  el.textContent = value;
  el.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await wait(250);
  return 'composer=' + value;
}

/** Click the thread card's Post button (shadow `.post-button` on the trial, `.os-thread-post` with us). */
export async function clickComposerPost(): Promise<string> {
  const btn = walkShadow(document, '.post-button, .os-thread-post').find(
    (e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0;
    },
  );
  if (!btn) return 'no post button';
  clickAt(btn);
  await wait(500);
  return 'click Post';
}

/** Move the model/selection through the public API (same call on both sides).
 *  TASK 146 probe: the trial silently ignores `setActiveSheet(sheetObject)` in this page —
 *  `setActiveSheetIndex` switches reliably on both sides. */
export function goToSheet(
  name: string,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): string {
  const wb = dsn().getWorkbook();
  wb.setActiveSheetIndex(wb.getSheetTabIndex(name));
  const sh = wb.getActiveSheet();
  sh.setActiveCell(row, col);
  sh.setSelection(row, col, rowCount, colCount);
  return 'sheet ' + name;
}

/* ---------------- the cases: open -> fill (OK/Cancel added by the runner) ---------------- */

export interface BehCase {
  name: string;
  fill: () => Promise<string[]>;
}

export const BEHAVIOR: Record<string, BehCase> = {
  insertCells: {
    name: 'insertCells',
    fill: async () => {
      openDialog('insertCells');
      await clickText('Entire row');
      return ['Entire row'];
    },
  },
  deleteCells: {
    name: 'deleteCells',
    fill: async () => {
      openDialog('deleteCells');
      await clickText('Entire column');
      return ['Entire column'];
    },
  },
  rowHeight: {
    name: 'rowHeight',
    fill: async () => {
      openDialog('rowHeight');
      return [await typeInto('Row height:', '30')];
    },
  },
  columnWidth: {
    name: 'columnWidth',
    fill: async () => {
      openDialog('columnWidth');
      return [await typeInto('Column width:', '40')];
    },
  },
  defaultRowHeight: {
    name: 'defaultRowHeight',
    fill: async () => {
      openDialog('defaultRowHeight');
      return [await typeInto(['Standard row height:', 'Row height:'], '22')];
    },
  },
  formatCellsNumber: {
    name: 'formatCellsNumber',
    fill: async () => {
      openDialog('formatCells');
      await clickText('Currency');
      return ['Currency'];
    },
  },
  formatCellsAlignment: {
    name: 'formatCellsAlignment',
    fill: async () => {
      openDialog('formatCells');
      await clickText('Alignment');
      await clickText('Wrap text');
      return ['Wrap text'];
    },
  },
  customSortData: {
    name: 'customSortData',
    fill: async () => {
      openDialog('customSortData');
      const a = await clickText('My data has headers');
      const b = await pickCombo('SortOrder', 'Z to A');
      return [a, b];
    },
  },
  replace: {
    name: 'replace',
    fill: async () => {
      goToSheet('Data', 0, 0, 5, 3);
      openDialog('replace');
      const a = await typeInto('Find what:', 'West');
      const b = await typeInto('Replace with:', 'Ovest');
      const c = await clickText('Replace All');
      return [a, b, c];
    },
  },
  goto: {
    name: 'goto',
    fill: async () => {
      openDialog('goto');
      return [await typeInto(['Reference:', 'Reference'], 'C3')];
    },
  },
  gotoSpecial: {
    name: 'gotoSpecial',
    fill: async () => {
      openDialog('gotoSpecial');
      return [await clickText('Constants')];
    },
  },
  highlightCellsRulesGreaterThan: {
    name: 'highlightCellsRulesGreaterThan',
    fill: async () => {
      openDialog('highlightCellsRulesGreaterThan');
      return [await typeInto('Greater Than', '100')];
    },
  },
  dataValidation: {
    name: 'dataValidation',
    fill: async () => {
      openDialog('dataValidation');
      const a = await pickCombo('Allow:', 'Whole number');
      const b = await typeInto('Minimum:', '1');
      const c = await typeInto('Maximum:', '10');
      return [a, b, c];
    },
  },
  defineName: {
    name: 'defineName',
    fill: async () => {
      openDialog('defineName');
      const a = await typeInto(['Name:', 'Name'], 'Total');
      const b = await typeInto(
        ['New Name - Refer to:', 'Refers to:', 'Refer to:'],
        '=$B$2:$C$5',
      );
      return [a, b];
    },
  },
  insertHyperLink: {
    name: 'insertHyperLink',
    fill: async () => {
      openDialog('insertHyperLink');
      return [await typeInto('Address:', 'https://example.com')];
    },
  },
  insertTable: {
    name: 'insertTable',
    fill: async () => {
      openDialog('insertTable');
      return [await typeInto(['Range', 'Create Table'], 'A1:C5')];
    },
  },
  protectSheet: {
    name: 'protectSheet',
    fill: async () => {
      openDialog('protectSheet');
      return [
        await typeInto(
          ['Password to unprotect sheet (optional)', 'Password:'],
          'secret',
        ),
      ];
    },
  },
  removeDuplicates: {
    name: 'removeDuplicates',
    fill: async () => {
      goToSheet('Dup', 0, 0, 6, 2);
      openDialog('removeDuplicates');
      return [await clickText('City')];
    },
  },
  NewThreadedComment: {
    name: 'NewThreadedComment',
    fill: async () => {
      openDialog('NewThreadedComment');
      const a = await typeComposer('hello');
      const b = await clickComposerPost();
      return [a, b];
    },
  },
  openPasteSpecialDialog: {
    name: 'openPasteSpecialDialog',
    fill: async () => {
      const h =
        (window as any).__H || (await import('./probe-kit.js')).install();
      h.clickCell(2, 1);
      await wait(250);
      h.key('c', { ctrl: true });
      await wait(400);
      openDialog('openPasteSpecialDialog');
      await clickText('Values');
      return [await clickText('Add')];
    },
  },
  __pageSetup: {
    name: '__pageSetup',
    fill: async () => {
      await openPageSetup();
      return [await typeInto('% normal size', '50')];
    },
  },
};

/** Flatten a before→after state diff into [path, from, to] rows (per side, same baseline). */
function flattenDiff(
  a: any,
  b: any,
  path = '',
  out: any[] = [],
  depth = 0,
): any[] {
  if (depth > 12) {
    if (JSON.stringify(a) !== JSON.stringify(b))
      out.push([path, JSON.stringify(a), JSON.stringify(b)]);
    return out;
  }
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  const oa = a !== null && typeof a === 'object' && !Array.isArray(a);
  const ob = b !== null && typeof b === 'object' && !Array.isArray(b);
  if (oa && ob) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
      flattenDiff(a?.[k], b?.[k], `${path}.${k}`, out, depth + 1);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    a.forEach((v, i) => flattenDiff(v, b[i], `${path}[${i}]`, out, depth + 1));
    return out;
  }
  out.push([path, JSON.stringify(a), JSON.stringify(b)]);
  return out;
}

/** Run one case's fill, press OK or Cancel, and capture the workbook state. */
export async function runBehCase(
  name: string,
  button: 'ok' | 'cancel',
): Promise<any> {
  const beh = BEHAVIOR[name];
  /* TASK 146: `fromJSON` materialises the sheet's default data node on the first render tick
   * (TASK 139 behaviour); capture `before` only after the state has settled, else every case
   * reports the same harmless `null -> {...defaultDataNode}` change on the faster side. */
  let before = wbState();
  for (let round = 0; round < 10; round++) {
    await wait(400);
    const again = wbState();
    if (JSON.stringify(again) === JSON.stringify(before)) break;
    before = again;
  }
  const steps = await beh.fill();
  const snap = snapshot();
  const closeRes = closeDialog(button);
  await wait(900);
  const after = wbState();
  const changes = flattenDiff(before, after);
  const leftoverSnap = snapshot();
  const leftoverText = leftoverSnap
    ? (leftoverSnap.lines || []).join(' | ').slice(0, 240)
    : null;
  return {
    name,
    steps,
    changes,
    hadDialog: !!snap,
    snapTitle: snap ? snap.title : null,
    closeRes,
    leftover: leftoverSnap !== null,
    leftoverText,
    changed: changes.length > 0,
    after,
  };
}
