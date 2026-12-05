import { asRecord } from '../object-access.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { Base } from './cell-type-base.ts';

export abstract class ItemListBase extends Base {
  protected props: JsonRecord = {
    items: [],
    direction: 0,
    isFlowLayout: true,
    maxColumnCount: 0,
    maxRowCount: 0,
    itemSpacing: { horizontal: 5, vertical: 5 },
    boxSize: 0,
    textAlign: 2,
  };
  protected prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  items(items?: unknown[]): unknown {
    if (items === undefined) return this.props.items;
    this.props.items = items.map((item) =>
      item && typeof item === 'object'
        ? { ...asRecord(item) }
        : { text: String(item), value: item },
    );
    return this;
  }
  direction(value?: number): unknown {
    return this.prop('direction', value);
  }
  isFlowLayout(value?: boolean): unknown {
    return this.prop('isFlowLayout', value);
  }
  maxColumnCount(value?: number): unknown {
    return this.prop('maxColumnCount', value);
  }
  maxRowCount(value?: number): unknown {
    return this.prop('maxRowCount', value);
  }
  itemSpacing(value?: JsonRecord): unknown {
    return this.prop('itemSpacing', value);
  }
  boxSize(value?: number | string): unknown {
    return this.prop('boxSize', value);
  }
  textAlign(value?: number): unknown {
    return this.prop('textAlign', value);
  }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of [
      'items',
      'direction',
      'isFlowLayout',
      'maxColumnCount',
      'maxRowCount',
      'itemSpacing',
      'boxSize',
      'textAlign',
      'selectedBackColor',
      'selectedForeColor',
      'padding',
      'selectionMode',
    ])
      if (json[key] !== undefined) this.props[key] = json[key];
  }
  protected itemLayout(
    x: number,
    y: number,
    w: number,
    h: number,
  ): { x: number; y: number; size: number }[] {
    // The list setter supplies an array; JSON restore also preserves raw items rather than normalizing them.
    const count = (this.props.items as unknown[]).length;
    // Spacing is read without coercion to preserve the existing layout for raw JSON values.
    const spacing =
      (this.props.itemSpacing as { horizontal?: number; vertical?: number }) ??
      {};
    const horizontal = spacing.horizontal ?? 5;
    const vertical = spacing.vertical ?? 5;
    const size =
      Number(this.props.boxSize) || Math.min(16, Math.max(10, h - 4));
    const direction = Number(this.props.direction ?? 0);
    const result: { x: number; y: number; size: number }[] = [];
    if (direction === 0) {
      let px = x + 2;
      for (let i = 0; i < count; i++) {
        result.push({ x: px, y: y + (h - size) / 2, size });
        px += size + 4 + horizontal;
      }
    } else {
      let py = y + 2;
      for (let i = 0; i < count; i++) {
        result.push({ x: x + 2, y: py, size });
        py += Math.max(size, 16) + vertical;
      }
    }
    return result;
  }
  protected valueSet(value: unknown): unknown[] {
    if (Array.isArray(value)) return value;
    if (typeof value === 'number') return [value];
    if (typeof value === 'string' && value) return value.split(',');
    return [];
  }
}
