import type { ThemeConfig } from 'antd';

/** Desktop workspace defaults; an explicit consumer theme replaces this preset. */
export const compactDesignerTheme: ThemeConfig = {
  token: {
    colorPrimary: '#285b9a',
    colorBgLayout: '#eef2f7',
    controlHeight: 28,
    controlHeightSM: 24,
    borderRadius: 6,
  },
  components: {
    Menu: {
      itemHeight: 30,
      itemMarginBlock: 2,
      itemPaddingInline: 12,
    },
    Dropdown: { paddingBlock: 4, controlHeight: 28 },
    Button: { paddingInline: 12, paddingInlineSM: 8 },
    Tabs: { horizontalItemPaddingSM: '8px 12px' },
    Select: { optionHeight: 28, optionPadding: '4px 10px' },
    Input: { paddingInline: 8 },
    InputNumber: { paddingInline: 8 },
    Modal: { paddingContentHorizontalLG: 18, paddingLG: 18 },
    Checkbox: { controlInteractiveSize: 16 },
    Radio: { radioSize: 16 },
    Slider: { railSize: 3, handleSize: 12 },
    Tooltip: { paddingSM: 8 },
  },
};
