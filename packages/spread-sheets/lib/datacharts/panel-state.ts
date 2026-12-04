import type { DataChart } from './data-chart.ts';
import type { DataChartConfigPanel } from './config-panel.ts';

export interface DataChartConfigPanelPrivateState {
    root: HTMLElement | null;
    host: HTMLElement | null;
    chart(): DataChart | null;
    tabLabel(doc: Document, text: string, active: boolean): HTMLElement;
    section(doc: Document, name: string): HTMLElement;
}

// Same receiver, not a copy: private state and prototype remain on DataChartConfigPanel.
export function panelState(receiver: DataChartConfigPanel): Omit<DataChartConfigPanel, never> & DataChartConfigPanelPrivateState {
    // The internal view exposes only the private members used by the moved implementations.
    return receiver as unknown as Omit<DataChartConfigPanel, never> & DataChartConfigPanelPrivateState;
}
