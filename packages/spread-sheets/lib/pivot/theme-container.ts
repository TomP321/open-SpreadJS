import { PivotTableStyle } from './theme-style.ts';
import {
  SLOT_NAMES,
  SIZE_NAMES,
  type SlotName,
  type SizeName,
  type PivotStyleJSON,
} from './theme-model.ts';
import { themeStyleSlots } from './theme-style-slots.ts';
import { themeSizeSlots } from './theme-size-slots.ts';

/**
 * Raccolta di stili con nome per le diverse regioni pivot, con le dimensioni delle bande.
 * I metodi degli slot leggono senza argomento e impostano con un argomento, restituendo il tema
 * per concatenare le chiamate. Registra le istanze personalizzate nel gestore dei temi del workbook.
 * @example
 * const theme = new GC.Spread.Pivot.PivotTableTheme().name('Sales');
 * theme.headerRowStyle(new GC.Spread.Pivot.PivotTableStyle('#e6f0ff'));
 */
export class PivotTableTheme {
  private values = new Map<string, PivotTableStyle | number | string>();

  constructor() {
    /* plain container, like the trial */
  }

  name(): string;
  name(value: string): this;
  name(value?: string): unknown {
    if (value === undefined) return String(this.values.get('name') ?? '');
    this.values.set('name', String(value));
    return this;
  }

  _slot(slot: SlotName, value?: PivotTableStyle): unknown {
    if (value === undefined) return this.values.get(slot);
    this.values.set(slot, value);
    return this;
  }

  _size(slot: SizeName, value?: number): unknown {
    if (value === undefined) return this.values.get(slot);
    this.values.set(slot, Number(value));
    return this;
  }

  toJSON(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const name = this.values.get('name');
    if (name !== undefined) out.name = name;
    for (const slot of SLOT_NAMES) {
      const style = this.values.get(slot);
      if (style instanceof PivotTableStyle) out[slot] = style._toJSON();
    }
    for (const slot of SIZE_NAMES) {
      const size = this.values.get(slot);
      if (size !== undefined) out[slot] = size;
    }
    return out;
  }

  /** Sostituisce il nome, gli slot degli stili e le dimensioni delle bande esistenti; ignora gli slot sconosciuti. */
  fromJSON(data: Record<string, unknown>): void {
    this.values.clear();
    if (!data || typeof data !== 'object') return;
    const styleSlots: readonly string[] = SLOT_NAMES;
    const sizeSlots: readonly string[] = SIZE_NAMES;
    for (const [key, value] of Object.entries(data)) {
      if (key === 'name') this.values.set('name', String(value));
      else if (styleSlots.includes(key) && value && typeof value === 'object') {
        // The JSON slot is an open object and the style reader preserves its unchecked fields.
        const style = PivotTableStyle._fromJSON(value as PivotStyleJSON);
        if (style) this.values.set(key, style);
      } else if (sizeSlots.includes(key) && typeof value === 'number')
        this.values.set(key, value);
    }
  }

  /** Slot lookup used by the layout writer. */
  _get(slot: string): unknown {
    return this.values.get(slot);
  }
}

const tail = {
  _style(slot: string): PivotTableStyle | undefined {
    const value = this.values.get(slot);
    return value instanceof PivotTableStyle ? value : undefined;
  },
} satisfies ThisType<{
  values: Map<string, PivotTableStyle | number | string>;
}>;

// Install the slot accessors in the original order with class method descriptors.
for (const methods of [themeStyleSlots, themeSizeSlots, tail]) {
  const descriptors = Object.getOwnPropertyDescriptors(methods);
  for (const descriptor of Object.values(descriptors))
    descriptor.enumerable = false;
  Object.defineProperties(PivotTableTheme.prototype, descriptors);
}
