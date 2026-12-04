import type { RowList, Row } from './bound-types.ts';
import type { ICategoryEncodingOption } from './types.ts';
import { formatCell, formatDate } from './binding-format.ts';

export function groupBy(rows: RowList, key: (row: Row) => string): Map<string, RowList> {
    const groups = new Map<string, RowList>();
    for (const row of rows) {
        const k = key(row);
        const bucket = groups.get(k);
        if (bucket) bucket.push(row);
        else groups.set(k, [row]);
    }
    return groups;
}

/** Category label for a row (date modes bucket dates into calendar units). */
export function categoryKey(row: Row, category: ICategoryEncodingOption | undefined): string {
    if (!category) return '';
    const raw = row[category.field];
    const mode = category.dateMode;
    if (mode !== undefined && raw instanceof Date) return dateBucket(raw, mode);
    return formatCell(raw);
}

function dateBucket(date: Date, mode: number): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const y = date.getFullYear();
    switch (mode) {
        case 7: return `${y}`;
        case 8: return `${y}-Q${Math.floor(date.getMonth() / 3) + 1}`;
        case 6: return `${y}-${pad(date.getMonth() + 1)}`;
        case 5: {
            const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            const weekday = (day.getDay() + 6) % 7; // Monday first
            day.setDate(day.getDate() - weekday);
            return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
        }
        case 4: return formatDate(date);
        case 3: return `${formatDate(date)} ${pad(date.getHours())}:00`;
        case 2: return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
        case 1: return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
        default: return date.toISOString();
    }
}
