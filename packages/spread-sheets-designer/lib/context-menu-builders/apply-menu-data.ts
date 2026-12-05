import type { DesignerApi as Designer } from '../designer-api.ts';
import type { ContextItem, ContextSubItem } from './types.ts';
import { designerMenuDefaultText } from '../context-menu-registry.ts';

/** One entry of the public `spread.contextMenu.menuData`, as far as the Designer reads it. */
interface MenuDataEntry {
  name?: string;
  text?: string;
  disable?: boolean;
  subMenu?: MenuDataEntry[];
}

/**
 * TASK 156 item 5 (measured on the trial, .probe/t156/md2.mjs): the reference Designer's context
 * menu IS `spread.contextMenu.menuData` — renaming an entry (`text`), greying it (`disable`) or
 * removing it from the array is honoured on the next right-click. `visible:false` is ignored by
 * the trial. Unknown pushed entries make the trial crash (its own bug), so additions stay ignored.
 * An entry whose `text` still equals the registry default does NOT override the label, so the
 * loaded language package keeps working (same rule the core renderer applies via `menuText`).
 */
export function applyMenuData(
  d: Designer,
  items: ContextItem[],
): ContextItem[] {
  const data: MenuDataEntry[] | undefined =
    d.getWorkbook().contextMenu?.menuData;
  if (!Array.isArray(data)) return items;
  const find = (name: string | undefined): MenuDataEntry | undefined => {
    if (!name) return undefined;
    for (const entry of data) {
      if (entry.name === name) return entry;
      const sub = entry.subMenu?.find((s) => s.name === name);
      if (sub) return sub;
    }
    return undefined;
  };
  const patch = (
    menuName: string | undefined,
    label: string,
    disabled: boolean | undefined,
  ): { label: string; disabled: boolean } | null => {
    const entry = find(menuName);
    if (menuName && !entry) return null; // entry removed from menuData → row gone (trial behaviour)
    if (!entry) return { label, disabled: !!disabled };
    const text =
      typeof entry.text === 'string' &&
      entry.text !== designerMenuDefaultText(menuName ?? '')
        ? entry.text
        : label;
    return { label: text, disabled: !!disabled || !!entry.disable };
  };
  const out: ContextItem[] = [];
  for (const item of items) {
    const top = patch(item.menuName, item.label, item.disabled);
    if (!top) continue;
    const next: ContextItem = {
      ...item,
      label: top.label,
      disabled: top.disabled,
    };
    if (next.submenu) {
      const subs: ContextSubItem[] = [];
      for (const sub of next.submenu) {
        const patched = patch(sub.menuName, sub.label, sub.disabled);
        if (patched)
          subs.push({
            ...sub,
            label: patched.label,
            disabled: patched.disabled,
          });
      }
      next.submenu = subs;
    }
    if (next.pasteRow) {
      const buttons: NonNullable<ContextItem['pasteRow']> = [];
      for (const button of next.pasteRow) {
        const patched = patch(button.menuName, button.title, false);
        if (patched) buttons.push({ ...button, title: patched.label });
      }
      next.pasteRow = buttons;
    }
    out.push(next);
  }
  return out;
}
