import type { PivotTableTheme } from './theme-container.ts';
import type { PivotTableStyle } from './theme-style.ts';
import type { ThemeStyleSlots } from './theme-style-slots.ts';

export interface ThemeSizeSlots {
  firstColumnStripSize(): number | undefined;
  firstColumnStripSize(value: number): this;
  firstRowStripSize(): number | undefined;
  firstRowStripSize(value: number): this;
  secondColumnStripSize(): number | undefined;
  secondColumnStripSize(value: number): this;
  secondRowStripSize(): number | undefined;
  secondRowStripSize(value: number): this;
}

export const themeSizeSlots = {
  firstColumnStripSize(value?: number): unknown {
    return this._size('firstColumnStripSize', value);
  },
  firstRowStripSize(value?: number): unknown {
    return this._size('firstRowStripSize', value);
  },
  secondColumnStripSize(value?: number): unknown {
    return this._size('secondColumnStripSize', value);
  },
  secondRowStripSize(value?: number): unknown {
    return this._size('secondRowStripSize', value);
  },
} satisfies ThisType<PivotTableTheme>;

// The type extension mirrors the accessor groups installed on the prototype.
declare module './theme-container.ts' {
  interface PivotTableTheme extends ThemeStyleSlots, ThemeSizeSlots {
    _style(slot: string): PivotTableStyle | undefined;
  }
}
