import { type Worksheet } from '../worksheet.ts';
import { type IOutlineColumnOptions } from './outline-column-types.ts';
import type { OutlineColumn } from './outline-column.ts';

interface OutlineColumnMembers {
  sheet: Worksheet;
  _options: IOutlineColumnOptions;
  _checked: boolean[] | null;
  _collapsed: boolean[];
  _loaded: boolean;
  _enabled(): boolean;
  _indent(row: number): number;
  _group(row: number): number[];
  _parent(row: number): number | undefined;
  _hiddenRows(): Set<number>;
  _applyVisibility(): void;
  _resize(array: boolean[], count: number, fill: boolean): boolean[];
  _syncJSON(withData: boolean): void;
  _ensureLoaded(): void;
}

export type OutlineColumnState = Omit<OutlineColumn, never> &
  OutlineColumnMembers;
