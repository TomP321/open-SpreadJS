/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 116 probe (dev-only): PivotTable workflows driven through the UI on both sides.
// State read through the public API; each stage saves `t116:<side>:<stage>` for diffing.
import { H, openTab, selectBlock, save } from './t116-lib.js';

const h = () => H();
const keep = (stage: string, data: any): any => {
  save(stage, data);
  return stage;
};

const TABS = {
  insert: ['Inserisci', 'Insert'],
  analyze: ['Analisi PivotTable', 'PivotTable Analyze'],
  design: ['Progettazione', 'Design'],
};

const clip = (v: any, n = 2200): any => {
  if (v === undefined || v === null) return v;
  let s: string;
  try {
    s = JSON.stringify(v);
  } catch {
    s = String(v);
  }
  return s && s.length > n
    ? s.slice(0, n)
    : s === undefined
      ? String(v)
      : JSON.parse(s);
};

export function pivotDump(): any {
  const sheet = h().sh();
  const list = sheet.pivotTables?.all?.() ?? [];
  return list.map((p: any) => {
    const out: any = { name: p.name?.(), dataSource: p.dataSource?.() };
    try {
      out.json = clip(p.toJSON());
    } catch (e: any) {
      out.json = 'ERR ' + e.message;
    }
    try {
      out.position = [p.startRow?.(), p.startCol?.()];
    } catch {
      /* trial shape */
    }
    return out;
  });
}

/** Report-grid text: what the user actually sees in the pivot area. */
export function gridText(
  r0: number,
  c0: number,
  rows: number,
  cols: number,
): any[] {
  const sheet = h().sh();
  const out: any[] = [];
  for (let r = r0; r < r0 + rows; r++) {
    const line: any[] = [];
    for (let c = c0; c < c0 + cols; c++) {
      const cell = sheet.getCell(r, c);
      let text: any = null;
      try {
        text = cell.formatter?.();
      } catch {
        /* ignore */
      }
      let v: any = null;
      try {
        v = cell.value?.();
      } catch {
        v = sheet.getValue(r, c);
      }
      line.push([v === null || v === undefined ? '' : v, text]);
    }
    out.push(line);
  }
  return out;
}

function panelDump(): any {
  const panel =
    document.querySelector('.gc-designer-pivot-table-fields') ||
    document.querySelector('.gc-designer-dock-panel');
  if (!panel) return null;
  const r = panel.getBoundingClientRect();
  const items: any[] = [];
  panel.querySelectorAll('*').forEach((e: any) => {
    const rect = e.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let own = 0;
    e.childNodes.forEach((n: any) => {
      if (n.nodeType === 3 && (n.textContent || '').trim()) own = 1;
    });
    if (!own) return;
    items.push({
      txt: (e.textContent || '').trim().slice(0, 26),
      cls: (e.className || '').toString().slice(0, 50),
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      w: Math.round(rect.width),
    });
  });
  return {
    cls: (panel.className || '').toString().slice(0, 60),
    x: Math.round(r.x),
    y: Math.round(r.y),
    w: Math.round(r.width),
    h: Math.round(r.height),
    items: items.slice(0, 40),
  };
}

function tabsDump(): any[] {
  return Array.from(
    document.querySelectorAll('.gc-designer-ribbon-tab-nav-text'),
  ).map((e: any) => (e.textContent || '').trim().slice(0, 26));
}

function groupsDump(): any[] {
  const out: any[] = [];
  document.querySelectorAll('.gc-designer-ribbon-group').forEach((g: any) => {
    const label =
      g.querySelector('.gc-designer-ribbon-group-text')?.textContent?.trim() ??
      '';
    const cmds: any[] = [];
    g.querySelectorAll('[data-command]').forEach((e: any) => {
      const r = e.getBoundingClientRect();
      if (!r.width) return;
      cmds.push({
        dc: (e.getAttribute('data-command') || '').replace('ribbon.', ''),
        txt: (e.textContent || '').trim().slice(0, 26),
        dis: (e.className || '').toString().includes('disabled'),
      });
    });
    if (cmds.length) out.push({ label, cmds });
  });
  return out;
}

/** Find a field row in the docked panel (by its label text, either language). */
function fieldRow(labels: string[]): HTMLElement | null {
  let found: HTMLElement | null = null;
  document
    .querySelectorAll('.gc-designer-pivot-table-fields *')
    .forEach((e: any) => {
      if (found) return;
      const t = (e.textContent || '').trim();
      if (!labels.includes(t)) return;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return;
      let own = 0;
      e.childNodes.forEach((n: any) => {
        if (n.nodeType === 3 && (n.textContent || '').trim()) own = 1;
      });
      if (own) found = e;
    });
  return found;
}

export async function stage(name: string): Promise<any> {
  const out: any = { stage: name, steps: [] as string[] };
  switch (name) {
    case 'create': {
      out.steps.push((await selectBlock(0, 0, 5, 6)) as any);
      await openTab(TABS.insert.join('|'));
      const el = document.querySelector(
        '[data-command="ribbon.insertPivotTable"]',
      ) as HTMLElement | null;
      if (!el) {
        out.error = 'no insertPivotTable';
        break;
      }
      h().clickEl(el); // main half (split button)
      await h().wait(1200);
      out.dialog = h().dlg();
      out.pivots = pivotDump();
      break;
    }
    case 'dialogOk': {
      const d = h().dlg();
      if (!d) {
        out.error = 'no dialog';
        break;
      }
      out.dialog = d;
      const ok = Array.from(
        document.querySelectorAll(
          '.gc-designer-dialog button, .gc-designer-dialog [role=button], .gc-designer-message-box button',
        ),
      ).find(
        (e: any) =>
          /^(OK|Ok|Crea|Create|Annulla|Cancel)$/.test(
            (e.textContent || '').trim(),
          ) &&
          (e.textContent || '').trim() !== 'Annulla' &&
          (e.textContent || '').trim() !== 'Cancel',
      ) as HTMLElement | null;
      if (ok) {
        h().clickEl(ok);
        await h().wait(1200);
        out.clicked = (ok.textContent || '').trim();
      }
      out.pivots = pivotDump();
      out.tabs = tabsDump();
      out.panel = panelDump();
      break;
    }
    case 'panel': {
      out.panel = panelDump();
      out.tabs = tabsDump();
      break;
    }
    case 'fixture': {
      // API-side pivot fixture (the trial's UI creation is gated by "Add-ons Not Enabled:
      // PivotTable" in this build; ours will be driven through the real UI instead).
      const G = (window as any).GC;
      const P = G.Spread.Pivot;
      const sheet = h().sh();
      try {
        sheet.tables.add('Source1', 0, 0, 5, 6, undefined, {
          showHeader: true,
        });
      } catch {
        /* exists */
      }
      try {
        sheet.pivotTables.add('PT1', 'Source1', 8, 1);
      } catch {
        /* exists */
      }
      const p = sheet.pivotTables.get('PT1');
      p.add('Region', 'Region', P.PivotTableFieldType.rowField);
      p.add(
        'Q1',
        'Sum of Q1',
        P.PivotTableFieldType.valueField,
        (G.Pivot && G.Pivot.SubtotalType && G.Pivot.SubtotalType.sum) ||
          P.SubtotalType.sum,
      );
      await h().wait(900);
      const sel = await selectBlock(8, 1, 1, 1);
      await h().wait(600);
      out.sel = sel;
      out.grid = gridText(8, 1, 8, 4);
      out.tabs = tabsDump();
      out.panel = panelDump() ? { found: true } : { found: false };
      break;
    }
    case 'fieldMenu': {
      const li = Array.from(
        document.querySelectorAll(
          'li.gc-panel-all-field-item, .gc-designer-pivot-table-fields li, .gc-designer-pivot-table-fields [class*=field]',
        ),
      ).find((e: any) => {
        const t = (e.textContent || '').trim();
        return t === 'Q2' || t.startsWith('Q2');
      });
      if (!li) {
        out.error = 'no Q2 row';
        break;
      }
      const caret = li.querySelector(
        '[class*=area-item-icon], [class*=dropdown], [class*=menu]',
      ) as HTMLElement | null;
      h().clickEl(caret || li);
      await h().wait(900);
      const menus: any[] = [];
      document.querySelectorAll('ul,div').forEach((m: any) => {
        const r2 = m.getBoundingClientRect();
        if (!r2.width || r2.width > 400) return;
        if (!/menu|item|command/i.test((m.className || '').toString())) return;
        const its: any[] = [];
        m.querySelectorAll('li,button,div,[role=menuitem]').forEach(
          (e: any) => {
            let own = 0;
            e.childNodes.forEach((n: any) => {
              if (n.nodeType === 3 && (n.textContent || '').trim()) own = 1;
            });
            if (own) {
              const rr = e.getBoundingClientRect();
              its.push({
                t: (e.textContent || '').trim().slice(0, 30),
                x: Math.round(rr.x),
                y: Math.round(rr.y),
              });
            }
          },
        );
        if (its.length)
          menus.push({
            cls: (m.className || '').toString().slice(0, 50),
            x: Math.round(r2.x),
            y: Math.round(r2.y),
            w: Math.round(r2.width),
            its: its.slice(0, 12),
          });
      });
      out.menus = menus.slice(0, 4);
      break;
    }
    case 'addField': {
      const labels = (out as any).field
        ? [String((out as any).field)]
        : ['Region', 'Nord'];
      const row = fieldRow(labels);
      if (!row) {
        out.error = 'no field row ' + labels.join('/');
        break;
      }
      h().clickEl(row);
      await h().wait(600);
      out.menu = h().menu();
      break;
    }
    case 'analyzeTab': {
      out.tabs = tabsDump();
      out.groups = groupsDump();
      out.pivot = pivotDump();
      break;
    }
    default:
      out.error = 'unknown stage ' + name;
  }
  keep(name, out);
  return out;
}

export { TABS, panelDump, tabsDump, groupsDump, fieldRow, clip };
