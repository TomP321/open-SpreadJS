// Differential calc oracle. The official trial is used strictly as a black box:
// we only call its public API (setValue/setFormula/getValue) and observe results.
import * as Official from '@mescius/spread-sheets';
import { GC as Sheetsmith } from '@sheetsmith/spread-sheets';

type CellInput =
  string | number | boolean | null | { date: string } | { error: string };
type SheetCells = Record<string, CellInput>;
export interface OracleCase {
  id: string;
  /** cells of the first sheet; strings starting with "=" are formulas */
  cells?: SheetCells;
  /** extra/explicit sheets by name (first entry = first sheet if `cells` absent) */
  sheets?: Record<string, SheetCells>;
  /** formula under test (optional: if absent, only `read` cells are compared) */
  formula?: string;
  /** where to put `formula`, default "H1" of the first sheet; may be "Sheet2!A1" */
  at?: string;
  /** cells to read and compare, default [at]; a range like "A1:C3" reads every cell (spills) */
  read?: string[];
  /** later edits; after each, `read` cells are compared again (tests incremental recalc).
   *  A step may instead call a public method: {"$call": ["addRows", 1, 2], "$sheet": "Sheet1"} (sheet method),
   *  {"$wb": ["removeSheet", 1]} (workbook method). "$enum:Path.To.Enum.member" strings in args resolve against GC.Spread.Sheets.
   *  {"$js": "sheet.tables.add('T1', 0, 0, 3, 2)"} runs a statement with (GC, wb, sheet) in scope on BOTH libraries.
   *  `read` entries prefixed with "f:" (e.g. "f:B6" or "f:Sheet2!A1") read getFormula instead of getValue;
   *  entries prefixed with "js:" evaluate an expression with (GC, wb, sheet) and compare its JSON-normalised result,
   *  e.g. "js:sheet.getRowCount()", "js:sheet.conditionalFormats.getRules().length", "js:wb.toJSON().sheets.Sheet1.data". */
  steps?: (
    | SheetCells
    | { $call?: unknown[]; $wb?: unknown[]; $sheet?: string; $js?: string }
  )[];
  /** workbook options to set before filling, e.g. {"referenceStyle":1} */
  options?: Record<string, unknown>;
}
type Normalized =
  | null
  | number
  | string
  | boolean
  | { error: string }
  | { date: string }
  | { other: string }
  | { json: unknown };

const LETTERS = (s: string) =>
  [...s.toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
function parseAddr(addr: string): {
  sheet?: string;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
} {
  let sheet: string | undefined;
  const bang = addr.lastIndexOf('!');
  if (bang >= 0) {
    sheet = addr.slice(0, bang).replace(/^'|'$/g, '').replace(/''/g, "'");
    addr = addr.slice(bang + 1);
  }
  const [a, b = a] = addr.replace(/\$/g, '').split(':');
  const m1 = /^([A-Za-z]+)(\d+)$/.exec(a!);
  const m2 = /^([A-Za-z]+)(\d+)$/.exec(b!);
  if (!m1 || !m2) throw new Error(`bad address ${addr}`);
  return {
    sheet,
    r1: +m1[2]! - 1,
    c1: LETTERS(m1[1]!),
    r2: +m2[2]! - 1,
    c2: LETTERS(m2[1]!),
  };
}

function normalize(v: unknown): Normalized {
  if (v === undefined || v === null) return null;
  if (typeof v === 'number')
    return Number.isFinite(v) ? v : { other: String(v) };
  if (typeof v === 'string' || typeof v === 'boolean') return v;
  if (v instanceof Date)
    return { date: isNaN(v.getTime()) ? 'Invalid' : v.toISOString() };
  const s = String(v);
  if (
    /^#[A-Z0-9/!?]+[!?A]?$/.test(s) ||
    /^#(NULL!|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|N\/A|SPILL!|CALC!|GETTING_DATA)$/.test(
      s,
    )
  )
    return { error: s };
  return { other: s };
}

/** JSON-normalise arbitrary API results: primitives via normalize(), plain data deeply, class instances by own enumerable data. */
function normalizeDeep(v: unknown, depth = 0): Normalized {
  const flat = normalize(v);
  if (!(flat && typeof flat === 'object' && 'other' in flat) || depth > 6)
    return flat;
  const seen = new WeakSet<object>();
  const walk = (x: unknown, d: number): unknown => {
    if (x === undefined) return null;
    if (x === null || typeof x !== 'object')
      return typeof x === 'function' ? '[function]' : x;
    if (x instanceof Date) return { date: x.toISOString() };
    if (seen.has(x as object) || d > 8) return '[cycle]';
    seen.add(x as object);
    if (Array.isArray(x)) return x.map((i) => walk(i, d + 1));
    const s = String(x);
    if (/^#[A-Z0-9/!?]+$/.test(s)) return { error: s };
    const o: Record<string, unknown> = {};
    for (const k of Object.keys(x as object).sort())
      if (!k.startsWith('_') && typeof (x as any)[k] !== 'function')
        o[k] = walk((x as any)[k], d + 1);
    return o;
  };
  return { json: walk(v, depth) };
}

function fill(GC: any, sheet: any, cells: SheetCells) {
  for (const [addr, value] of Object.entries(cells)) {
    const { r1, c1 } = parseAddr(addr);
    if (typeof value === 'string' && value.startsWith('='))
      sheet.setFormula(r1, c1, value.slice(1));
    else if (value && typeof value === 'object' && 'date' in value)
      sheet.setValue(r1, c1, new Date(value.date));
    else if (value && typeof value === 'object' && 'error' in value)
      sheet.setValue(r1, c1, GC.Spread.CalcEngine.CalcError.parse(value.error));
    else sheet.setValue(r1, c1, value);
  }
}

function runOne(
  GC: any,
  host: HTMLElement,
  c: OracleCase,
): Normalized[][] | { exception: string } {
  const el = document.createElement('div');
  el.style.cssText = 'width:400px;height:300px';
  host.append(el);
  let wb: any;
  try {
    const sheetDefs: [string, SheetCells][] = [];
    if (c.cells) sheetDefs.push(['Sheet1', c.cells]);
    for (const [name, cells] of Object.entries(c.sheets ?? {}))
      if (!(sheetDefs.length && sheetDefs[0]![0] === name))
        sheetDefs.push([name, cells]);
    if (!sheetDefs.length) sheetDefs.push(['Sheet1', {}]);
    wb = new GC.Spread.Sheets.Workbook(el, { sheetCount: sheetDefs.length });
    for (const [k, v] of Object.entries(c.options ?? {})) wb.options[k] = v;
    wb.suspendPaint();
    sheetDefs.forEach(([name], i) => wb.getSheet(i).name(name));
    const sheetOf = (name?: string) =>
      name ? wb.getSheetFromName(name) : wb.getSheet(0);
    sheetDefs.forEach(([name, cells]) => fill(GC, sheetOf(name), cells));
    const at = c.at ?? 'H1';
    if (c.formula !== undefined) {
      const a = parseAddr(at);
      fill(GC, sheetOf(a.sheet), {
        [at.slice(at.lastIndexOf('!') + 1)]: c.formula.startsWith('=')
          ? c.formula
          : '=' + c.formula,
      });
    }
    const read = () => {
      const out: Normalized[] = [];
      for (const raw of c.read ?? [at]) {
        if (raw.startsWith('js:')) {
          let v: unknown;
          try {
            v = new Function('GC', 'wb', 'sheet', `return (${raw.slice(3)});`)(
              GC,
              wb,
              wb.getActiveSheet(),
            );
          } catch (e) {
            v = { thrown: String((e as Error)?.message ?? e) };
          }
          out.push(normalizeDeep(v));
          continue;
        }
        const isF = raw.startsWith('f:');
        const addr = isF ? raw.slice(2) : raw;
        const a = parseAddr(addr);
        const sh = sheetOf(a.sheet);
        for (let r = a.r1; r <= a.r2; r++)
          for (let col = a.c1; col <= a.c2; col++)
            out.push(
              normalize(isF ? sh.getFormula(r, col) : sh.getValue(r, col)),
            );
      }
      return out;
    };
    const stages = [read()];
    const resolveArg = (x: unknown) =>
      typeof x === 'string' && x.startsWith('$enum:')
        ? x
            .slice(6)
            .split('.')
            .reduce((o: any, key) => o?.[key], GC.Spread.Sheets)
        : x;
    for (const step of c.steps ?? []) {
      if ('$call' in step || '$wb' in step || '$js' in step) {
        const st = step as {
          $call?: unknown[];
          $wb?: unknown[];
          $sheet?: string;
          $js?: string;
        };
        if (st.$js)
          new Function('GC', 'wb', 'sheet', st.$js)(
            GC,
            wb,
            wb.getActiveSheet(),
          );
        if (st.$call) {
          const [m, ...args] = st.$call as [string, ...unknown[]];
          const sh = sheetOf(st.$sheet);
          sh[m](...args.map(resolveArg));
        }
        if (st.$wb) {
          const [m, ...args] = st.$wb as [string, ...unknown[]];
          wb[m](...args.map(resolveArg));
        }
        stages.push(read());
        continue;
      }
      for (const [addr, v] of Object.entries(step as SheetCells)) {
        const a = parseAddr(addr);
        fill(GC, sheetOf(a.sheet), {
          [addr.slice(addr.lastIndexOf('!') + 1)]: v,
        });
      }
      stages.push(read());
    }
    return stages;
  } catch (e) {
    return {
      exception: String((e as Error)?.message ?? e)
        .split('\n')[0]!
        .slice(0, 300),
    };
  } finally {
    try {
      wb?.destroy();
    } catch {
      /* ignore */
    }
    el.remove();
  }
}

function same(a: Normalized, b: Normalized): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    if (a === b) return true;
    const scale = Math.max(Math.abs(a), Math.abs(b), 1e-300);
    return Math.abs(a - b) / scale < 1e-12 || Math.abs(a - b) < 1e-15;
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

declare global {
  interface Window {
    __oracle: { ready: boolean; run(cases: OracleCase[]): unknown[] };
  }
}
window.__oracle = {
  ready: true,
  run(cases) {
    const host = document.getElementById('hosts')!;
    return cases.map((c) => {
      const t0 = performance.now();
      const official = runOne(Official, host, c);
      const t1 = performance.now();
      const ours = runOne(Sheetsmith, host, c);
      const t2 = performance.now();
      let pass = false;
      // both threw: equal when the error message (first line, without the "Error: " prefix) matches
      const msg = (x: unknown) =>
        String((x as { exception: string }).exception)
          .split('\n')[0]!
          .replace(/^\w*Error: /, '')
          .trim();
      if (!Array.isArray(official) && !Array.isArray(ours))
        pass = msg(official) === msg(ours);
      else if (
        Array.isArray(official) &&
        Array.isArray(ours) &&
        official.length === ours.length
      )
        pass = official.every(
          (stage, i) =>
            stage.length === ours[i]!.length &&
            stage.every((v, j) => same(v, ours[i]![j]!)),
        );
      return {
        id: c.id,
        pass,
        official,
        ours,
        ms: { official: +(t1 - t0).toFixed(2), ours: +(t2 - t1).toFixed(2) },
      };
    });
  },
};
