import type { ThemeConfig } from 'antd';

/** Flyouts whose iconed rows are drawn large, like their parent row. */
export const LARGE_ICON_FLYOUTS = new Set([
  'highlightCellsRules',
  'topBottomRules',
]);

/** Ribbon menu rows are 30px high with a 2px gap (the context menu rows are 26px). */
export const ribbonMenuTheme: ThemeConfig = {
  components: {
    Menu: { itemHeight: 30, itemMarginBlock: 1, itemPaddingInline: 5 },
  },
};
