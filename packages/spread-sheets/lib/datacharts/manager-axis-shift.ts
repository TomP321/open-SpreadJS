import { Events } from '../events.ts';
import type { DataChartManager } from './manager.ts';
import { managerState } from './manager-state.ts';

export function bindDataChartAxisShift(receiver: DataChartManager): void {
    const state = managerState(receiver);
    if (state.shiftBound || !state.sheet) return;
    state.shiftBound = true;
    const sheet = state.sheet;
    const handle = (axis: 'row' | 'col') => (_sender: unknown, info: { sheet?: unknown; propertyName?: unknown; count?: unknown; row?: number; col?: number } | undefined) => {
        if (!info || sheet !== info.sheet) return;
        const property = String(info.propertyName ?? '');
        if (!/^(add|delete)(Rows|Columns)$/.test(property)) return;
        const index = Number(info[axis] ?? 0);
        const amount = Number(info.count ?? 0);
        const remove = property.startsWith('delete');
        for (const item of state.items) item._shiftAxis(axis, index, amount, remove);
        sheet._view()?.schedule();
    };
    sheet.bind(Events.RowChanged, handle('row') as never);
    sheet.bind(Events.ColumnChanged, handle('col') as never);
}
