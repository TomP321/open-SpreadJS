/**
 * Nomi delle variabili CSS sul contenitore per le estensioni che usano ITheme.
 * @remarks I controlli integrati usano invece i token di Ant Design.
 * @example
 * const variable = ThemeTokens.colorForeground;
 * console.log(host.style.getPropertyValue(variable));
 */
export enum ThemeTokens {
  colorForeground = "--sjs-color-foreground",
  colorForegroundDisabled = "--sjs-color-foreground-disabled",
  colorBackground = "--sjs-color-background",
  colorBackgroundHover = "--sjs-color-background-hover",
  colorBackgroundSelected = "--sjs-color-background-selected",
  colorBackgroundDisabled = "--sjs-color-background-disabled",
  colorBackground2 = "--sjs-color-background-2",
  colorBackground2Hover = "--sjs-color-background-2-hover",
  colorBackground2Selected = "--sjs-color-background-2-selected",
  colorBrandForeground = "--sjs-color-brand-foreground",
  colorBrandBackground = "--sjs-color-brand-background",
  colorBrandBackgroundHover = "--sjs-color-brand-background-hover",
  colorBrandBackgroundSelected = "--sjs-color-brand-background-selected",
  colorStroke = "--sjs-color-stroke",
  colorStrokeHover = "--sjs-color-stroke-hover",
  colorStrokeSelected = "--sjs-color-stroke-selected",
  colorStrokeDisabled = "--sjs-color-stroke-disabled",
  borderRadiusM = "--sjs-border-radius-m",
  borderRadiusL = "--sjs-border-radius-l",
  borderRadiusXL = "--sjs-border-radius-xl",
  shadow4 = "--sjs-shadow-4",
  shadow8 = "--sjs-shadow-8",
}
