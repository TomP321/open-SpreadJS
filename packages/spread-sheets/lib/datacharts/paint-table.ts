import type { DataChart } from './data-chart.ts';
import type { Row } from './binding.ts';
import { asRecord } from '../object-access.ts';

export function readRows(chart: DataChart): Row[] | null {
    const config = chart._liveConfig();
    const table = chartTable(chart);
    if (!table) return null;
    // The table is obtained from a loosely typed data manager; use its structural row-access contract.
    const getter = table as { length?(): number; get(i: number): Row | undefined };
    const length = Number(getter.length?.() ?? 0);
    const rows: Row[] = [];
    for (let i = 0; i < length; i++) {
        const row = getter.get(i);
        if (row) rows.push(row);
    }
    void config;
    return rows;
}

export function chartTable(chart: DataChart): unknown | null {
    const name = chart._liveConfig().tableName;
    if (!name) return null;
    // WorkbookHost omits the optional data-manager extension supplied by the live workbook.
    const workbook = chart._sheet?.getParent?.() as TableWorkbook | null | undefined;
    const table = workbook?.dataManager?.()?.tables?.[name] ?? null;
    if (table && workbook) hookTableRepaint(table, workbook);
    return table;
}

interface TableWorkbook {
    dataManager?(): { tables?: Record<string, object> } | null;
    _renderer?(): { schedule?(): void } | null | undefined;
}

/**
 * Trial behaviour: mutating a bound GC.Data table repaints the data charts.
 * Our GC.Data tables are plain models, so the resolved instance (never the
 * class) gets a thin wrapper on its mutators to schedule one renderer pass.
 */
const repaintHooked = new WeakMap<object, WeakSet<object>>();
function hookTableRepaint(table: object, workbook: TableWorkbook): void {
    let owners = repaintHooked.get(table);
    if (!owners) { owners = new WeakSet(); repaintHooked.set(table, owners); }
    if (owners.has(workbook)) return;
    owners.add(workbook);
    const schedule = (): void => { try { workbook._renderer?.()?.schedule?.(); } catch { /* headless */ } };
    for (const method of ['insertItem', 'updateItem', 'removeItems', 'saveItem', 'resetItem', 'fetch']) {
        const original = (asRecord(table))[method];
        if (typeof original !== 'function') continue;
        // typeof verifies callability, but cannot express the table's variadic mutation signature.
        const fn = original as (...args: unknown[]) => unknown;
        (asRecord(table))[method] = (...args: unknown[]): unknown => {
            const result = fn.apply(table, args);
            schedule();
            // Mutators may return a duck-typed thenable from another realm.
            const pending = result as Promise<unknown> | null | undefined;
            if (pending && typeof pending.then === 'function') pending.then(schedule, schedule);
            return result;
        };
    }
}

function tableRevision(table: unknown): number {
    return Number(asRecord(table)?.revision ?? 0);
}

/** Data fingerprint for the paint cache. */
export function modelFingerprint(chart: DataChart): string {
    const config = chart._liveConfig();
    const table = chartTable(chart);
    return `${(config.tableName ?? '')}|${tableRevision(table)}|${JSON.stringify(config.plots ?? [])}`;
}
