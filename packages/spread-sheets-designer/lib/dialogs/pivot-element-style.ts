import { recordView } from '../core-internals.ts';
import { type TableElementStyle, tableElementStyleFromJSON } from './table-element-style.ts';

/** The dialog body's element style for a stored pivot theme slot. */
export function pivotElementStyle(theme: unknown, key: string): TableElementStyle | undefined {
  const source = recordView(theme as object);
  const json = recordView((typeof source.toJSON === 'function' ? (source.toJSON as () => unknown)() : theme) as object);
  const value = json[key];
  return value ? tableElementStyleFromJSON(value) : undefined;
}
