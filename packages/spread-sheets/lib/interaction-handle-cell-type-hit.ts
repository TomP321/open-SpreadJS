import type { InteractionState } from './interaction-state.ts';
import type { WorkbookRenderer } from './rendering.ts';
import type { Worksheet } from './worksheet.ts';
import type { Cell } from './interaction-types.ts';
import { hyperlinkTargetName } from './interaction-edit-utils.ts';
import { Events } from './events.ts';
export function handleCellTypeHit(
  this: InteractionState,
  view: WorkbookRenderer,
  s: Worksheet,
  hit: Cell,
  x: number,
): boolean {
  if (hit.row < 0 || hit.col < 0) return false;
  // Cell types are open extension objects exposed as unknown by the worksheet.
  const type = s.getCellType(hit.row, hit.col) as {
    typeName?: string;
    items?: () => unknown[];
    isThreeState?: () => boolean;
  } | null;
  const name = type?.typeName;
  if (!name || name === '1') {
    // Hyperlink records have an open worksheet payload; read the optional legacy fields.
    const hyperlink = s.getHyperlink(hit.row, hit.col) as {
      url?: string;
      target?: number;
    } | null;
    if (hyperlink?.url) {
      window.open(hyperlink.url, hyperlinkTargetName(hyperlink.target));
      return true;
    }
    return false;
  }
  const value = s.getValue(hit.row, hit.col);
  if (name === '5') {
    const three =
      typeof type?.isThreeState === 'function' && type.isThreeState();
    let nextValue: boolean | null = value === false;
    if (value === true && three) nextValue = null;
    s.setValue(hit.row, hit.col, nextValue);
    s._emit(Events.ValueChanged, {
      sheet: s,
      sheetName: s.name(),
      row: hit.row,
      col: hit.col,
      oldValue: value,
      newValue: s.getValue(hit.row, hit.col),
    });
    return true;
  }
  if (name === '8') {
    // Hyperlink records have an open worksheet payload; read the optional legacy fields.
    const hyperlink = s.getHyperlink(hit.row, hit.col) as {
      url?: string;
      target?: number;
    } | null;
    const url =
      hyperlink?.url ??
      (typeof value === 'string' && /^(https?:|mailto:|www\.)/.test(value)
        ? value
        : undefined);
    if (url) window.open(url, hyperlinkTargetName(hyperlink?.target));
    return true;
  }
  if (name === '7') {
    const items = type.items?.() ?? [];
    if (!items.length) return false;
    const rect = view.cellRect(hit.row, hit.col);
    const menuItems: [string, () => void][] = items.map((item) => {
      // Item payloads may be primitives or option objects; keep the existing fallbacks.
      const record = item as { text?: string; value?: unknown };
      const text = String(record?.text ?? item);
      return [
        text,
        () => {
          s.setValue(hit.row, hit.col, record?.value ?? record?.text ?? item);
          s._emit(Events.ValueChanged, {
            sheet: s,
            sheetName: s.name(),
            row: hit.row,
            col: hit.col,
            oldValue: value,
            newValue: s.getValue(hit.row, hit.col),
          });
        },
      ];
    });
    this.showMenu(rect.x, rect.y + rect.height, menuItems);
    return true;
  }
  const items = type.items?.() ?? [];
  if (name === '12') {
    const rect = view.cellRect(hit.row, hit.col);
    const index = this.itemIndexAt(rect, x, items.length);
    const selected = (
      Array.isArray(value)
        ? value.map(String)
        : String(value ?? '')
            .split(',')
            .map((v) => v.trim())
    ).filter(Boolean);
    const key = String(index);
    // Read the optional label from the open item payload before falling back to the item itself.
    const text = String(
      (items[index] as { text?: string })?.text ?? items[index] ?? '',
    );
    const next =
      selected.includes(key) || selected.includes(text)
        ? selected.filter((v) => v !== key && v !== text)
        : [...selected, key];
    s.setValue(hit.row, hit.col, next);
    return true;
  }
  if (name === '11' || name === '13') {
    const rect = view.cellRect(hit.row, hit.col);
    const index = this.itemIndexAt(rect, x, items.length);
    // Keep the optional value/text lookup on legacy primitive or object items.
    const item = items[index] as { text?: string; value?: unknown };
    s.setValue(hit.row, hit.col, item?.value ?? item?.text ?? item ?? '');
    return true;
  }
  return false;
}
