import { recordView } from '../core-internals.ts';
import {
  type TableElementStyle,
  tableElementStyleFromJSON,
} from './table-element-style.ts';

/** The dialog body's element style for a stored pivot theme slot. */
export function pivotElementStyle(
  theme: unknown,
  key: string,
): TableElementStyle | undefined {
  // A stored theme is either a serialisable theme object or its JSON record.
  const source = recordView(theme as object);
  // The dynamic toJSON method returns a record; keep the return type unknown until viewed.
  const json = recordView(
    (typeof source.toJSON === 'function'
      ? (source.toJSON as () => unknown)()
      : theme) as object,
  );
  const value = json[key];
  return value ? tableElementStyleFromJSON(value) : undefined;
}
