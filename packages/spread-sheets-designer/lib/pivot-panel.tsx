/**
 * The right-docked "PivotTable Fields" panel of the designer (TASK 47 item 2)
 * and its field-settings popup menu. The panel body is the core
 * `GC.Spread.Pivot.PivotPanel` (fields list with checkboxes, the four drag
 * areas, Defer Layout Update and Views); this shell provides the trial's dock
 * wrapper, the title-bar close button and the chevron menu (Move …, Remove
 * Field, Field/Value Field Settings…) over the panel's own DOM.
 */
import React, { type FC, useEffect, useRef } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import type { DesignerApi } from './designer-api.ts';
import { activatePivotAtPanelDrop, pivotPanelTable, type PivotTable } from './pivot-designer.ts';
import { dockPaneVisible, setDockPane } from './dock-panes.ts';
import { pivotNamespace } from './core-internals.ts';
import { resolveText } from './resolve.ts';
import { PanelFrame } from './panel-frame.tsx';

interface PivotPanelLike {
  attach(pivotTable: PivotTable): void;
  destroy(): void;
  _element(): HTMLElement | null;
}
type PivotPanelCtor = new (name: string, pivotTable: PivotTable, host: HTMLElement) => PivotPanelLike;

function panelCtor(d: DesignerApi): PivotPanelCtor | null {
  // The built-in field-list panel is mounted by the pivot add-on; the designer's
  // core contract types its `host` as `HTMLDivElement` while we pass the panel
  // host `<div>`, so widen through `unknown` before applying our own ctor shape.
  const panel: unknown = pivotNamespace(d.gc).PivotPanel;
  return (panel as PivotPanelCtor | undefined) ?? null;
}

export const PivotFieldListPanel: FC = () => {
  const d = useDesigner();
  useDesignerVersion();
  const hostRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<PivotPanelLike | null>(null);
  const pivot = pivotPanelTable(d);
  const pivotName = pivot?.name() ?? '';
  const attachedPivotRef = useRef<PivotTable | null>(null);
  useEffect(() => {
    const host = hostRef.current;
    const Ctor = panelCtor(d);
    if (!host || !Ctor || !pivot) return;
    if (!panelRef.current) panelRef.current = new Ctor('pivotFieldList', pivot, host);
    else panelRef.current.attach(pivot);
    attachedPivotRef.current = pivot;
    wireItemMenus(d, host);
  }, [d, pivot, pivotName]);
  // TASK 77: after the core panel's own drop handlers (the event bubbles up to the host) the
  // trial activates the pivot — the grid selection jumps to its top-left cell for EVERY drop
  // onto the panel, even while the panel is hidden (probes t77-item2/t77-reopen/t77-panelact:
  // `after drag` selection [2,0,1,1] on the trial in all three flows). The follow rule (bound
  // to SelectionChanged) then re-opens the panel while follow mode is armed; with follow
  // disarmed the selection still jumps but the panel stays closed (t77-panelact-official).
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const onDrop = (): void => {
      const target = attachedPivotRef.current;
      if (target) activatePivotAtPanelDrop(d, target);
    };
    host.addEventListener('drop', onDrop);
    return () => host.removeEventListener('drop', onDrop);
  }, [d]);
  const close = (): void => {
    // Trial: the panel's X button is a manual close — the panel stops following the selection
    // until a pivot is created or the Field List command opens it again (probe t77-manualclose).
    setDockPane(d, 'pivot', false);
    d._pivotFieldListFollow = false;
    d._pivotFieldListName = null;
  };
  /** The panel's own DOM belongs to the core add-on (English `TEXT` constants);
   * the language packages translate it here after mount (TASK 87): a Mutation
   * observer replaces each known English caption with the `pivotPanel.*`
   * resource value. With the English resources the replacement is the identity,
   * so the English panel DOM stays untouched. */
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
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
      host.querySelectorAll('input.gc-panel-search-input').forEach((node) => {
        const input = node as HTMLInputElement;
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
    return () => observer.disconnect();
  }, [d]);
  // Trial behaviour: after the first open the panel stays mounted and is only hidden (TASK 77:
  // it is also hidden while another pane of the dock stack is the visible one).
  // TASK 147: the field list uses the shared panel frame (resize-container > panel-dialog-container,
  // close button inside it), the `gc-designer-pivot-table-fields` class moves to the content element
  // (that is how the official nests it: `pivot-table-panel > ... > panel-dialog-container > pivot-table-fields`).
  return (
    <PanelFrame
      pane="gc-designer-pivot-table-panel"
      closeLabel={resolveText('${res.panels.close}', d.resources) || 'Close'}
      onClose={close}
      style={d.pivotFieldListOpen && dockPaneVisible(d, 'pivot') ? undefined : { display: 'none' }}
    >
      <div className="gc-designer-pivot-table-fields">
        <div className="gc-designer-pivot-table-fields-host" ref={hostRef} />
      </div>
    </PanelFrame>
  );
};

/* The chevrons of the core panel (`.gc-panel-field-area-list-item-dropdown` /
 * `.gc-panel-field-dropdown`) open the trial's field-settings menu; clicking
 * the item body of the list keeps the core checkbox/drag behaviour untouched. */

function wireItemMenus(d: DesignerApi, root: HTMLElement): void {
  if (root.dataset.pivotMenuWired) return;
  root.dataset.pivotMenuWired = '1';
  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const chevron = target.closest<HTMLElement>('.gc-panel-field-area-list-item-dropdown, .gc-panel-field-dropdown');
    if (!chevron) return;
    event.preventDefault();
    event.stopPropagation();
    const item = chevron.closest<HTMLElement>('.gc-panel-area-item, .gc-panel-all-field-item');
    if (!item) return;
    const name = item.dataset.displayname ?? item.dataset.name ?? '';
    if (!name) return;
    const rect = chevron.getBoundingClientRect();
    d._pivotItemMenu = { fieldName: name, x: rect.left, y: rect.bottom + 2, nonce: (d._pivotItemMenu?.nonce ?? 0) + 1 };
    d.invalidate();
  });
}

export { PivotItemMenu } from './pivot-ui/item-menu.tsx';
export { pivotItemMenuItems } from './pivot-ui/item-menu-model.ts';
