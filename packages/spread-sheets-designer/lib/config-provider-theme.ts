/**
 * Consumer theme for the Designer's Ant Design UI.
 * Accepts an Ant Design `ThemeConfig` structurally without exposing its
 * types as dependencies of the Designer's public declarations.
 * @example
 * designer.setConfigProviderTheme({ token: { fontSize: 16 } });
 */
export interface DesignerConfigProviderTheme {
  token?: object;
  components?: object;
  algorithm?: object;
  cssVar?: object;
  hashed?: boolean;
  inherit?: boolean;
  zeroRuntime?: boolean;
}
