import { useCallback, useRef } from 'react';
import type { DesignerApi } from '../designer-api.ts';
import { activatePivotAtPanelDrop, pivotPanelTable, type PivotTable } from '../pivot-designer.ts';
import { useDesigner } from '../store.ts';
import { pivotNamespace } from '../core-internals.ts';
import { observePivotPanelLanguage } from './localize-panel.ts';
import { wireItemMenus } from './wire-item-menus.ts';

interface PivotPanelLike {
  attach(pivotTable: PivotTable): void;
  destroy(): void;
}
type PivotPanelCtor = new (name: string, pivotTable: PivotTable, host: HTMLElement) => PivotPanelLike;

function panelCtor(d: DesignerApi): PivotPanelCtor | null {
  // The pivot add-on installs this constructor dynamically; it accepts our div host.
  const panel: unknown = pivotNamespace(d.gc).PivotPanel;
  return (panel as PivotPanelCtor | undefined) ?? null;
}

function mountPanelHost(d: DesignerApi, host: HTMLDivElement) {
  let panel: PivotPanelLike | null = null;
  let attachedPivot: PivotTable | null = null;
  let unwireMenus: (() => void) | undefined;
  // TASK 77: after the core's drop handlers, activate the attached pivot even
  // while the dock pane is hidden; the selection-follow rule decides visibility.
  const onDrop = (): void => {
    if (attachedPivot) activatePivotAtPanelDrop(d, attachedPivot);
  };
  host.addEventListener('drop', onDrop);
  const language = observePivotPanelLanguage(d, host);

  return {
    designer: d,
    host,
    attach(pivot: PivotTable | null): void {
      const Ctor = panelCtor(d);
      if (!Ctor || !pivot) return;
      if (!panel) panel = new Ctor('pivotFieldList', pivot, host);
      else panel.attach(pivot);
      attachedPivot = pivot;
      unwireMenus ??= wireItemMenus(d, host);
      language.localize();
    },
    dispose(): void {
      language.disconnect();
      host.removeEventListener('drop', onDrop);
      unwireMenus?.();
      panel?.destroy();
    },
  };
}

export function usePivotPanelHost() {
  const d = useDesigner();
  const pivot = pivotPanelTable(d);
  const mounted = useRef<ReturnType<typeof mountPanelHost> | null>(null);
  const pivotName = pivot?.name() ?? '';
  // The inner ref resynchronizes the existing imperative instance when the
  // target (including its name) changes; a ref refresh is not a panel unmount.
  const attachHost = useCallback((host: HTMLDivElement | null): void => {
    if (!host) return;
    if (mounted.current?.host !== host || mounted.current.designer !== d) {
      mounted.current?.dispose();
      mounted.current = mountPanelHost(d, host);
    }
    mounted.current.attach(pivot);
  }, [d, pivot, pivotName]);
  // The stable outer ref owns the lifetime, not the target-dependent inner ref.
  // React 18 calls it with null on detach, as does React 19 with void callbacks.
  const releaseHost = useCallback((wrapper: HTMLDivElement | null): void => {
    if (wrapper) return;
    mounted.current?.dispose();
    mounted.current = null;
  }, []);
  return { attachHost, releaseHost };
}
