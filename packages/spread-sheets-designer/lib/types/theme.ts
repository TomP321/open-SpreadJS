/**
 * Historical Designer theme values accepted by setTheme and returned by getTheme.
 * @remarks All keys retain their stored values and explicit host CSS overrides
 * for custom extensions. They no longer restyle the Ant Design UI; use the
 * consumer ConfigProvider or setConfigProviderTheme instead.
 */
export interface ITheme {
  colorForeground?: string;
  colorForegroundDisabled?: string;
  colorBackground?: string;
  colorBackgroundHover?: string;
  colorBackgroundSelected?: string;
  colorBackgroundDisabled?: string;
  colorBackground2?: string;
  colorBackground2Hover?: string;
  colorBackground2Selected?: string;
  colorBrandForeground?: string;
  colorBrandBackground?: string;
  colorBrandBackgroundHover?: string;
  colorBrandBackgroundSelected?: string;
  colorStroke?: string;
  colorStrokeHover?: string;
  colorStrokeSelected?: string;
  colorStrokeDisabled?: string;
  borderRadiusM?: string;
  borderRadiusL?: string;
  borderRadiusXL?: string;
  shadow4?: string;
  shadow8?: string;
}
