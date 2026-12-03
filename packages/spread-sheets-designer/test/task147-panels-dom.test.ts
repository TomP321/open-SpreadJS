// @vitest-environment jsdom
/**
 * TASK 147: the three dock side panels (Selection Pane, Threaded Comments, PivotTable Field
 * List) must reproduce the trial's DOM structure (measured live: `.probe/t147-r12-*.json` and
 * the battery keys `panels.selPane.tree`, `panels.comments.tree`, `panels.pivot.panel`):
 * dv-stack (`gc-designer-component-container gc-designer-flex-default`, tab rail FIRST), each
 * pane `gc-designer-panel gc-designer-<pane> gc-designer-dock-panel > div > resize-container >
 * panel-dialog-container(+right-border) > [icon close button (no text node), content]`, and the
 * comments panel's toolbar (icon "New", "N items", icon-only funnel with the Reset All /
 * Filter By checkbox dropdown — Reset All clears the FILTER, not the threads).
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { DockStack } from '../lib/dock-stack.tsx';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
(globalThis as { GC?: unknown }).GC = GC;
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null, configurable: true });

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  const d: Record<string, unknown> = {
    getWorkbook: () => workbook,
    subscribe: (cb: () => void) => { listeners.add(cb); return (): void => { listeners.delete(cb); }; },
    getVersion: () => version,
    invalidate: () => { version++; for (const cb of [...listeners]) cb(); },
    resources: englishResources,
    executeSpecial: (_name: string, _arg: unknown) => undefined,
    commentUi: () => ({ openThread: () => undefined, insertComment: () => undefined }),
    _dockPanes: [] as string[],
    _dockActive: null as string | null,
    pivotFieldListMounted: false,
  };
  return d;
}

describe('dock side panels reproduce the trial structure (TASK 147)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: Record<string, unknown>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  const render = (): void => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(DesignerContext.Provider, { value: designer as never }, React.createElement(DockStack))));
  };

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy?.();
  });

  const stack = () => host.querySelector<HTMLElement>('.gc-designer-dv-stack-container')!;

  it('dv-stack carries gc-designer-flex-default and the tab rail renders BEFORE the panes (panels.selPane.opened.cls)', () => {
    (designer._dockPanes as string[]).push('threaded', 'selection');
    designer._dockActive = 'selection';
    render();
    expect(stack().className).toContain('gc-designer-component-container');
    expect(stack().className).toContain('gc-designer-flex-default');
    expect(stack().firstElementChild?.className).toContain('gc-designer-dv-stack-tab-container');
    const icons = [...host.querySelectorAll('.gc-designer-dv-stack-icon')].map((e) => e.className.replace('gc-designer-dv-stack-icon ', ''));
    expect(icons).toEqual(['gc-designer-threaded-comment-button-icon', 'gc-designer-selection-pane-ribbon']);
  });

  it('selection pane nests panel > div > resize-container > panel-dialog-container > [icon close, side panel] (panels.selPane.tree)', () => {
    (designer._dockPanes as string[]).push('selection');
    designer._dockActive = 'selection';
    render();
    const pane = stack().querySelector<HTMLElement>('.gc-designer-selection-pane')!;
    expect(pane.className).toContain('gc-designer-panel');
    expect(pane.className).toContain('gc-designer-dock-panel');
    const dialog = pane.querySelector<HTMLElement>('.gc-designer-panel-dialog-container')!;
    expect(dialog.className).toContain('gc-designer-panel-right-border');
    expect(pane.firstElementChild?.firstElementChild?.className).toContain('gc-designer-resize-container');
    const close = dialog.firstElementChild as HTMLElement;
    expect(close.className).toContain('gc-designer-panel-dialog-close-button-container');
    const image = close.querySelector<HTMLElement>('.gc-designer-panel-dialog-close-button-image')!;
    expect(image.textContent).toBe(''); // icon only: no "×" text node (the trial's image div is empty)
    expect(image.querySelector('svg')).toBeTruthy();
    const side = dialog.children[1] as HTMLElement;
    expect(side.className).toContain('gc-designer-selection-side-panel');
    expect(side.className).toContain('gc-designer-component-container-vertical');
    expect(side.className).toContain('gc-designer-flex-default');
    expect(side.querySelector('.gc-designer-panel-title .gc-designer-text')?.textContent).toBe('Selection');
    expect(side.querySelector('.gc-tab-selection-pane-show .gc-image-button .image-container.icon-left .button-text')?.textContent).toBe('Show All');
    expect(pane.getAttribute('data-open')).toBeNull();
  });

  it('comments panel: trial frame, "N items" counter and the checkbox filter dropdown; empty list shows no "No comments" text (panels.comments.tree)', () => {
    (designer._dockPanes as string[]).push('threaded');
    designer._dockActive = 'threaded';
    render();
    const pane = stack().querySelector<HTMLElement>('.gc-designer-threaded-comment-panel.gc-designer-panel')!;
    const side = pane.querySelector<HTMLElement>('.gc-designer-threaded-comment-side-panel')!;
    expect(side.querySelector(':scope > .gc-designer-panel-title .gc-designer-text')?.textContent).toBe('Threaded Comments');
    const header = side.querySelector<HTMLElement>('.gc-threaded-comment-panel-side-panel .gc-threaded-comment-panel-fixed-header')!;
    expect(header.querySelector('.gc-tab-threaded-comment-panel-show')?.textContent).toContain('New');
    expect(header.querySelector('.gc-tab-threaded-comment-panel-item')?.textContent).toBe('0 items');
    expect(side.querySelector('.gc-designer-threaded-comment-empty')).toBeNull(); // the trial leaves the list empty

    const sheet = workbook.getActiveSheet();
    act(() => { sheet.threadedComments.add(1, 1); sheet.threadedComments.add(3, 2); (designer.invalidate as () => void)(); });
    expect(header.querySelector('.gc-tab-threaded-comment-panel-item')?.textContent).toBe('2 items');
    const items = side.querySelectorAll('.gc-threaded-comment-panel-scrollable-container > .gc-threaded-comment-panel > .gc-threaded-comment-panel-item');
    expect(items.length).toBe(2);
    expect(items[0].querySelector('.gc-ui-threaded-comment-container')).toBeTruthy();
    expect(items[0].textContent).toContain('B2');

    // funnel -> dropdown: Reset All section, "Filter By" separator, three checkbox options.
    act(() => (header.querySelector<HTMLElement>('.gc-tab-threaded-comment-panel-filter')!).click());
    const dd = header.querySelector<HTMLElement>('.gc-threaded-comment-panel-filter-dropdown')!;
    expect(dd.querySelector('.gc-threaded-comment-panel-filter-reset-text')?.textContent).toBe('Reset All');
    expect(dd.querySelector('.gc-threaded-comment-panel-filter-separator')?.textContent).toBe('Filter By');
    const options = [...dd.querySelectorAll('.gc-threaded-comment-panel-filter-checkbox')];
    expect(options.length).toBe(3);
    expect(dd.textContent).toContain('@mentions Me');
    expect(dd.textContent).toContain('Active Only');
    expect(dd.textContent).toContain('Resolved Only');

    // checking "Active Only" filters; "Reset All" clears the FILTER and must keep the threads.
    const activeOption = [...dd.querySelectorAll<HTMLElement>('.gc-threaded-comment-panel-filter-option')].find((o) => o.textContent?.includes('Active Only'))!;
    act(() => activeOption.click());
    expect(header.querySelector('.gc-tab-threaded-comment-panel-item')?.textContent).toBe('2 items');
    expect(header.querySelector('.gc-threaded-comment-panel-filter-checkbox-checked')).toBeTruthy();
    const resetOption = [...header.querySelectorAll<HTMLElement>('.gc-threaded-comment-panel-filter-option')].find((o) => o.textContent?.includes('Reset All'))!;
    act(() => resetOption.click());
    expect(sheet.threadedComments.all().length).toBe(2);
    expect(header.querySelector('.gc-threaded-comment-panel-filter-checkbox-checked')).toBeNull();
  });
});
