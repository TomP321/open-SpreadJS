import type { DesignerApi } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

/** Translate the add-on's English captions on mount and after it rebuilds its DOM. */
export function observePivotPanelLanguage(
  designer: DesignerApi,
  host: HTMLElement,
) {
  const enMap: [string, string, string][] = [
    ['h2', 'title', 'PivotTable Fields'],
    ['.gc-panel-fields-title', 'choose', 'Choose fields to add to report'],
    ['.gc-panel-areas-title', 'drag', 'Drag fields between areas below:'],
    ['.gc-panel-defer-layout-label', 'defer', 'Defer Layout Update'],
    ['.gc-panel-area-item-title-text', '', ''],
  ];
  const areaMap: Record<string, string> = {
    Filters: 'areaFilters',
    Columns: 'areaColumns',
    Rows: 'areaRows',
    Values: 'areaValues',
  };
  const localize = (): void => {
    const translate = (key: string): string =>
      resolveText(`\${res.pivotPanel.${key}}`, designer.resources);
    for (const [selector, key, en] of enMap) {
      if (!key) continue;
      host.querySelectorAll(selector).forEach((node) => {
        if (node.textContent?.trim() === en) {
          const translation = translate(key);
          if (translation && translation !== en) node.textContent = translation;
        }
      });
    }
    host.querySelectorAll('.gc-panel-area-item-title-text').forEach((node) => {
      const en = node.textContent?.trim() ?? '';
      const key = areaMap[en];
      if (key) {
        const translation = translate(key);
        if (translation && translation !== en) node.textContent = translation;
      }
    });
    host
      .querySelectorAll<HTMLInputElement>('input.gc-panel-search-input')
      .forEach((node) => {
        const input = node;
        if (input.placeholder === 'Search') {
          const translation = translate('search');
          if (translation && translation !== 'Search')
            input.placeholder = translation;
        }
      });
    host.querySelectorAll('button, .gc-panel-button').forEach((node) => {
      const en = node.textContent?.trim() ?? '';
      if (en === 'Update') {
        const translation = translate('update');
        if (translation && translation !== en) node.textContent = translation;
      }
      if (node.getAttribute('title') === 'Add a new view') {
        const translation = translate('addView');
        if (translation && translation !== 'Add a new view')
          node.setAttribute('title', translation);
      }
      if (node.getAttribute('title') === 'Apply the view') {
        const translation = translate('applyView');
        if (translation && translation !== 'Apply the view')
          node.setAttribute('title', translation);
      }
    });
    host.querySelectorAll('div, span').forEach((node) => {
      if (
        node.childElementCount === 0 &&
        node.textContent?.trim() === 'Views'
      ) {
        const translation = translate('views');
        if (translation && translation !== 'Views')
          node.textContent = translation;
      }
    });
    host.querySelectorAll('div, span').forEach((node) => {
      if (
        node.childElementCount === 0 &&
        node.textContent?.trim() === 'No matches'
      ) {
        const translation = translate('noMatches');
        if (translation && translation !== 'No matches')
          node.textContent = translation;
      }
    });
  };
  localize();
  const observer = new MutationObserver(localize);
  observer.observe(host, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  return { localize, disconnect: () => observer.disconnect() };
}
