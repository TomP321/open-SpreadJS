/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 149 dev-only dialog battery: for the priority dialogs, EVERY option of EVERY tab is
// exercised on both sides (?side=official / ?side=ours) the way a user touches it (DOM clicks /
// typed values). Each cycle = seed() a fresh workbook -> open dialog -> apply ONE option ->
// probe the live dialog state (control values/checked/disabled + visible text lines) -> press
// OK or Cancel -> capture the normalized workbook change-set + leftover dialog (validation
// message, kept-open). Same script on both sides; results are diffed per cycle.
// Built on top of the TASK 146 battery helpers (t146-batt / t146-beh).

import {
  openDialog,
  closeDialog,
  snapshot,
  struct,
  clickTab,
  seed,
  wbState,
  openPageSetup,
} from './t146-batt.js';
import { clickText, typeInto } from './t146-beh.js';
// Use the dialog-scoped combo picker everywhere (probe16 verified; the t146-beh pickCombo's
// broader element set raced with dialog re-renders on our side).
const pickCombo = pickComboIn;

const wait = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms));

/* ---------- probes ---------- */

/** Compact live-dialog state: control name -> [kind, val/checked, disabled?] + visible lines. */
export function probe(): any {
  const snap = snapshot();
  if (!snap) return null;
  const controls: Record<string, any> = {};
  for (const c of snap.controls) {
    if (/close|ok|cancel/i.test(c.name || '')) continue;
    const checked =
      c.checked === true || c.checked === 'true'
        ? true
        : c.checked === false || c.checked === 'false'
          ? false
          : undefined;
    controls[`${c.type}:${(c.name || c.txt || '?').trim()}`] = {
      v: checked !== undefined ? checked : c.val,
      d: c.disabled || undefined,
    };
  }
  return {
    title: snap.title,
    tabs: snap.tabs.map((t: any) => `${t.txt}${t.selected ? '*' : ''}`),
    controls,
    lines: snap.lines,
  };
}

function newLines(before: string[] | undefined, after: string[]): string[] {
  const b = new Set(before || []);
  return after.filter((l) => !b.has(l));
}

/* ---------- exercise cycles ---------- */

export interface Option {
  key: string;
  steps: () => Promise<string[]>;
}
export interface ExCase {
  name: string;
  open: () => Promise<any>;
  options: Option[];
  single?: boolean;
}

async function settle(): Promise<any> {
  let before = wbState();
  for (let round = 0; round < 10; round++) {
    await wait(400);
    const again = wbState();
    if (JSON.stringify(again) === JSON.stringify(before)) break;
    before = again;
  }
  return before;
}

/** All currently visible dialog/message-box roots (title + lines) — the leftover state. */
export function dialogStack(): any[] {
  const roots = Array.from(
    document.querySelectorAll(
      '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box, .gc-popup-gc-dialog1',
    ),
  ) as HTMLElement[];
  return roots
    .filter((d) => {
      const r = d.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    })
    .map((d) => {
      const title =
        d
          .querySelector(
            '.gc-dialog-title, .gc-designer-dialog-title, .gcv-title-bar span',
          )
          ?.textContent?.trim() || '';
      const lines = (d.innerText || '')
        .split('\n')
        .map((x: string) => x.trim())
        .filter((x: string) => x && x.length < 90);
      return { title, lines: lines.slice(0, 40) };
    });
}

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

/** One exercise cycle: fresh seed -> fill one option -> probe -> OK/Cancel -> diff. */
export async function runCycle(
  caseName: string,
  optionKey: string,
  button: 'ok' | 'cancel',
): Promise<any> {
  const c = EXERCISE[caseName];
  const opt = c.options.find((o) => o.key === optionKey);
  seed(c.single);
  const before = await settle();
  await c.open();
  // stabilization: the dialog's initial render + initialTab re-render must settle before the
  // first DOM action, else early updates race with a state re-initialisation (probe15/16 diff).
  await wait(1200);
  const steps: string[] = [];
  let probeBefore = probe();
  const stepProbes: any[] = [{ at: 'open', probe: probeBefore }];
  if (opt) {
    const r = await opt.steps();
    steps.push(...r);
    const after = probe();
    stepProbes.push({
      at: 'filled',
      probe: after,
      msg: newLines(probeBefore?.lines, after?.lines || []),
    });
    probeBefore = after;
  }
  const hadDialog = !!snapshot();
  const closeRes = closeDialog(button);
  await wait(900);
  const after = wbState();
  const changes = flattenDiff(before, after);
  const out: any = {
    case: caseName,
    option: optionKey,
    steps,
    hadDialog,
    closeRes,
    changes,
    changed: changes.length > 0,
    leftover: dialogStack(),
  };
  // a validation dialog/message box left open: dismiss it (message boxes answer to Escape or OK)
  // so the next cycle starts clean — repeat until nothing visible remains.
  for (let round = 0; round < 5 && dialogStack().length; round++) {
    closeDialog('cancel');
    await wait(350);
    if (!dialogStack().length) break;
    const msg = Array.from(
      document.querySelectorAll(
        '.gc-designer-message-box, .gcv-message-box, .gc-messagebox',
      ),
    ).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    })[0];
    if (msg) {
      const btn = Array.from(msg.querySelectorAll('button,[role=button]')).find(
        (e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0;
        },
      ) as HTMLElement | undefined;
      if (btn) {
        const br = btn.getBoundingClientRect();
        const init: any = {
          bubbles: true,
          cancelable: true,
          clientX: br.left + br.width / 2,
          clientY: br.top + br.height / 2,
          view: window,
        };
        btn.dispatchEvent(new MouseEvent('mousedown', init));
        btn.dispatchEvent(new MouseEvent('mouseup', init));
        btn.dispatchEvent(new MouseEvent('click', init));
        await wait(350);
      }
    }
    if (dialogStack().length) {
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          keyCode: 27,
          bubbles: true,
          cancelable: true,
          view: window,
        }),
      );
      await wait(400);
    }
  }
  return out;
}

/* ---------- tab walk (structure enumeration over ALL tabs, not just the first) ---------- */

export async function walkAllTabs(): Promise<any[]> {
  const out: any[] = [];
  const snap = snapshot();
  if (!snap) return out;
  const caps = snap.tabs.map((t: any) => t.txt);
  for (const cap of caps.length ? caps : ['(single)']) {
    if (caps.length) {
      clickTab(cap);
      await wait(450);
    }
    const s = struct(snapshot());
    const lines = s ? s.lines : [];
    out.push({ tab: cap, snap: s, lines });
  }
  return out;
}

/** walkAllTabs + enumerate every visible combobox's option list per tab (open/close on the spot). */
export async function walkAllTabsAndCombos(): Promise<any[]> {
  const out: any[] = [];
  const snap = snapshot();
  if (!snap) return out;
  const caps = snap.tabs.map((t: any) => t.txt);
  for (const cap of caps.length ? caps : ['(single)']) {
    if (caps.length) {
      clickTab(cap);
      await wait(450);
    }
    const s = struct(snapshot());
    const comboLists: any[] = [];
    const labels = (s?.controls || [])
      .filter((c: any) => c.type === 'combobox')
      .map((c: any) => c.name);
    for (const lb of labels)
      comboLists.push({ tab: cap, label: lb, options: await listCombo(lb) });
    out.push({ tab: cap, snap: s, comboLists });
  }
  return out;
}

/** Enumerate the option list of a combo box by opening it (returns option texts; leaves it closed). */
export async function listCombo(label: string): Promise<string[]> {
  let combos: HTMLElement[] = [];
  let roots: HTMLElement[] = [];
  // TASK 149: the trial re-renders this dialog's combos after listing the workbook sheets — retry the lookup.
  for (let attempt = 0; attempt < 4; attempt++) {
    roots = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box, .gc-popup-gc-dialog1',
      ),
    ).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    combos = roots
      .flatMap(
        (root) =>
          Array.from(
            root.querySelectorAll('[role=combobox],[type=combobox]'),
          ) as HTMLElement[],
      )
      // TASK 149: the trial's cf-manage combo aria ends with a trailing space — compare trimmed on BOTH sides.
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 0 &&
          (String(e.getAttribute('aria-label') || '').trim() === label.trim() ||
            (e.getAttribute('title') || '') === label)
        );
      });
    if (combos.length) break;
    await wait(400);
  }
  if (!combos.length) return ['<no combo ' + label + '>'];
  const r = combos[0].getBoundingClientRect();
  const init: any = {
    bubbles: true,
    cancelable: true,
    clientX: r.left + r.width / 2,
    clientY: r.top + r.height / 2,
    view: window,
  };
  const seen = new Set<string>();
  for (const root of roots)
    for (const o of Array.from(root.querySelectorAll('[role=option]')))
      seen.add((o.textContent || '').trim());
  combos[0].dispatchEvent(new MouseEvent('mousedown', init));
  combos[0].dispatchEvent(new MouseEvent('mouseup', init));
  combos[0].dispatchEvent(new MouseEvent('click', init));
  await wait(700);
  const opts: string[] = [];
  for (const e of Array.from(
    document.querySelectorAll(
      '[role=option], [role=listbox] li, .gc-custom-select-option, .gc-listbox-item',
    ),
  ) as HTMLElement[]) {
    const rr = e.getBoundingClientRect();
    if (!rr.width || !rr.height) continue;
    const t = (e.textContent || '').trim();
    if (t && !seen.has(t)) opts.push(t);
  }
  // close the popup WITHOUT Escape (on our side Escape closes the whole dialog): click the combo
  // again (both sides toggle) and, if options are still open, click a neutral control (the title).
  const stillOpen = () =>
    Array.from(
      document.querySelectorAll('[role=option], .gc-custom-select-option'),
    ).some((e) => {
      const rr = e.getBoundingClientRect();
      return rr.width > 0 && rr.height > 0;
    });
  if (stillOpen()) {
    combos[0].dispatchEvent(new MouseEvent('mousedown', init));
    combos[0].dispatchEvent(new MouseEvent('mouseup', init));
    combos[0].dispatchEvent(new MouseEvent('click', init));
    await wait(400);
  }
  if (stillOpen()) {
    const title =
      roots[0] &&
      roots[0].querySelector(
        '.gc-dialog-title, .gc-designer-dialog-title, .gcv-title-bar span',
      );
    if (title) {
      const tr = title.getBoundingClientRect();
      const ti: any = {
        bubbles: true,
        cancelable: true,
        clientX: tr.left + 8,
        clientY: tr.top + tr.height / 2,
        view: window,
      };
      title.dispatchEvent(new MouseEvent('mousedown', ti));
      title.dispatchEvent(new MouseEvent('mouseup', ti));
      title.dispatchEvent(new MouseEvent('click', ti));
      await wait(400);
    }
  }
  return opts;
}

/** Battery combo pick, dialog-scoped: open the combo (role=combobox with this aria-label),
 *  wait for the list to render, then click the option (verified sequence, probe16).
 *  TASK 149 (ex/fc-fill pattern-style, official): the trial's `gc-designer-combo-container`
 *  ignores clicks on the field body — its dropdown BUTTON (same accessible name) opens the
 *  list; try the field first, then the arrow. */
export async function pickComboIn(
  label: string,
  option: string,
): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const roots = Array.from(
      document.querySelectorAll('.gc-designer-dialog, .gcv-dialog'),
    ).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const pick = (selector: string) =>
      roots
        .flatMap(
          (root) =>
            Array.from(root.querySelectorAll(selector)) as HTMLElement[],
        )
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.width > 0 && (e.getAttribute('aria-label') || '').trim() === label
          );
        });
    const targets: HTMLElement[] = [
      ...pick('[role=combobox]'),
      ...pick('[role=button]'),
    ];
    for (const el of targets) {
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
      await wait(700);
      const opts = Array.from(
        document.querySelectorAll('[role=option]'),
      ).filter((e) => {
        const rr = e.getBoundingClientRect();
        return (
          rr.width > 0 &&
          rr.height > 0 &&
          (e.textContent || '').trim() === option
        );
      }) as HTMLElement[];
      if (opts.length) {
        const or = opts[0].getBoundingClientRect();
        const oi: any = {
          bubbles: true,
          cancelable: true,
          clientX: or.left + or.width / 2,
          clientY: or.top + or.height / 2,
          view: window,
        };
        opts[0].dispatchEvent(new MouseEvent('mousedown', oi));
        opts[0].dispatchEvent(new MouseEvent('mouseup', oi));
        opts[0].dispatchEvent(new MouseEvent('click', oi));
        await wait(700);
        return 'combo2 ' + label + ' -> ' + option;
      }
    }
    await wait(300);
  }
  return 'no combo2 ' + label + '/' + option;
}

/** Click the nth visible [role=option] element whose own text equals `text` (category/negative
 *  lists — avoids the collision with same-named dialog TABS). */
export async function clickOption(text: string, nth = 0): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const els = Array.from(document.querySelectorAll('[role=option]')).filter(
      (e) => {
        const r = e.getBoundingClientRect();
        const own =
          Array.from(e.querySelectorAll('*')).some(
            (n) => (n.textContent || '').trim() === text,
          ) || (e.textContent || '').trim() === text;
        return r.width > 0 && own;
      },
    ) as HTMLElement[];
    const el = els[nth];
    if (el) {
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
      await wait(350);
      return 'option ' + text + (nth ? '#' + nth : '');
    }
    await wait(400);
  }
  return 'no option ' + text + (nth ? '#' + nth : '');
}

/** Click a visible control by its accessible name (aria-label), like the trial's image-only
 *  radio/checkbox controls (Format Cells Border styles, Find options checkboxes). Falls back to
 *  a LABEL/BUTTON whose own text equals the name. */
export async function clickAria(label: string): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const els = Array.from(
      document.querySelectorAll(
        '[aria-label],[role=radio],[role=checkbox],label,button,[role=button]',
      ),
    ) as HTMLElement[];
    const el = els.find((e) => {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      if ((e.getAttribute('aria-label') || '').trim() === label) return true;
      const own = Array.from(e.childNodes).some(
        (n: any) => n.nodeType === 3 && (n.textContent || '').trim() === label,
      );
      return (
        own &&
        (e.tagName === 'LABEL' ||
          e.tagName === 'BUTTON' ||
          e.getAttribute('role') === 'button')
      );
    });
    if (el) {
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
      await wait(350);
      return 'aria ' + label;
    }
    await wait(400);
  }
  return 'no aria ' + label;
}

/** Click the nth visible option row inside an open `[role=listbox]` popup (swatch-only lists
 *  like Format Cells Fill > Pattern Style, where rows carry no text on either side). */
export async function clickListboxOption(nth: number): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const opts = Array.from(
      document.querySelectorAll(
        '[role=listbox] [role=option], [role=listbox] li',
      ),
    ).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }) as HTMLElement[];
    const el = opts[nth];
    if (el) {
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
      await wait(350);
      return 'listbox-option #' + nth;
    }
    await wait(400);
  }
  return 'no listbox option #' + nth;
}

/** Click the nth visible option inside the OPEN `[role=listbox]` whose aria-label matches `label`
 *  (the trial's Fill tab keeps a "Background Color:" listbox open, so a plain clickListboxOption
 *  would hit that grid first — TASK 149 ex/fc-fill pattern-gray125 asymmetry). */
export async function clickListboxIn(
  label: string,
  nth: number,
): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const box = (
      Array.from(document.querySelectorAll('[role=listbox]')) as HTMLElement[]
    ).find(
      (l) =>
        (l.getAttribute('aria-label') || '').trim() === label &&
        l.getBoundingClientRect().width > 0,
    );
    const opts = box
      ? (
          Array.from(box.querySelectorAll('[role=option],li')) as HTMLElement[]
        ).filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        })
      : [];
    const el = opts[nth];
    if (el) {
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
      await wait(350);
      return `listbox(${label}) #${nth}`;
    }
    await wait(400);
  }
  return `no listbox ${label} #${nth}`;
}

/* ---------- combo helper for combos the trial leaves unnamed (no aria-label) ---------- */

export async function pickAnyCombo(option: string): Promise<string> {
  const roots = Array.from(
    document.querySelectorAll('.gc-designer-dialog, .gcv-dialog'),
  ).filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const combos = roots
    .flatMap(
      (root) =>
        Array.from(root.querySelectorAll('[role=combobox]')) as HTMLElement[],
    )
    .filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0;
    });
  for (const el of combos) {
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
    await wait(600);
    const res = await clickText(option);
    if (!res.startsWith('no el')) return 'combo-> ' + res;
  }
  return 'no combo for ' + option;
}

/** Type into the nth visible input whose trimmed aria-label equals `label` (the trial names both
 *  "Between" quick-rule value inputs "Between" — probe ex/cf-between pair). */
export async function typeNth(
  label: string,
  value: string,
  nth: number,
): Promise<string> {
  for (let round = 0; round < 4; round++) {
    const roots = Array.from(
      document.querySelectorAll('.gc-designer-dialog, .gcv-dialog'),
    ).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const fields = roots
      .flatMap(
        (root) =>
          Array.from(root.querySelectorAll('input,textarea')) as (
            HTMLInputElement | HTMLTextAreaElement
          )[],
      )
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 0 && (e.getAttribute('aria-label') || '').trim() === label
        );
      });
    const el = fields[nth];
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
      return 'type ' + label + '#' + nth + '=' + value;
    }
    await wait(400);
  }
  return 'no field ' + label + '#' + nth;
}

/* ---------- the exercise cases (every option of every tab of the priority dialogs) ---------- */

/** Wait until a dialog is visible, then click its tab, retrying (dialog render is async). */
async function clickTabWait(caption: string): Promise<any> {
  for (let round = 0; round < 8; round++) {
    if (snapshot()) {
      const r = clickTab(caption);
      if (r === 'tab ' + caption) {
        await wait(300);
        return r;
      }
    }
    await wait(400);
  }
  return 'no tab ' + caption;
}

const fcTab = async (tab: string): Promise<any> => {
  const r = openDialog('formatCells');
  return clickTabWait(tab) || r;
};

const opt = (key: string, fn: () => Promise<string>): Option => ({
  key,
  steps: async () => [await fn()],
});

export const EXERCISE: Record<string, ExCase> = {
  // ---- Format Cells / Number: every category, format-code + decimal-options probes ----
  'fc-number': {
    name: 'fc-number',
    open: () => fcTab('Number'),
    options: [
      ...[
        'General',
        'Number',
        'Currency',
        'Accounting',
        'Date',
        'Time',
        'Percentage',
        'Fraction',
        'Scientific',
        'Text',
        'Custom',
      ].map((cat) => opt('cat-' + cat, () => clickOption(cat))),
      {
        key: 'code-valid',
        steps: async () => [
          await clickOption('Custom'),
          await typeInto(['Type:', 'Format code:'], '0.000'),
        ],
      },
      {
        key: 'code-invalid',
        steps: async () => [
          await clickOption('Custom'),
          await typeInto(['Type:', 'Format code:'], '@@!!bogus'),
        ],
      },
      {
        key: 'code-pick',
        steps: async () => [
          await clickOption('Custom'),
          await clickOption('#,##0.00'),
        ],
      },
      {
        key: 'dec-places',
        steps: async () => [
          await clickOption('Number'),
          await typeInto(['Decimal places:', 'Decimal places'], '4'),
        ],
      },
      {
        key: 'dec-negative',
        steps: async () => [
          await clickOption('Number'),
          await typeInto(['Decimal places:', 'Decimal places'], '-1'),
        ],
      },
      {
        key: 'dec-abc',
        steps: async () => [
          await clickOption('Number'),
          await typeInto(['Decimal places:', 'Decimal places'], 'abc'),
        ],
      },
      {
        key: 'sep-toggle',
        steps: async () => [
          await clickOption('Number'),
          await clickText('Use 1000 Separator(,)'),
        ],
      },
      {
        key: 'neg-plain',
        steps: async () => [
          await clickOption('Number'),
          await clickOption('1234.10'),
        ],
      },
      {
        key: 'neg-red',
        steps: async () => [
          await clickOption('Number'),
          await clickOption('(1234.10)', 1),
        ],
      },
      {
        key: 'neg-paren',
        steps: async () => [
          await clickOption('Number'),
          await clickOption('(1234.10)'),
        ],
      },
      {
        key: 'date-type',
        steps: async () => [
          await clickOption('Date'),
          await clickOption('d-mmm-yy'),
        ],
      },
      {
        key: 'fraction-type',
        steps: async () => [
          await clickOption('Fraction'),
          await clickOption('# ??/??'),
        ],
      },
    ],
  },
  // ---- Format Cells / Alignment (all controls) ----
  'fc-alignment': {
    name: 'fc-alignment',
    open: () => fcTab('Alignment'),
    options: [
      {
        key: 'h-general',
        steps: async () => [await pickCombo('Horizontal:', 'General')],
      },
      {
        key: 'h-left',
        steps: async () => [await pickCombo('Horizontal:', 'Left')],
      },
      {
        key: 'h-center',
        steps: async () => [await pickCombo('Horizontal:', 'Center')],
      },
      {
        key: 'h-right',
        steps: async () => [await pickCombo('Horizontal:', 'Right')],
      },
      {
        key: 'h-cas',
        steps: async () => [
          await pickCombo('Horizontal:', 'Center Across Selection'),
        ],
      },
      {
        key: 'h-distributed',
        steps: async () => [await pickCombo('Horizontal:', 'Distributed')],
      },
      {
        key: 'h-justify',
        steps: async () => [await pickCombo('Horizontal:', 'Justify')],
      },
      {
        key: 'v-top',
        steps: async () => [await pickCombo('Vertical:', 'Top')],
      },
      {
        key: 'v-center',
        steps: async () => [await pickCombo('Vertical:', 'Center')],
      },
      {
        key: 'v-bottom',
        steps: async () => [await pickCombo('Vertical:', 'Bottom')],
      },
      {
        key: 'v-justify',
        steps: async () => [await pickCombo('Vertical:', 'Justify')],
      },
      opt('wrap', () => clickText('Wrap text')),
      opt('shrink', () => clickText('Shrink to fit')),
      opt('merge', () => clickText('Merge cells')),
      opt('ellipsis', () => clickText('Show Ellipsis')),
      {
        key: 'merge-indent',
        steps: async () => [
          await clickText('Merge cells'),
          await typeInto(['Indent:', 'Indent'], '2'),
        ],
      },
      {
        key: 'indent-1',
        steps: async () => [await typeInto(['Indent:', 'Indent'], '-1')],
      },
      {
        key: 'indent-abc',
        steps: async () => [await typeInto(['Indent:', 'Indent'], 'abc')],
      },
      {
        key: 'dir-ctx',
        steps: async () => [await pickCombo('Text direction:', 'Context')],
      },
      {
        key: 'dir-ltr',
        steps: async () => [
          await pickCombo('Text direction:', 'Left-to-right'),
        ],
      },
      {
        key: 'dir-rtl',
        steps: async () => [
          await pickCombo('Text direction:', 'Right-to-left'),
        ],
      },
    ],
  },
  // ---- Format Cells / Font (editable combos + Underline combo + Strikethrough) ----
  'fc-font': {
    name: 'fc-font',
    open: () => fcTab('Font'),
    options: [
      {
        key: 'family-arial',
        steps: async () => [await typeInto('Font:', 'Arial')],
      },
      {
        key: 'style-italic',
        steps: async () => [await typeInto('Font style:', 'Italic')],
      },
      {
        key: 'style-bold',
        steps: async () => [await typeInto('Font style:', 'Bold')],
      },
      {
        key: 'style-bolditalic',
        steps: async () => [await typeInto('Font style:', 'Bold Italic')],
      },
      { key: 'size-14', steps: async () => [await typeInto('Size:', '14')] },
      { key: 'size-abc', steps: async () => [await typeInto('Size:', 'abc')] },
      {
        key: 'under-none',
        steps: async () => [await pickCombo('Underline:', 'None')],
      },
      {
        key: 'under-single',
        steps: async () => [await pickCombo('Underline:', 'Single')],
      },
      {
        key: 'under-dbl-accounting',
        steps: async () => [await pickCombo('Underline:', 'Double Accounting')],
      },
      opt('strike', () => clickText('Strikethrough')),
    ],
  },
  // ---- Format Cells / Border (all 14 line-style radios, presets, diagonal/top lines, corner radius) ----
  'fc-border': {
    name: 'fc-border',
    open: () => fcTab('Border'),
    options: [
      ...[
        'None',
        'Hair',
        'Dotted',
        'Dash Dot Dot',
        'Dash Dot',
        'Dashed',
        'Thin',
        'Medium Dash Dot Dot',
        'Slanted Dash Dot',
        'Medium Dash Dot',
        'Medium Dashed',
        'Medium',
        'Thick',
        'Double',
      ].map((s) => opt('style-' + s, () => clickAria(s))),
      opt('preset-outline', () => clickText('Outline')),
      opt('preset-inside', () => clickText('Inside')),
      opt('preset-all', () => clickText('All')),
      opt('preset-outer', () => clickText('Outer')),
      {
        key: 'diag-up',
        steps: async () => [
          await clickAria('Thin'),
          await clickAria('Diagonal Up Line'),
        ],
      },
      {
        key: 'top-line',
        steps: async () => [
          await clickAria('Thick'),
          await clickAria('Top Line'),
        ],
      },
      {
        key: 'radius-tl',
        steps: async () => [
          await clickAria('Thin'),
          await typeInto('Top left radius', '5'),
        ],
      },
      {
        key: 'radius-unlink',
        steps: async () => [
          await clickAria('Thin'),
          await clickAria('Unlink corner radius values'),
          await typeInto('Bottom right radius', '2'),
        ],
      },
      {
        key: 'color-nocolor',
        steps: async () => [
          await clickAria('Thin'),
          await clickAria('Color:'),
          await clickText('No Color'),
        ],
      },
    ],
  },
  // ---- Format Cells / Fill ----
  'fc-fill': {
    name: 'fc-fill',
    open: () => fcTab('Fill'),
    options: [
      opt('nocolor', () => clickText('No Color')),
      {
        key: 'pattern-gray125',
        steps: async () => [
          await clickAria('Pattern Style:'),
          await clickListboxIn('Pattern Style:', 4),
        ],
      },
    ],
  },
  // ---- Format Cells / Cell Button (Add + editor fields; colours exercised via "No Color") ----
  'fc-cellbutton': {
    name: 'fc-cellbutton',
    open: () => fcTab('Cell Button'),
    options: [
      opt('add', () => clickText('Add')),
      {
        key: 'add-visibility',
        steps: async () => [
          await clickText('Add'),
          await pickCombo('Visibility', 'On Edit'),
        ],
      },
      {
        key: 'add-imagetype',
        steps: async () => [
          await clickText('Add'),
          await pickCombo('Image Type', 'Ellipsis'),
        ],
      },
      {
        key: 'add-command',
        steps: async () => [
          await clickText('Add'),
          await pickCombo('Command', 'Undo'),
        ],
      },
      {
        key: 'add-caption',
        steps: async () => [
          await clickText('Add'),
          await typeInto(['Caption', 'Caption:'], 'Go'),
        ],
      },
    ],
  },
  // ---- Format Cells / Protection ----
  'fc-protection': {
    name: 'fc-protection',
    open: () => fcTab('Protection'),
    options: [
      opt('locked', () => clickText('Locked')),
      opt('hidden', () => clickText('Hidden')),
      opt('allowedit', () => clickText('Allow Edit in Cell')),
    ],
  },
  // ---- Format Cells / Padding + Decoration (representative controls) ----
  'fc-padding': {
    name: 'fc-padding',
    open: () => fcTab('Padding'),
    options: [
      opt('align-topleft', () => clickAria('Top Left')),
      opt('align-bottomright', () => clickAria('Bottom Right')),
      { key: 'pad-top', steps: async () => [await typeInto('Top', '6')] },
      {
        key: 'label-size-16',
        steps: async () => [await pickCombo('Font Size', '16')],
      },
      {
        key: 'label-visibility-hidden',
        steps: async () => [await pickCombo('Visibility', 'Hidden')],
      },
      opt('label-bold', () => clickText('Bold')),
    ],
  },
  'fc-decoration': {
    name: 'fc-decoration',
    open: () => fcTab('Decoration'),
    options: [
      {
        key: 'corner-add',
        steps: async () => [
          await clickText('Left Top'),
          await clickText('Add'),
        ],
      },
      {
        key: 'size-3',
        steps: async () => [
          await clickText('Left Top'),
          await clickText('Add'),
          await typeInto(['Size:', 'Size'], '3'),
        ],
      },
    ],
  },
  // ---- Data Validation / Settings: every Allow value + data combos + pair validation ----
  'dv-settings': {
    name: 'dv-settings',
    open: async () => openDialog('dataValidation'),
    options: [
      ...[
        'Any value',
        'Whole number',
        'Decimal',
        'Date',
        'List',
        'Text length',
        'Custom',
      ].map((a) =>
        opt('allow-' + a.toLowerCase().replace(/\s+/g, '-'), () =>
          pickCombo('Allow:', a),
        ),
      ),
      {
        key: 'whole-min-max',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await typeInto('Minimum:', '1'),
          await typeInto('Maximum:', '10'),
        ],
      },
      {
        key: 'whole-halfpair',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await typeInto('Minimum:', '1'),
        ],
      },
      {
        key: 'whole-abc',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await typeInto('Minimum:', 'abc'),
          await typeInto('Maximum:', '10'),
        ],
      },
      {
        key: 'whole-equal',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await pickCombo('Data:', 'equal to'),
          await typeInto('Value:', '5'),
        ],
      },
      {
        key: 'whole-greater',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await pickCombo('Data:', 'greater than'),
          await typeInto('Minimum:', '5'),
        ],
      },
      {
        key: 'notbetween-pair',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await pickCombo('Data:', 'not between'),
          await typeInto('Minimum:', '1'),
          await typeInto('Maximum:', '10'),
        ],
      },
      {
        key: 'list-source',
        steps: async () => [
          await pickCombo('Allow:', 'List'),
          await typeInto('Source:', 'Red,Green,Blue'),
        ],
      },
      {
        key: 'list-nodropdown',
        steps: async () => [
          await pickCombo('Allow:', 'List'),
          await typeInto('Source:', 'Red,Green'),
          await clickText('In-cell dropdown'),
        ],
      },
      {
        key: 'date-pair',
        steps: async () => [
          await pickCombo('Allow:', 'Date'),
          await typeInto(['Start Date:', 'Start date:'], '1/1/2026'),
          await typeInto(['End Date:', 'End date:'], '12/31/2026'),
        ],
      },
      {
        key: 'textlen-between',
        steps: async () => [
          await pickCombo('Allow:', 'Text length'),
          await typeInto('Minimum:', '2'),
          await typeInto('Maximum:', '5'),
        ],
      },
      {
        key: 'custom-formula',
        steps: async () => [
          await pickCombo('Allow:', 'Custom'),
          await typeInto('Formula:', 'AND(ISNUMBER(B2),B2>1)'),
        ],
      },
      {
        key: 'ignoreblank',
        steps: async () => [
          await pickCombo('Allow:', 'Whole number'),
          await clickText('Ignore Blank'),
        ],
      },
    ],
  },
  'dv-message': {
    name: 'dv-message',
    open: async () => {
      openDialog('dataValidation');
      return clickTabWait('Input Message');
    },
    options: [
      {
        key: 'input-fill',
        steps: async () => [
          await typeInto('Title:', 'Enter a number'),
          await typeInto(
            'Input Message:',
            'Whole numbers between 1 and 10 only',
          ),
        ],
      },
      {
        key: 'input-toggle',
        steps: async () => [
          await clickText('Show input message when cell is selected'),
        ],
      },
    ],
  },
  'dv-error': {
    name: 'dv-error',
    open: async () => {
      openDialog('dataValidation');
      return clickTabWait('Error Alert');
    },
    options: [
      ...['Stop', 'Warning', 'Information'].map((s) =>
        opt('style-' + s, () => pickCombo('Style:', s)),
      ),
      {
        key: 'error-fill',
        steps: async () => [
          await typeInto('Title:', 'Bad value'),
          await typeInto('Error Message:', 'Not a valid whole number'),
        ],
      },
      {
        key: 'error-toggle',
        steps: async () => [
          await clickText('Show error alert after invalid data is entered'),
        ],
      },
    ],
  },
  'dv-highlight': {
    name: 'dv-highlight',
    open: async () => {
      openDialog('dataValidation');
      return clickTabWait('Highlight Style');
    },
    options: [
      opt('hl-dogear', () => pickCombo('Style:', 'Dogear')),
      {
        key: 'hl-icon',
        steps: async () => [
          await pickCombo('Style:', 'Icon'),
          await clickText('Select Icon'),
        ],
      },
    ],
  },
  // ---- Conditional Formatting ----
  'cf-greater': {
    name: 'cf-greater',
    open: async () => openDialog('highlightCellsRulesGreaterThan'),
    options: [
      opt('val-100', () => typeInto('Greater Than', '100')),
      opt('val-formula', () => typeInto('Greater Than', '=AVERAGE(B2:B5)')),
      opt('val-text', () => typeInto('Greater Than', 'West')),
      {
        key: 'val-empty',
        steps: async () => [await typeInto('Greater Than', '')],
      },
      {
        key: 'style-green',
        steps: async () => [
          await pickAnyCombo('Green Fill with Dark Green Text'),
        ],
      },
    ],
  },
  'cf-between': {
    name: 'cf-between',
    open: async () => openDialog('highlightCellsRulesBetween'),
    options: [
      {
        key: 'pair',
        steps: async () => [
          await typeInto(['Between', 'Minimum:'], '80'),
          await typeNth('Between', '120', 1),
        ],
      },
      {
        key: 'halfpair',
        steps: async () => [await typeInto(['Between', 'Minimum:'], '80')],
      },
      {
        key: 'with-yellow',
        steps: async () => [
          await typeInto(['Between', 'Minimum:'], '10'),
          await typeNth('Between', '20', 1),
          await pickAnyCombo('Yellow Fill with Dark Yellow Text'),
        ],
      },
    ],
  },
  'cf-duplicate': {
    name: 'cf-duplicate',
    open: async () => openDialog('highlightCellsRulesDuplicateValues'),
    options: [opt('ok', async () => 'noop')],
  },
  'cf-manage': {
    name: 'cf-manage',
    open: async () => openDialog('conditionFormatManageRule'),
    options: [
      ...['Current Selection', 'This Sheet', 'Sheet: Dup'].map((s) =>
        opt('scope-' + s.replace(/[^a-z]/gi, ''), () =>
          pickCombo('Show formatting rules for:', s),
        ),
      ),
    ],
  },
  'cf-new-scale': {
    name: 'cf-new-scale',
    open: async () => openDialog('conditionFormatNewRule'),
    options: [
      {
        key: 'min-number',
        steps: async () => [
          await pickCombo('Type:', 'Number'),
          await typeInto('New Formatting Rule', '10'),
        ],
      },
      {
        key: 'max-formula',
        steps: async () => [
          await pickCombo('Type:', 'Formula'),
          await typeInto('New Formatting Rule', '=MAX(B2:B5)'),
        ],
      },
      {
        key: '3color',
        steps: async () => [await pickAnyCombo('3-Color Scale')],
      },
      { key: 'databar', steps: async () => [await pickAnyCombo('Data Bar')] },
      { key: 'icons', steps: async () => [await pickAnyCombo('Icon Sets')] },
    ],
  },
  // ---- Sort (custom): combos, orders, levels, headers toggle ----
  sort: {
    name: 'sort',
    open: async () => openDialog('customSortData'),
    options: [
      {
        key: 'by-q1-az',
        steps: async () => [
          await pickCombo('Sort by', 'Q1'),
          await pickCombo('SortOrder', 'A to Z'),
        ],
      },
      {
        key: 'by-q2-za',
        steps: async () => [
          await pickCombo('Sort by', 'Q2'),
          await pickCombo('SortOrder', 'Z to A'),
        ],
      },
      { key: 'by-empty', steps: async () => ['noop'] },
      {
        key: 'sorton-cellcolor',
        steps: async () => [
          await pickCombo('Sort by', 'Q1'),
          await pickCombo('SortOn', 'Cell Color'),
        ],
      },
      {
        key: 'headers-off',
        steps: async () => [await clickText('My data has headers')],
      },
      {
        key: 'add-level',
        steps: async () => [
          await pickCombo('Sort by', 'Q1'),
          await clickText('Add Level'),
        ],
      },
      {
        key: 'delete-level',
        steps: async () => [await clickText('Delete Level')],
      },
    ],
  },
  'sort-headersel': {
    name: 'sort-headersel',
    single: true,
    open: async () => {
      const wb = (window as any).__designerCompare.designer.getWorkbook();
      wb.setActiveSheetIndex(wb.getSheetTabIndex('Data'));
      const s = wb.getActiveSheet();
      s.setActiveCell(0, 0);
      s.setSelection(0, 0, 5, 3);
      return openDialog('customSortData');
    },
    options: [
      {
        key: 'full-az',
        steps: async () => [
          await pickCombo('Sort by', 'Region'),
          await pickCombo('SortOrder', 'Z to A'),
        ],
      },
      { key: 'full-empty', steps: async () => ['noop'] },
    ],
  },
  // ---- Find & Replace: search options and messages ----
  find: {
    name: 'find',
    open: async () => {
      const wb = (window as any).__designerCompare.designer.getWorkbook();
      wb.setActiveSheetIndex(wb.getSheetTabIndex('Data'));
      wb.getActiveSheet().setSelection(0, 0, 5, 3);
      wb.getActiveSheet().setActiveCell(0, 0);
      return openDialog('find');
    },
    options: [
      {
        key: 'findnext-hit',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'findnext-miss',
        steps: async () => [
          await typeInto('Find what:', 'zzz'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'findall',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await clickText('Find All'),
        ],
      },
      {
        key: 'matchcase',
        steps: async () => [
          await typeInto('Find what:', 'north'),
          await clickText('Option >>'),
          await clickAria('Match case'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'matchcase-found',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await clickText('Option >>'),
          await clickAria('Match case'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'matchexactly',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await clickText('Option >>'),
          await clickAria('Match exactly'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'wildcards',
        steps: async () => [
          await typeInto('Find what:', 'No*'),
          await clickText('Option >>'),
          await clickAria('Use wildcards'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'find-empty',
        steps: async () => [
          await typeInto('Find what:', ''),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'within-workbook',
        steps: async () => [
          await clickText('Option >>'),
          await pickCombo('Within:', 'WorkBook'),
          await typeInto('Find what:', 'Rome'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'lookin-values',
        steps: async () => [
          await clickText('Option >>'),
          await pickCombo('Look in:', 'Values'),
          await typeInto('Find what:', '120'),
          await clickText('Find Next'),
        ],
      },
      {
        key: 'search-columns',
        steps: async () => [
          await clickText('Option >>'),
          await pickCombo('Search:', 'By Columns'),
          await typeInto('Find what:', 'North'),
          await clickText('Find Next'),
        ],
      },
    ],
  },
  replace: {
    name: 'replace',
    open: async () => {
      const wb = (window as any).__designerCompare.designer.getWorkbook();
      wb.setActiveSheetIndex(wb.getSheetTabIndex('Data'));
      wb.getActiveSheet().setSelection(0, 0, 5, 3);
      wb.getActiveSheet().setActiveCell(0, 0);
      return openDialog('replace');
    },
    options: [
      {
        key: 'replace-all',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await typeInto('Replace with:', 'Nord'),
          await clickText('Replace All'),
        ],
      },
      {
        key: 'replace-one',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await typeInto('Replace with:', 'Nord'),
          await clickText('Replace'),
        ],
      },
      {
        key: 'replace-empty-with',
        steps: async () => [
          await typeInto('Find what:', 'North'),
          await typeInto('Replace with:', ''),
          await clickText('Replace All'),
        ],
      },
      {
        key: 'replace-miss',
        steps: async () => [
          await typeInto('Find what:', 'zzz'),
          await typeInto('Replace with:', 'x'),
          await clickText('Replace All'),
        ],
      },
      {
        key: 'replace-wildcards',
        steps: async () => [
          await clickText('Option >>'),
          await clickText('Use wildcards'),
          await typeInto('Find what:', 'No*'),
          await typeInto('Replace with:', 'X'),
          await clickText('Replace All'),
        ],
      },
    ],
  },
  // ---- Page Setup: every tab's options (values, bounds, invalid text, presets) ----
  'page-page': {
    name: 'page-page',
    open: async () => openPageSetup(),
    options: [
      opt('landscape', () => clickText('Landscape')),
      opt('portrait', () => clickText('Portrait')),
      {
        key: 'adjust-50',
        steps: async () => [await typeInto('% normal size', '50')],
      },
      {
        key: 'adjust-0',
        steps: async () => [await typeInto('% normal size', '0')],
      },
      {
        key: 'adjust-1000',
        steps: async () => [await typeInto('% normal size', '1000')],
      },
      {
        key: 'adjust-abc',
        steps: async () => [await typeInto('% normal size', 'abc')],
      },
      {
        key: 'fit-2x3',
        steps: async () => [
          await clickText('Fit to:'),
          await typeInto('page wide', '2'),
          await typeInto('tall', '3'),
        ],
      },
      {
        key: 'fit-0',
        steps: async () => [
          await clickText('Fit to:'),
          await typeInto('page wide', '0'),
        ],
      },
      {
        key: 'paper-b4',
        steps: async () => [await pickCombo('Paper size:', 'B4 (JIS)')],
      },
      {
        key: 'paper-a5',
        steps: async () => [await pickCombo('Paper size:', 'A5')],
      },
      {
        key: 'quality-0',
        steps: async () => [await typeInto('Print quality:', '0')],
      },
      {
        key: 'quality-abc',
        steps: async () => [await typeInto('Print quality:', 'abc')],
      },
      {
        key: 'first-3',
        steps: async () => [await typeInto('First page number:', '3')],
      },
      {
        key: 'first-abc',
        steps: async () => [await typeInto('First page number:', 'abc')],
      },
    ],
  },
  'page-margins': {
    name: 'page-margins',
    open: async () => {
      await openPageSetup();
      return clickTabWait('Margins');
    },
    options: [
      { key: 'top-1', steps: async () => [await typeInto('Top:', '1')] },
      { key: 'top-neg', steps: async () => [await typeInto('Top:', '-1')] },
      { key: 'top-abc', steps: async () => [await typeInto('Top:', 'abc')] },
      { key: 'left-0', steps: async () => [await typeInto('Left:', '0')] },
      { key: 'wide', steps: async () => [await pickAnyCombo('Wide')] },
      { key: 'narrow', steps: async () => [await pickAnyCombo('Narrow')] },
      { key: 'center-h', steps: async () => [await clickText('Horizontally')] },
      { key: 'center-v', steps: async () => [await clickText('Vertically')] },
    ],
  },
  'page-hf': {
    name: 'page-hf',
    open: async () => {
      await openPageSetup();
      return clickTabWait('Header/Footer');
    },
    options: [
      {
        key: 'h-page1',
        steps: async () => [await pickCombo('Header:', 'Page 1')],
      },
      {
        key: 'h-pageof',
        steps: async () => [await pickCombo('Header:', 'Page 1 of ?')],
      },
      {
        key: 'h-sheetname',
        steps: async () => [await pickCombo('Header:', 'Data')],
      },
      {
        key: 'h-confidential',
        steps: async () => [await pickCombo('Header:', 'Confidential')],
      },
      {
        key: 'f-page1',
        steps: async () => [await pickCombo('Footer:', 'Page 1')],
      },
      {
        key: 'diff-odd',
        steps: async () => [await clickText('Different odd and even pages')],
      },
      {
        key: 'diff-first',
        steps: async () => [await clickText('Different first page')],
      },
    ],
  },
  'page-sheet': {
    name: 'page-sheet',
    open: async () => {
      await openPageSetup();
      return clickTabWait('Sheet');
    },
    options: [
      {
        key: 'area',
        steps: async () => [await typeInto('Print area:', 'A1:C5')],
      },
      {
        key: 'area-bad',
        steps: async () => [await typeInto('Print area:', 'junk')],
      },
      {
        key: 'rows-1',
        steps: async () => [await typeInto('Rows to repeat at top:', '$1:$1')],
      },
      {
        key: 'cols-b',
        steps: async () => [
          await typeInto('Columns to repeat at left:', '$B:$C'),
        ],
      },
      {
        key: 'cols-bad',
        steps: async () => [
          await typeInto('Columns to repeat at left:', 'junk'),
        ],
      },
      { key: 'gridlines', steps: async () => [await clickText('Gridlines')] },
      {
        key: 'borders-off',
        steps: async () => [await clickText('Show borders')],
      },
      { key: 'bw', steps: async () => [await clickText('Black and white')] },
      {
        key: 'headings-off',
        steps: async () => [await clickText('Row and column headings')],
      },
      {
        key: 'order-over',
        steps: async () => [await clickText('Over, then down')],
      },
    ],
  },
  // ---- Name Manager + New Name validation ----
  'name-manager': {
    name: 'name-manager',
    open: async () => {
      openDialog('defineName');
      await wait(200);
      const n = await typeInto(['Name:', 'Name'], 'Total');
      await typeInto(
        ['New Name - Refer to:', 'Refers to:', 'Refer to:'],
        '=$B$2:$C$5',
      );
      await closeDialog('ok');
      await wait(700);
      return n;
    },
    options: [
      {
        key: 'filter-workbook',
        steps: async () => [
          await openDialog('nameManager'),
          await pickCombo('Filter with:', 'Name Scoped to Workbook'),
        ],
      },
      {
        key: 'filter-table',
        steps: async () => [
          await openDialog('nameManager'),
          await pickCombo('Filter with:', 'Table Names'),
        ],
      },
      {
        key: 'row-select',
        steps: async () => [
          await openDialog('nameManager'),
          await clickText('Total'),
        ],
      },
      {
        key: 'delete',
        steps: async () => [
          await openDialog('nameManager'),
          await clickText('Total'),
          await clickText('Delete'),
        ],
      },
    ],
  },
  'new-name': {
    name: 'new-name',
    open: async () => {
      openDialog('defineName');
      await wait(200);
      const n = await typeInto(['Name:', 'Name'], 'Total');
      await typeInto(
        ['New Name - Refer to:', 'Refers to:', 'Refer to:'],
        '=$B$2:$C$5',
      );
      await closeDialog('ok');
      await wait(700);
      return n;
    },
    options: [
      {
        key: 'dup-name',
        steps: async () => [
          await openDialog('defineName'),
          await typeInto(['Name:', 'Name'], 'Total'),
        ],
      },
      {
        key: 'bad-name',
        steps: async () => [
          await openDialog('defineName'),
          await typeInto(['Name:', 'Name'], '1abc'),
        ],
      },
      {
        key: 'empty-name',
        steps: async () => [
          await openDialog('defineName'),
          await typeInto(['Name:', 'Name'], ''),
          await typeInto(
            ['New Name - Refer to:', 'Refers to:', 'Refer to:'],
            '=$B$2',
          ),
        ],
      },
      {
        key: 'bad-ref',
        steps: async () => [
          await openDialog('defineName'),
          await typeInto(['Name:', 'Name'], 'Junk'),
          await typeInto(
            ['New Name - Refer to:', 'Refers to:', 'Refer to:'],
            '=$junk$',
          ),
        ],
      },
      {
        key: 'sheet-scope',
        steps: async () => [
          await openDialog('defineName'),
          await typeInto(['Name:', 'Name'], 'Local'),
          await pickCombo('Scope:', 'Dup'),
        ],
      },
    ],
  },
  // ---- Row/Column dimensions: min/max/out of range/invalid ----
  rowcol: {
    name: 'rowcol',
    open: async () => openDialog('rowHeight'),
    options: [
      {
        key: 'rh-30',
        steps: async () => [await typeInto('Row height:', '30')],
      },
      { key: 'rh-0', steps: async () => [await typeInto('Row height:', '0')] },
      {
        key: 'rh-410',
        steps: async () => [await typeInto('Row height:', '410')],
      },
      {
        key: 'rh-neg',
        steps: async () => [await typeInto('Row height:', '-5')],
      },
      {
        key: 'rh-abc',
        steps: async () => [await typeInto('Row height:', 'abc')],
      },
      {
        key: 'rh-empty',
        steps: async () => [await typeInto('Row height:', '')],
      },
    ],
  },
  colwidth: {
    name: 'colwidth',
    open: async () => openDialog('columnWidth'),
    options: [
      {
        key: 'cw-40',
        steps: async () => [await typeInto('Column width:', '40')],
      },
      {
        key: 'cw-0',
        steps: async () => [await typeInto('Column width:', '0')],
      },
      {
        key: 'cw-256',
        steps: async () => [await typeInto('Column width:', '256')],
      },
      {
        key: 'cw-abc',
        steps: async () => [await typeInto('Column width:', 'abc')],
      },
    ],
  },
  'cells-insert': {
    name: 'cells-insert',
    open: async () => openDialog('insertCells'),
    options: [
      ...[
        'Shift cells right',
        'Shift cells down',
        'Entire row',
        'Entire column',
      ].map((r) => opt('r-' + r.replace(/\s+/g, '-'), () => clickText(r))),
    ],
  },
  'cells-delete': {
    name: 'cells-delete',
    open: async () => openDialog('deleteCells'),
    options: [
      ...[
        'Shift cells left',
        'Shift cells up',
        'Entire row',
        'Entire column',
      ].map((r) => opt('r-' + r.replace(/\s+/g, '-'), () => clickText(r))),
    ],
  },
  goto: {
    name: 'goto',
    open: async () => openDialog('goto'),
    options: [
      {
        key: 'ref-c3',
        steps: async () => [await typeInto(['Reference:', 'Reference'], 'C3')],
      },
      {
        key: 'ref-range',
        steps: async () => [
          await typeInto(['Reference:', 'Reference'], 'B2:C5'),
        ],
      },
      {
        key: 'ref-cross',
        steps: async () => [
          await typeInto(['Reference:', 'Reference'], 'Dup!B3'),
        ],
      },
      {
        key: 'ref-bad',
        steps: async () => [
          await typeInto(['Reference:', 'Reference'], 'nope!!'),
        ],
      },
      {
        key: 'ref-empty',
        steps: async () => [await typeInto(['Reference:', 'Reference'], '')],
      },
    ],
  },
  gotospecial: {
    name: 'gotospecial',
    open: async () => openDialog('gotoSpecial'),
    options: [
      ...[
        'Notes',
        'Constants',
        'Formulas',
        'Blanks',
        'Current region',
        'Current array',
        'Objects',
        'Row differences',
        'Column differences',
        'Precedents',
        'Dependents',
        'Last cell',
        'Visible cells only',
        'Conditional formats',
        'Data validation',
      ].map((r) => opt('r-' + r.replace(/\s+/g, '-'), () => clickText(r))),
    ],
  },
};
