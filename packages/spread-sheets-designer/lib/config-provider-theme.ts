/**
 * Configurazione del tema Ant Design per l'interfaccia del Designer.
 * Accetta la struttura di `ThemeConfig` senza importare i tipi del peer
 * nelle dichiarazioni pubbliche della libreria.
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
