import type { DataChartConfigPanel } from './config-panel.ts';
import { ELEMENT_TAG } from './panel-captions.ts';

export const instances = new WeakMap<HTMLElement, DataChartConfigPanel>();

export function resolveHost(host: HTMLElement | string): HTMLElement | null {
  if (typeof host !== 'string') return host;
  return (
    document.getElementById(host) ?? document.querySelector<HTMLElement>(host)
  );
}

export function ensureElementDefined(): void {
  if (typeof customElements === 'undefined' || customElements.get(ELEMENT_TAG))
    return;
  class DataChartConfigEditor extends HTMLElement {
    panel: DataChartConfigPanel | null = null;
    connectedCallback(): void {
      this.panel?.refresh();
    }
  }
  customElements.define(ELEMENT_TAG, DataChartConfigEditor);
}
