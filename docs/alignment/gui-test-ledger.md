# Registro test GUI

## Tranche 1 — tema di default, ribbon, barra formula, barra di stato

- `test/designer-config-provider-theme.test.ts`, «applies consumer light, dark and default themes ...» e «prefers the effective consumer theme, then the imperative theme, ...»: prima la dimensione del font attesa dopo il reset del tema era quella del tema Ant Design nudo (`theme.getDesignToken().fontSize`, 14 px); dopo è quella del tema di default del Designer (`resolveDefaultUiTheme().token.fontSize`, 12 px). Motivo: senza tema del consumer il Designer ora mostra il proprio tema di default. Invariate tutte le verifiche sulla precedenza consumer / imperativo, sul tema chiaro e scuro, sul workbook e sulla shell preservati. Il titolo della seconda prova dice «Designer default theme» invece di «Ant Design defaults».
- `test/home-icons-supervisor.test.ts`, «records the font licence and exposes named font-size and font-name caret buttons»: prima il pulsante caret doveva contenere il glifo di testo «▾»; dopo deve contenere l'elemento `.gc-designer-ribbon-list-triangle` (il triangolo ora è disegnato in CSS). Invariati nome accessibile e stato abilitato dei pulsanti.
- Nuovo `test/default-ui-theme.test.ts`: tema di default applicato senza tema del consumer, sovrascritto da un tema del consumer (token e precedenza imperativo/wrapper), colori lasciati a un algoritmo scuro. Nessuna asserzione preesistente modificata o rimossa.

## Playwright (apps/designer-compare/test): solo locator

- `shell.spec.ts`: le schede del ribbon si cercano anche come `.gc-designer-ribbon-tabs .ant-tabs-tab` (selezionata = `ant-tabs-tab-active`) e le icone anche come `.gc-designer-ribbon svg[data-icon][class]`. `adaptive.spec.ts`: la scheda da attivare si trova anche come `.ant-tabs-tab-btn` con testo uguale all'etichetta. `task150-iconsize.spec.ts`: i contenitori delle icone includono `.gc-designer-ribbon svg[data-icon][class]`. `home.spec.ts`: prima `.gc-designer-color-cell` e `.gc-designer-table-tile` (classi già rimosse dalla migrazione), dopo il primo `button[role="menuitem"]` / `button[role="menuitemradio"]` del popup. Nessuna tolleranza, soglia o valore atteso modificato.
