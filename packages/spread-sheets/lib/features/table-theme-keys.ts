import type { TableTheme } from './table-theme.ts';

export const THEME_KEYS = [
  'headerRowStyle',
  'footerRowStyle',
  'wholeTableStyle',
  'firstRowStripStyle',
  'secondRowStripStyle',
  'firstColumnStripStyle',
  'secondColumnStripStyle',
  'firstHeaderCellStyle',
  'lastHeaderCellStyle',
  'firstFooterCellStyle',
  'lastFooterCellStyle',
  'highlightFirstColumnStyle',
  'highlightLastColumnStyle',
] as const;
export const THEME_SIZES = [
  'firstRowStripSize',
  'secondRowStripSize',
  'firstColumnStripSize',
  'secondColumnStripSize',
] as const;

/**
 * The theme style accessors are methods, like in the trial and in the public
 * declaration: `theme.headerRowStyle()` reads, `theme.headerRowStyle(style)`
 * assigns and answers the theme. A plain object is accepted for the style.
 */
export function installTableThemeAccessors(TableTheme: {
  prototype: TableTheme;
}): void {
  for (const key of [...THEME_KEYS, ...THEME_SIZES]) {
    Object.defineProperty(TableTheme.prototype, key, {
      configurable: true,
      writable: true,
      enumerable: false,
      value: function (this: TableTheme, value?: unknown): unknown {
        if (value === undefined)
          return key.endsWith('Size')
            ? this.sizes.get(key)
            : this.styles.get(key);
        if (key.endsWith('Size')) {
          this.sizes.set(key, Number(value));
          // The size suffix identifies a dynamic raw slot; retain the original numeric conversion.
          (this.raw as Record<string, unknown>)[key] = Number(value);
        } else this.setter(key, value);
        return this;
      },
    });
  }
}
