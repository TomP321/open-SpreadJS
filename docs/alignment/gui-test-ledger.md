# Registro test GUI

## Tranche 1 — tema di default, ribbon, barra formula, barra di stato

- `test/designer-config-provider-theme.test.ts`, «applies consumer light, dark and default themes ...» e «prefers the effective consumer theme, then the imperative theme, ...»: prima la dimensione del font attesa dopo il reset del tema era quella del tema Ant Design nudo (`theme.getDesignToken().fontSize`, 14 px); dopo è quella del tema di default del Designer (`resolveDefaultUiTheme().token.fontSize`, 12 px). Motivo: senza tema del consumer il Designer ora mostra il proprio tema di default. Invariate tutte le verifiche sulla precedenza consumer / imperativo, sul tema chiaro e scuro, sul workbook e sulla shell preservati. Il titolo della seconda prova dice «Designer default theme» invece di «Ant Design defaults».
- `test/home-icons-supervisor.test.ts`, «records the font licence and exposes named font-size and font-name caret buttons»: prima il pulsante caret doveva contenere il glifo di testo «▾»; dopo deve contenere l'elemento `.gc-designer-ribbon-list-triangle` (il triangolo ora è disegnato in CSS). Invariati nome accessibile e stato abilitato dei pulsanti.
- Nuovo `test/default-ui-theme.test.ts`: tema di default applicato senza tema del consumer, sovrascritto da un tema del consumer (token e precedenza imperativo/wrapper), colori lasciati a un algoritmo scuro. Nessuna asserzione preesistente modificata o rimossa.

## Playwright (apps/designer-compare/test): solo locator

- `shell.spec.ts`: le schede del ribbon si cercano anche come `.gc-designer-ribbon-tabs .ant-tabs-tab` (selezionata = `ant-tabs-tab-active`) e le icone anche come `.gc-designer-ribbon svg[data-icon][class]`. `adaptive.spec.ts`: la scheda da attivare si trova anche come `.ant-tabs-tab-btn` con testo uguale all'etichetta. `task150-iconsize.spec.ts`: i contenitori delle icone includono `.gc-designer-ribbon svg[data-icon][class]`. `home.spec.ts`: prima `.gc-designer-color-cell` e `.gc-designer-table-tile` (classi già rimosse dalla migrazione), dopo il primo `button[role="menuitem"]` / `button[role="menuitemradio"]` del popup. Nessuna tolleranza, soglia o valore atteso modificato.

## Tranche 2 — menu

Nessun test unitario preesistente è stato modificato o rimosso. Nuovi test: `test/context-menu-render.test.ts` (riga «Paste Options:» come gruppo con sei pulsanti che mantengono comando, `title` e nome accessibile; gancio di classe delle righe), `test/context-flyout-placement.test.ts` (sottomenu allineato alla riga e riportato su fino alla riserva di 22 px), due prove in `test/context-menu-antd.test.ts` (nome del disegno intatto sulle icone dei menu, gruppi di campioni della tavolozza «Tab Color» con No Color / More Colors) e una in `test/ribbon-combo-controls-antd.test.ts` (la freccia della dimensione carattere apre l'elenco). Il test `ribbon-gallery-theme` («updates menu and gallery action icon dimensions ...») continua ad affermare che le icone seguono `token.fontSizeLG` del consumer: con il tema di default (14) l'icona resta a 16 px (`Math.max(16, fontSizeLG)`).

## Playwright (apps/designer-compare/test): solo locator

Nessuna tolleranza, soglia o valore atteso modificato.

- `galleries.spec.ts`: titoli e tile della gallery si cercano anche come `.os-gallery-title` / `.os-gallery-tile`.
- `context-reopen.spec.ts`: la prima didascalia del menu si legge dalle voci `[role="menuitem"]` (la libreria dei menu annida le righe in una lista).
- `context-tab-color.spec.ts`: i campioni colore del nostro menu sono `menuitem` (non `radio`): `[role="menuitem"][aria-label="#C00000"]` e `getByRole('menuitem', { name: 'Accent 1 80' })` sul nostro lato.
- `context-entries.spec.ts`: l'estrattore del nostro menu legge le righe dalla lista `ul[role="menu"]` (separatore `ant-menu-item-divider`, blocco incolla `.os-context-paste` con i suoi sei pulsanti, sottomenu = `li.ant-menu-submenu`) e prende il popup di sottomenu visibile (le libreria lascia nascosti quelli aperti prima).

