/**
 * Valori storici del tema del Designer, accettati da setTheme e restituiti da getTheme.
 * @remarks I valori rimangono disponibili per le estensioni personalizzate,
 * anche come override CSS espliciti sul contenitore. Per lo stile dei controlli
 * Ant Design usa invece ConfigProvider o setConfigProviderTheme.
 * @example
 * const legacyTheme: ITheme = { colorForeground: '#123456' };
 * designer.setTheme(legacyTheme);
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
