import { resolveConfigType } from './data-chart.ts';
import type { DataChartConfigPanel } from './config-panel.ts';
import { panelState } from './panel-state.ts';
import { dtext } from './panel-captions.ts';

export function buildChartTypeRow(
  receiver: DataChartConfigPanel,
  doc: Document,
): HTMLElement {
  const state = panelState(receiver);
  const typeRow = doc.createElement('div');
  typeRow.setAttribute(
    'style',
    'display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #f2f2f2',
  );
  const typeLabel = doc.createElement('span');
  typeLabel.textContent = dtext('chartType', 'Chart Type');
  const typeSelect = doc.createElement('select');
  typeSelect.className = 'sheetsmith-dc-type';
  typeSelect.setAttribute(
    'style',
    'border:1px solid #d9d9d9;padding:2px 4px;background:#fff;color:#333',
  );
  // The optional script-tag GC global may live on either the document realm or globalThis.
  const enumObject =
    (
      doc.defaultView as
        | {
            GC?: {
              Spread?: {
                Sheets?: {
                  DataCharts?: { DataChartType?: Record<string, string> };
                };
              };
            };
          }
        | undefined
    )?.GC?.Spread?.Sheets?.DataCharts?.DataChartType ??
    (
      globalThis as {
        GC?: {
          Spread?: {
            Sheets?: {
              DataCharts?: { DataChartType?: Record<string, string> };
            };
          };
        };
      }
    ).GC?.Spread?.Sheets?.DataCharts?.DataChartType ??
    {};
  for (const [key, value] of Object.entries(enumObject)) {
    const option = doc.createElement('option');
    option.value = String(value);
    option.textContent = key;
    typeSelect.append(option);
  }
  typeSelect.addEventListener('change', () => {
    const chart = state.chart();
    if (!chart) return;
    const config = chart.getChartConfig();
    if (config.plots[0])
      config.plots[0].type = resolveConfigType(typeSelect.value);
    chart.setChartConfig(config);
  });
  typeRow.append(typeLabel, typeSelect);
  return typeRow;
}
