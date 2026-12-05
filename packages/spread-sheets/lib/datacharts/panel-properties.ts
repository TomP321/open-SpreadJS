import type { DataChartConfigPanel } from './config-panel.ts';
import { panelState } from './panel-state.ts';
import { SECTIONS } from './panel-captions.ts';

export function buildChartPropertyList(receiver: DataChartConfigPanel, doc: Document, search: HTMLInputElement): HTMLElement {
    const state = panelState(receiver);
    const list = doc.createElement('div');
    list.className = 'sheetsmith-dc-panel-list';
    for (const name of SECTIONS) {
        const section = state.section(doc, name);
        if (name === 'Title') {
            const titleInput = doc.createElement('input');
            titleInput.className = 'sheetsmith-dc-title';
            titleInput.setAttribute('style', 'width:100%;box-sizing:border-box;padding:3px;border:1px solid #ddd');
            titleInput.addEventListener('input', () => {
                const chart = state.chart();
                if (!chart) return;
                const config = chart.getChartConfig();
                config.config ??= {};
                config.config.header ??= {};
                config.config.header.title = titleInput.value || undefined;
                if (!config.config.header.title) delete config.config.header.title;
                chart.setChartConfig(config);
            });
            section.append(titleInput);
        }
        list.append(section);
    }
    search.addEventListener('input', () => {
        const query = search.value.toLowerCase();
        // Every section appended above is an HTMLElement; HTMLCollection exposes only Element.
        for (const child of Array.from(list.children))
            (child as HTMLElement).style.display = !query || child.textContent!.toLowerCase().includes(query) ? '' : 'none';
    });
    return list;
}
