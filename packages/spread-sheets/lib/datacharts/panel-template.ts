import type { DataChartConfigPanel } from './config-panel.ts';
import { panelState } from './panel-state.ts';
import { dtext, ELEMENT_TAG } from './panel-captions.ts';
import { buildChartTypeRow } from './panel-chart-type.ts';
import { buildChartPropertyList } from './panel-properties.ts';

export function buildChartPanel(receiver: DataChartConfigPanel): void {
  const state = panelState(receiver);
  const doc = state.host!.ownerDocument ?? document;
  const root = doc.createElement(ELEMENT_TAG);
  root.setAttribute(
    'style',
    'display:block;width:100%;height:100%;background:#ffffff;color:#333;font:12px/1.5 Calibri,"Segoe UI",Arial,sans-serif;border:1px solid #e3e3e3;box-sizing:border-box;overflow-y:auto',
  );
  const tabs = doc.createElement('div');
  tabs.setAttribute(
    'style',
    'display:flex;align-items:center;gap:18px;padding:8px 12px;border-bottom:1px solid #eee',
  );
  tabs.append(
    state.tabLabel(doc, dtext('inspector', 'Inspector'), true),
    state.tabLabel(doc, dtext('dataBinding', 'Data Binding'), false),
  );
  const typeRow = buildChartTypeRow(receiver, doc);
  const search = doc.createElement('input');
  search.setAttribute(
    'placeholder',
    dtext('searchProperties', 'Search property name here...'),
  );
  search.setAttribute(
    'style',
    'width:calc(100% - 24px);margin:8px 12px;padding:4px 6px;border:1px solid #ddd;border-radius:2px',
  );
  const list = buildChartPropertyList(receiver, doc, search);
  root.append(tabs, typeRow, search, list);
  state.host!.append(root);
  state.root = root;
  // The custom editor element exposes a panel back-reference not declared in HTMLElementTagNameMap.
  (root as unknown as { panel: DataChartConfigPanel }).panel = receiver;
}
