# Designer — modifiche GUI

## [Unreleased]

### Changed

- Tema compatto di default: superficie blu-grigia, comandi da 28 px, menu più densi e schede del ribbon con spaziatura orizzontale. Le API e i comandi sono invariati; il tema esplicito del consumer mantiene la precedenza.
  - Prima: `designer.setConfigProviderTheme()` ripristinava il tema Ant Design standard.
  - Dopo: `designer.setConfigProviderTheme()` ripristina il preset compatto del Designer.
  - Per usare il tema Ant Design standard: `designer.setConfigProviderTheme({})`. Il wrapper React continua a trasmettere il proprio ConfigProvider.
