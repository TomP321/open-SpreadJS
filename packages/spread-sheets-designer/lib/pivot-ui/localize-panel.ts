import type { DesignerApi } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

/** Translate the add-on's English captions on mount and after it rebuilds its DOM. */
export function observePivotPanelLanguage(d: DesignerApi, host: HTMLElement) {
  const enMap: [string, string, string][] = [
    ['h2', 'title', 'PivotTable Fields'],
    ['.gc-panel-fields-title', 'choose', 'Choose fields to add to report'],
    ['.gc-panel-areas-title', 'drag', 'Drag fields between areas below:'],
    ['.gc-panel-defer-layout-label', 'defer', 'Defer Layout Update'],
    ['.gc-panel-area-item-title-text', '', ''],
  ];
  const areaMap: Record<string, string> = { Filters: 'areaFilters', Columns: 'areaColumns', Rows: 'areaRows', Values: 'areaValues' };
  const localize = (): void => {
    const tr = (key: string): string => resolveText(`\${res.pivotPanel.${key}}`, d.resources);
    for (const [sel, key, en] of enMap) {
      if (!key) continue;
      host.querySelectorAll(sel).forEach((node) => { if (node.textContent?.trim() === en) { const v = tr(key); if (v && v !== en) node.textContent = v; } });
    }
    host.querySelectorAll('.gc-panel-area-item-title-text').forEach((node) => {
      const en = node.textContent?.trim() ?? '';
      const key = areaMap[en];
      if (key) { const v = tr(key); if (v && v !== en) node.textContent = v; }
    });
    host.querySelectorAll<HTMLInputElement>('input.gc-panel-search-input').forEach((node) => {
      const input = node;
      if (input.placeholder === 'Search') { const v = tr('search'); if (v && v !== 'Search') input.placeholder = v; }
    });
    host.querySelectorAll('button, .gc-panel-button').forEach((node) => {
      const en = node.textContent?.trim() ?? '';
      if (en === 'Update') { const v = tr('update'); if (v && v !== en) node.textContent = v; }
      if (node.getAttribute('title') === 'Add a new view') { const v = tr('addView'); if (v && v !== 'Add a new view') node.setAttribute('title', v); }
      if (node.getAttribute('title') === 'Apply the view') { const v = tr('applyView'); if (v && v !== 'Apply the view') node.setAttribute('title', v); }
    });
    host.querySelectorAll('div, span').forEach((node) => { if (node.childElementCount === 0 && node.textContent?.trim() === 'Views') { const v = tr('views'); if (v && v !== 'Views') node.textContent = v; } });
    host.querySelectorAll('div, span').forEach((node) => { if (node.childElementCount === 0 && node.textContent?.trim() === 'No matches') { const v = tr('noMatches'); if (v && v !== 'No matches') node.textContent = v; } });
  };
  localize();
  const observer = new MutationObserver(localize);
  observer.observe(host, { childList: true, subtree: true, characterData: true });
  return { localize, disconnect: () => observer.disconnect() };
}
