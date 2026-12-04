import type { JsonRecord as FloatingProps } from '../../serialization.ts';
import type { Chart } from './chart.ts';

export interface ChartPrivateState {
    props: FloatingProps;
    element?: HTMLElement;
    _canvas?: HTMLCanvasElement;
    _lnReady: boolean;
    _lnTimer?: ReturnType<typeof setTimeout>;
    _normalizedDataRange(): string;
    _rebuildSpace(colorScheme?: [number, string[]]): void;
}

// Same receiver, not a copy: private state and prototype remain on Chart.
export function chartState(receiver: Chart): Omit<Chart, never> & ChartPrivateState {
    // The internal view exposes only the private members used by the moved implementations.
    return receiver as unknown as Omit<Chart, never> & ChartPrivateState;
}
