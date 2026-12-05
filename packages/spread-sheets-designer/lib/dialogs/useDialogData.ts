import { useState } from 'react';
import type {
  DesignerApi as Designer,
  DialogData,
  DialogState,
} from '../designer-api.ts';
import type { IComponentRenderType } from '../types.ts';
import { resolveText } from '../resolve.ts';
import { FORMAT_CELLS_TEMPLATE } from './templates.ts';

export interface TabItem {
  key?: string;
  text?: string;
  children?: IComponentRenderType[];
}

function setPath(
  object: Record<string, unknown>,
  path: string | undefined,
  value: unknown,
): void {
  if (!path) return;
  const parts = path.split('.');
  let current: Record<string, unknown> = object;
  for (const part of parts.slice(0, -1)) {
    const next = current[part];
    if (next == null || typeof next !== 'object') current[part] = {};
    // Each intermediate binding is guaranteed to be an object by the check above.
    current = current[part] as Record<string, unknown>;
  }
  current[parts[parts.length - 1]!] = value;
}

function markTouched(data: DialogData, path: string): void {
  // The edit is recorded even if the committed value equals the previous one.
  const previous = Array.isArray(data.__touched) ? data.__touched : [];
  data.__touched = Array.from(new Set([...previous, path]));
}

function findTabs(components: IComponentRenderType[]): TabItem[] | undefined {
  for (const component of components) {
    // TabControl items are template data with keys and optional child components.
    if (component.type === 'TabControl')
      return component.items as TabItem[] | undefined;
    const nested = component.children && findTabs(component.children);
    if (nested) return nested;
  }
  return undefined;
}

function resolveData(designer: Designer, dialog: DialogState): DialogData {
  let data = dialog.data;
  if (data.dialogTitle == null) {
    data = {
      ...data,
      dialogTitle: String(
        resolveText(dialog.template.title ?? dialog.name, designer.resources) ??
          dialog.name,
      ),
    };
  }
  // Format Cells owns its own tab model. Generic template tabs publish their
  // selection in the same data object as the footer and the submit callback.
  if (dialog.name === FORMAT_CELLS_TEMPLATE) return data;
  const tabs = findTabs(dialog.template.content);
  if (
    !tabs ||
    tabs.some((item, index) => (item.key ?? index) === data.activeTab)
  )
    return data;
  const initialIndex =
    dialog.initialTab == null
      ? -1
      : tabs.findIndex((item) => item.key === dialog.initialTab);
  const index = Math.max(0, initialIndex);
  data = { ...data, activeTab: tabs[index]?.key ?? index };
  markTouched(data, 'activeTab');
  return data;
}

/** Use the imperative dialog's live draft rather than an independent React copy. */
export function useDialogData(designer: Designer, dialog: DialogState) {
  const [, setNonce] = useState(0);
  const source = dialog.data;
  const data = resolveData(designer, dialog);
  const rerender = () => setNonce((nonce) => nonce + 1);
  const publishData = () => {
    // A delayed mount must never overwrite a newer draft from the controller.
    if (dialog.data === source && data !== source) dialog.data = data;
  };
  const update = (path: string | undefined, value: unknown): void => {
    if (!path) return;
    const next = { ...resolveData(designer, dialog) };
    setPath(next, path, value);
    markTouched(next, path);
    // Blur followed immediately by OK, and multiple edits in one event, must
    // see the new value synchronously (before the next React render).
    dialog.data = next;
    rerender();
  };
  return { data, update, rerender, publishData };
}
