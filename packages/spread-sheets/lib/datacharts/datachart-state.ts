import type { Worksheet } from '../worksheet.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import type { IDataChartConfig } from './types.ts';
import type { AnchorSnapshot } from './chart-anchor-types.ts';
import type { JsonRecord as FloatingProps } from '../serialization.ts';
import type { DataChart } from './data-chart.ts';

export interface DataChartPrivateState {
    props: FloatingProps;
    _config: IDataChartConfig;
    _canvas?: HTMLCanvasElement;
    _element?: HTMLElement;
    _tooltip?: HTMLElement;
    _changed(): void;
    _rows(): ReturnType<Worksheet['_rowLayout']> | undefined;
    _cols(): ReturnType<Worksheet['_columnLayout']> | undefined;
    _derived(): AnchorSnapshot;
    _setPixel(key: 'x' | 'y' | 'width' | 'height', value: number): DataChart;
    _hover(event: PointerEvent, view: WorkbookRenderer): void;
    _ensureTooltip(element: HTMLElement): HTMLElement;
    _hideTooltip(): void;
}

// Same receiver, not a copy: private state and prototype remain on DataChart.
export function datachartState(receiver: DataChart): Omit<DataChart, never> & DataChartPrivateState {
    // The internal view exposes only the private members used by the moved implementations.
    return receiver as unknown as Omit<DataChart, never> & DataChartPrivateState;
}
