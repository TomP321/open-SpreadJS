import type { DataChart } from './data-chart.ts';
import type { Row } from './binding.ts';
import { asRecord } from '../object-access.ts';

export function readRows(chart: DataChart): Row[] | null {
    const config = chart._liveConfig();
    const table = chartTable(chart);
    if (!table) return null;
    const length = Number((table as unknown as { length(): number }).length?.() ?? 0);
    const getter = table as unknown as { get(i: number): Row | undefined };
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
    const workbook = (chart as unknown as { _sheet?: { getParent?(): TableWorkbook | null } })._sheet?.getParent?.();
    const table = workbook?.dataManager?.()?.tables?.[name] ?? null;
    if (table && workbook) hookTableRepaint(table as object, workbook);
    return table;
}

interface TableWorkbook {
    dataManager?(): { tables?: Record<string, unknown> } | null;
    _renderer?(): { schedule?(): void } | null;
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
        const fn = original as (...args: unknown[]) => unknown;
        (asRecord(table))[method] = (...args: unknown[]): unknown => {
            const result = fn.apply(table, args);
            schedule();
            if (result && typeof (result as Promise<unknown>).then === 'function')
                (result as Promise<unknown>).then(schedule, schedule);
            return result;
        };
    }
}

function tableRevision(table: unknown): number {
    return Number((table as { revision?: number } | null)?.revision ?? 0);
}

/** Data fingerprint for the paint cache. */
export function modelFingerprint(chart: DataChart): string {
    const config = chart._liveConfig();
    const table = chartTable(chart);
    return `${(config.tableName ?? '')}|${tableRevision(table)}|${JSON.stringify(config.plots ?? [])}`;
}
