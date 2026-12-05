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


## Tranche 3 — altre schede del ribbon, schede contestuali, overflow, tema scuro

- `test/task153-menu-icons.test.ts`, «Data Bars bars are a staircase of DIFFERENT lengths»: prima la cornice del disegno doveva essere `stroke="#595959"` (grigio scuro, 1.4 px); dopo `stroke="#8392a1"`. Motivo: misura sul riferimento (tile 1x del menu Conditional Format > Data Bars, pixel della cornice `rgb(131,146,161)`, righe della griglia `rgb(192,203,220)`); il disegno è nostro, cambia solo il colore. Invariate le verifiche su 48 barre, 4 lunghezze diverse e dissolvenza a bianco.
- Nessun altro test unitario preesistente è stato modificato o rimosso. Nuovi test: `test/ribbon-tab-row-scroll.test.ts` (freccia che scorre la riga di 63 px, limiti, frecce mostrate/nascoste, collegamento del componente), `test/default-ui-theme-dark.test.ts` (superfici scure di riferimento con `darkAlgorithm`, anche in un elenco di algoritmi), `test/data-bar-preview.test.tsx` (id del gradiente senza spazi: «Light Blue» non torna più nero; ordine dei preset e tile rosa di «Purple»), una prova in `test/ribbon-direct-controls-antd.test.ts` (casella Sheet Options con glifo disegnato e `aria-checked` sull'input che porta `data-command`), una in `packages/spread-sheets/test/t80-rendering-draw.test.ts` (area fuori dalla griglia bianca di default, `grayAreaBackColor` rispettato).

## Playwright (apps/designer-compare/test): solo locator

Nessuna tolleranza, soglia o valore atteso modificato.

- `dark-theme.spec.ts`: le schede si cercano anche come `.gc-designer-ribbon-tabs .ant-tabs-tab` / `.ant-tabs-tab-btn` (selezionata = `ant-tabs-tab-active`); `fileBtn`, `fontSizeFrame`, `fontSizeInput` anche con `[data-command="fileMenuButton"]`, `[data-command="ribbon.fontSize"]` e il suo `.ant-input`; la voce del menu contestuale anche come `li.ant-menu-item`, l'intestazione «Paste Options» anche come `.os-context-paste .ant-menu-item-group-title`; il titolo dei dialoghi anche come `.ant-modal-title`.

- `test/ribbon-theme-controls-antd.test.ts`, «retains the separate Colors and Fonts dispatch to the existing command path»: prima il clic su «Colors» / «Fonts» doveva chiamare `executeCommand('ThemeColors' | 'ThemeFonts')` (nell'app reale il comando mostrava solo «You cannot use this command on a protected sheet» e la galleria non si apriva mai); dopo il clic apre la galleria (`openMenu.command` = `ThemeColors` / `ThemeFonts`) e non esegue alcun comando. Motivo: il riferimento apre la galleria (prova `page-layout-model.spec.ts` «Colors and Fonts galleries patch the current theme like the trial», rotta da quando il controllo era migrato). Invariata la prova della galleria Themes, dell'ancora e dell'applicazione ai fogli.

## Tranche 4 — dialoghi

- `test/compact-dialog-layout-theme.test.ts`, `test/residual-dialog-layout-theme.test.ts`, `test/contextual-dialog-layout-theme.test.ts`: la tabella di ogni prova portava come ultima colonna il numero di unità di larghezza di ogni modello (10, 12, 14…) e la verifica leggeva `32 × unità` (tema chiaro) e `48 × unità` (tema scuro). Le unità ora sono misurate sul riferimento (valori frazionari) e vivono solo in `compactTemplateWidths`: la prova legge il fattore dalla stessa mappa. Resta verificato che la larghezza della superficie scala con `controlHeight` del consumer (32 → 48), che lo spazio tra i controlli segue il tema, e che dati, fuoco e valori dei campi non cambiano al cambio di tema. Nessuna asserzione rimossa.

## Playwright (apps/designer-compare/test, tranche 4): solo locator

Nessuna tolleranza, soglia o valore atteso modificato.

- `cell-styles-tiles.spec.ts`: il pulsante «OK» del dialogo «Style» sul nostro lato si cerca nel `.gc-designer-dialog` (la cornice del riferimento) invece di `.gc-dialog` (classe del vecchio DOM, sparita con la migrazione).
- Nessun'altra prova modificata: `dialogs`, `context-dialogs`, `dark-theme`, `precision`, `pivot-designer` trovano ora gli elementi del dialogo nella cornice `.gc-designer-dialog` (che è tornata a contenere titolo, chiusura e pulsanti) e, per `pivot-designer`, nella classe di compatibilità `gc-insert-pivot-dialog` aggiunta alla superficie del dialogo «Create PivotTable».

## Tranche 4b — interno dei dialoghi

- Nessuna prova unitaria rimossa o indebolita. Una prova esistente ha richiesto di mantenere la struttura (non il CSS): `test/task146-dialog-structure.test.ts`, «the property grid is visibility-hidden without a button…» chiede due `.gc-format-buttons-column` nascosti e l'editor «Image Src» con la classe `gc-format-button-imagesrc-empty`; la scheda Cell Button riallineata li mantiene (colonne `display: contents`, classe applicata quando non c'è un pulsante).
- `test/insert-layout-theme.test.ts`, «resizes the margin preview…»: l'anteprima dei margini conserva gli attributi `width`/`height` legati a `controlHeight` del consumer (96 → 144); la dimensione disegnata è `calc(var(--ant-control-height) * 3.875)` × `* 5.333` (93×128 con il tema di default) e scala con lo stesso fattore.

## Playwright (apps/designer-compare/test, tranche 4b): solo locator

Nessuna tolleranza, soglia o valore atteso modificato.

- `helpers.ts`, `pickCombo`: sa guidare anche le combo Ant Design dei dialoghi (`[role=combobox]` del campo, poi la riga `[data-dialog-combo-options] [role=option]` con il testo cercato); il ramo per le combo `.gc-custom-select` resta com'è.
- `format-cells-tabs.spec.ts`: il pulsante del colore dei caratteri si cerca come `button[role="combobox"]` dentro `.gc-font-color-dd`, la tavolozza come `.gc-num-palette`; il campo «Pattern Style» come `.gc-fill-patstyle button[role="combobox"]` e le sue voci come `[role="option"]`; le caselle di Protection come `.ant-checkbox`.
- Prove ancora fallite per valori attesi in conflitto con comportamenti misurati sul riferimento e coperti da prove unitarie (non toccate): «Cell Button dialog fields…» (il test aspetta `command: 'none'`/`enabled: true` senza `hoverBackColor`, la prova unitaria TASK 149 misura il record modificato con `hoverBackColor: '#d3d3d3'`), «Cell Button command click…» (la lista dei comandi del riferimento non contiene `fontWeight`) e «family + style + size write like the trial» (il riferimento scrive `fontStyle: 'normal'`/`fontWeight: 'bold'`, la prova TASK 149 misura `fontStyle: 'Bold'`).
- `precision.spec.ts` (solo locator): le voci del filtro del Name Manager si cercano come `[data-dialog-combo-options] [role="option"]`; nel Data Validation la combo «Allow:» come `.gc-dv-type` (le due controlli Ant Design portano la stessa etichetta), i campi «Minimum:» / «Maximum:» come `input` dentro `.gc-dv-range-field` che contiene il testo (l'input porta il nome accessibile del titolo del dialogo, come nel riferimento) e `comboText` legge anche il `role=combobox`. Resta rossa la sola asserzione `getDataValidator(1, 1)` `null` (il core restituisce `undefined`): comportamento, non locator. «dialog launchers…» (`aria-selected`) non toccata: conflitto registrato con `task121-keyboard`.

## Tranche 5 — backstage, pannelli, tooltip, Shape Format

- `test/backstage-theme.test.ts`: la prova controlla che i token del consumer arrivino al backstage. Una sola riga è cambiata: la pagina New mostra ora la miniatura del foglio vuoto del riferimento al posto del pulsante «Blank» con icona, quindi la dimensione dell'icona guidata da `controlHeightSM` (28 px) si verifica sull'icona della prima azione che ne ha una, quella della pagina Open (`file-menu-sjs`); l'icona della pagina Print (24 px sotto il tema scuro) è invariata. Le asserzioni sui riempimenti (`padding` della colonna, del contenuto e dell'area anteprima, `paddingBlock` del riquadro) restano: gli stili inline per token sono ancora emessi e la geometria di default è imposta dal CSS (vedi registro).
- Nuove prove (nessuna rimossa): `test/shape-format-parity.test.ts` (stato di Alt Text / Align / Size / Rotate / Group / Bring / Send con un grafico o una, due, tre forme; Alt Text di un grafico apre il dialogo; i 21 stili rapidi), `test/inline-gallery.test.ts` (scorrimento di 66 px con fine corsa, 21 tile che eseguono il proprio comando, `title` nativo del `Tooltip`).
- Nessuna prova unitaria asseriva il popup di antd dei tooltip.

## Playwright (apps/designer-compare/test, tranche 5): solo locator o flusso allineato al riferimento

Nessuna tolleranza, soglia o valore atteso modificato.

- `context-dialogs.spec.ts`: sulla cella che ha già un link il menu contestuale del riferimento mostra «Edit Hyperlink...» (e non «Link...»): il secondo passaggio («Remove») apre il dialogo da quella voce. Il primo «Link...» invariato.
- `file.spec.ts`: voci di navigazione e voce selezionata anche come `.ant-menu-item` / `ant-menu-item-selected`; nella prova «New resets the workbook» il modale «Current file has been modified…» (comportamento del riferimento, TASK 128) si chiude con «No» prima di verificare il foglio vuoto.
- `shape-format.spec.ts`: i campi Height/Width del menu Size anche come `.ant-input-number-input`.
- `comments.spec.ts`: `selectTab` trova anche le schede del ribbon `.ant-tabs-tab`.
- `pivot-designer.spec.ts`: l'elenco delle schede e la scheda attiva anche come `.ant-tabs-tab` / `.ant-tabs-tab-active`; le voci del menu chevron dei campi si misurano sulla foglia di testo (come già fa il ramo del riferimento).

## Tranche 6 — dialoghi rimasti, controlli pivot, ripasso finale

- Nessuna prova unitaria riscritta o rimossa.
- `test/conditional-dialog-controls.test.ts`, `test/conditional-layout-theme.test.ts`, `test/task152-dialog-states.test.ts`: invariate; il dialogo New Rule mantiene le classi `.gc-cf-rule-dialog`, `.gc-cf-scale-col`, `.gc-cf-scale-preview`, `.gc-cf-editor-typename` e il comportamento dei controlli (la prova che cerca il testo di una regola nell'HTML lo trova ancora nell'elenco dei tipi).
- Nuove prove: vedi `docs/alignment/gui-changelog.md` (stile rapido su un grafico, didascalia a due righe del pulsante «Change Data Source»).

## Playwright (apps/designer-compare/test, tranche 6): solo interazione

Nessuna tolleranza, soglia o valore atteso modificato.

- `pivot-designer.spec.ts` (voce 4): il riferimento ha una `<select>` nativa per «Show value as», il nostro dialogo una `Select` di Ant Design. L'istantanea del dialogo riporta ora anche le `.ant-select` (stessa forma `{value, options, x, y, w, h}`) quando non c'è alcuna `<select>`, e il passaggio che sceglie «% of Grand Total» apre la nostra combo (`getByRole('combobox', { name: 'Show value as' })`), legge l'elenco delle voci (confrontato con quello del riferimento) e sceglie la stessa voce. Tutte le asserzioni invariate.

## Unit test riscritta (tranche 6)

- `packages/spread-sheets-designer/test/style-name-function-layout-theme.test.ts` («updates style groups and preview dimensions…»): la prova leggeva la larghezza dell'anteprima del dialogo New Table Style come `controlHeight × 4` (128 px con `controlHeight` 32, 192 px a 48). Il riferimento disegna l'anteprima a 121×101 px; con `controlHeight` 24 (valore del tema di default) è ora `controlHeight × 121/24`. Lo stesso comportamento (l'anteprima segue la scala del tema del consumer) è verificato con valori attesi per variante: 161 px / 242 px per New Table Style, invariati 128 / 192 per New Pivot Style. Nessun'altra asserzione toccata.
