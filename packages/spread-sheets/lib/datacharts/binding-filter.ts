import type { RowList, Row } from './bound-types.ts';
import type { IFilterOption } from './types.ts';
import { isFilterGroup } from './types.ts';
import { formatCell, toNumber } from './binding-format.ts';

/** Apply a filter option tree to the rows. */
export function applyFilter(rows: RowList, filter: IFilterOption | undefined): RowList {
    if (!filter) return rows;
    if (isFilterGroup(filter)) {
        const parts = filter.conditions.map(cond => applyFilter(rows, cond));
        const isAnd = String(filter.operate).toUpperCase() === 'AND';
        if (isAnd) {
            let result = rows;
            for (const part of parts) {
                const keep = new Set(part);
                result = result.filter(row => keep.has(row));
            }
            return result;
        }
        const union = new Set<Row>();
        for (const part of parts) for (const row of part) union.add(row);
        return rows.filter(row => union.has(row));
    }
    const field = filter.field;
    const operate = String(filter.operate);
    const ignoreCase = !!filter.ignoreCase;
    const values = Array.isArray(filter.value) ? filter.value : [filter.value];
    const matched = rows.filter(row => {
        const cell = row[field];
        switch (operate) {
            case 'In': return values.some(v => compareEqual(cell, v, ignoreCase));
            case 'EqualsTo': return values.some(v => compareEqual(cell, v, ignoreCase));
            case 'NotEqualsTo': return !values.some(v => compareEqual(cell, v, ignoreCase));
            case 'GreaterThan': return compareOrder(cell, values[0]) > 0;
            case 'GreaterThanOrEqualsTo': return compareOrder(cell, values[0]) >= 0;
            case 'LessThan': return compareOrder(cell, values[0]) < 0;
            case 'LessThanOrEqualsTo': return compareOrder(cell, values[0]) <= 0;
            case 'Contains': return textOf(cell, ignoreCase).includes(textOf(values[0], ignoreCase));
            case 'StartsWith': return textOf(cell, ignoreCase).startsWith(textOf(values[0], ignoreCase));
            case 'EndsWith': return textOf(cell, ignoreCase).endsWith(textOf(values[0], ignoreCase));
            default: return true;
        }
    });
    return filter.excludeMatched ? rows.filter(row => !matched.includes(row)) : matched;
}

function textOf(value: unknown, ignoreCase: boolean): string {
    const text = formatCell(value);
    return ignoreCase ? text.toLowerCase() : text;
}

function compareEqual(cell: unknown, value: unknown, ignoreCase: boolean): boolean {
    if (cell instanceof Date || value instanceof Date) {
        const left = cell instanceof Date ? cell.getTime() : toNumber(cell);
        const right = value instanceof Date ? value.getTime() : toNumber(value);
        return left === right;
    }
    if (typeof cell === 'number' || typeof value === 'number') {
        if (typeof cell === 'string' && cell.trim() !== '' && !Number.isFinite(Number(cell))) return ignoreCaseText(cell, value, ignoreCase);
        return toNumber(cell) === toNumber(value);
    }
    return ignoreCaseText(cell, value, ignoreCase);
}

function ignoreCaseText(cell: unknown, value: unknown, ignoreCase: boolean): boolean {
    const left = String(cell ?? '');
    const right = String(value ?? '');
    return ignoreCase ? left.toLowerCase() === right.toLowerCase() : left === right;
}

function compareOrder(cell: unknown, value: unknown): number {
    if (cell instanceof Date || value instanceof Date) {
        const left = cell instanceof Date ? cell.getTime() : toNumber(cell);
        const right = value instanceof Date ? value.getTime() : toNumber(value);
        return left - right;
    }
    if (typeof cell === 'number' || typeof value === 'number') return toNumber(cell) - toNumber(value);
    return String(cell ?? '').localeCompare(String(value ?? ''));
}
