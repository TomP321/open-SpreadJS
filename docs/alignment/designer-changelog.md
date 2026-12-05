# Changelog — traccia designer

## [Unreleased]

### Changed

- **BREAKING (STD-04):** i pacchetti `@sheetsmith/spread-sheets-designer`,
  `@sheetsmith/spread-sheets-designer-react` e `@sheetsmith/spread-sheets-react` richiedono
  React/ReactDOM >=18.3.1, Ant Design ^6.7.2 e dayjs ^1.11.23 come peer. In ESM/CJS
  il Designer non incorpora più React/ReactDOM; tutti e tre i pacchetti condividono
  le dipendenze UI del consumer (anche per gli import dai subpath).
  Migrazione (esempio Designer standalone via npm):

  Prima:

  ```sh
  npm install @sheetsmith/spread-sheets-designer
  ```

  Dopo:

  ```sh
  npm install @sheetsmith/spread-sheets-designer react react-dom antd dayjs
  ```

  Le firme API, i named export e i percorsi degli artefatti restano invariati.
  Per il bundle Designer script-tag standalone e i wrapper script-tag il caricamento
  degli script resta quello documentato, senza nuovi globali obbligatori.

- **Changed (STD-04):** il dialogo Save File del Designer (File → Export) usa
  Ant Design Modal, Input, Select e Button. Il look dei controlli e il markup
  HTML cambiano; nome del file, tipi disponibili, suffissi, OK/Cancel e
  contratto dei comandi restano invariati. Prima e dopo l'uso pubblico è
  `designer.openSaveFileDialog('excel')` → `Promise<SaveFileResult | null>`.
  Per automazioni DOM, prima `select[aria-label="File Type:"]` e opzioni native,
  dopo combobox accessibile con nome File Type: e popup di opzioni; aprire il
  popup e selezionare l'opzione tramite ruolo/nome.

- **Changed (STD-04):** le MessageBox del Designer usano Ant Design Modal,
  Alert e Button, con colori e struttura antd e nome accessibile dal titolo.
  Prima e dopo l'API resta
  `designer.showMessageBox(text, title, MessageBoxIcon.warning, onResult, onCancel, MessageBoxButtons.yesNoCancel)`;
  i risultati dei pulsanti, i callback, Escape e chiusura restano invariati.
  Per automazioni DOM: prima selettori CSS interni `.gc-designer-messagebox .gc-dialog-button`
  e `.gc-dialog-close`, dopo dialogo per ruolo/nome e pulsanti per nome accessibile.

- **Changed (STD-04):** i footer standard dei dialoghi del Designer usano Ant
  Design Button e Flex, con pulsanti primari, layout e stati visivi del tema antd.
  Prima e dopo `IDialogTemplate.buttons` mantiene la stessa interfaccia, ad esempio
  `{ text: 'OK', buttonType: 'Ok', closeAfterClick: true }`; restano invocazione dei
  callback, valori restituiti, visibilità per tab, disabilitazione e azione di Invio.
  Le automazioni che usavano `.gc-dialog-footer .gc-dialog-button` devono cercare
  il pulsante per ruolo e nome accessibile all'interno del dialogo.
  La variante sheet e i footer dei dialoghi specializzati sono ancora legacy.

- **Changed (STD-04):** la variante sheet dei dialoghi del Designer (Paste Special)
  usa Ant Design Modal e Button; titolo e comandi hanno nomi accessibili, il
  layout e la maschera seguono Ant Design. Prima e dopo resta
  `designer.showDialog('pasteSpecialDialogTemplate', data, onConfirm)`;
  il template conserva `chrome: 'sheet'`, i valori, le azioni Paste Link/OK/Cancel
  e il modello di tastiera. Per automazioni DOM, prima
  `.gc-dialog-sheet .gc-sjs-dialog-button` e `.sjs-cancel-icon`, dopo dialogo
  per ruolo/nome e pulsanti per nome accessibile. La maschera non chiude il
  dialogo; la shell resta non trascinabile.

- **Changed (STD-04):** i dialoghi modali standard del Designer usano
  Ant Design Modal, con titolo, mask non dismissibile e pulsante Close
  accessibile. Prima e dopo l'uso pubblico rimane
  `designer.showDialog(templateName, data, onConfirm)`, con gli stessi
  ID/template, azioni, focus iniziale, tastiera e trascinamento del titolo.
  Per automazioni DOM, prima `.gc-designer-dialog .gc-dialog-close` e
  `.gc-dialog-header`, dopo un dialogo per ruolo/nome, il pulsante Close
  per nome accessibile e il titolo referenziato da aria-labelledby.
  La shell modeless e i body specializzati conservano ancora il proprio layout.

- **Changed (STD-04):** Find/Replace e gli altri template `modal: false`
  usano Ant Design Card e Button per la shell non modale, con titolo e
  chiusura accessibili. Prima e dopo l'uso pubblico rimane
  `designer.showDialog(templateName, data, onConfirm)`, con la stessa
  configurazione `modal: false`, senza maschera o blocco del foglio,
  trascinamento e azioni Enter/Escape nello scope del dialogo.
  Per automazioni DOM, prima `.gc-designer-dialog .gc-dialog-close`,
  dopo dialogo per ruolo/nome e pulsante Close per nome accessibile;
  il body conserva i selettori dei template non ancora migrati.

- **Changed (STD-04):** gli editor generici dei template `TextEditor`
  (testo/password) e `NumberEditor` usano Ant Design Input; l'aspetto
  del campo, incluso il focus, segue Ant Design. Prima e dopo, ad esempio,
  `{ type: 'TextEditor', bindingPath: 'password', placeholder: 'Password' }`
  e `{ type: 'NumberEditor', bindingPath: 'size' }` restano configurazioni
  valide per `designer.showDialog(templateName, data, onConfirm)`.
  Restano anche i valori, le etichette localizzate e il binding numerico
  immediato (vuoto → 0). Il legacy stile CSS dei campi non è più applicato
  ai due editor; le classi di layout dei template rimangono. TextArea e i
  picker compositi non sono ancora migrati.

- **Changed (STD-04):** i template `RangePickButton` e
  `RangePickerEditor` usano Button e Input Ant Design, con Flex per
  l'editor composito; colore, bordo e dimensioni del controllo seguono
  il tema Ant Design. Prima e dopo, per esempio,
  `{ type: 'RangePickerEditor', bindingPath: 'refersTo', placeholder: 'Refer to:' }`
  e `{ type: 'RangePickButton', bindingPath: 'range', placeholder: 'Pick range' }`
  conservano la medesima configurazione, binding e azioni nel dialogo.
  Per automazioni DOM, prima `.gc-range-pick-button`, dopo il pulsante
  individuato per ruolo e nome accessibile; il picker autonomo resta un
  Tab stop, quello composito no. Nessuna modifica ai nomi dei template,
  al contratto pubblico o ai range picker specializzati.

- **Changed (STD-04):** i campi multilinea nei template generici usano
  Input.TextArea di Ant Design e ne ereditano bordo, font, padding e focus.
  Prima e dopo, `{ type: 'TextArea', bindingPath: 'comment', placeholder: 'Comment:' }`
  resta una configurazione valida per `designer.showDialog(templateName, data, onConfirm)`.
  Valori multilinea, binding, nome accessibile e tastiera invariati; l'altezza
  fissa del Comment di New Name non è più parte dell'aspetto del controllo.
  Gli editor specializzati non sono inclusi in questa migrazione.

- **Changed (STD-04):** nei template generici, `CheckBox` e `Button`
  ora usano Checkbox e Button Ant Design; colori, bordi e focus seguono
  il tema Ant Design anziché le regole legacy. Prima e dopo,
  `{ type: 'CheckBox', bindingPath: 'copy', text: 'Create a copy' }`
  e `{ type: 'Button', bindingPath: 'action', command: 'reset', text: 'Reset' }`
  mantengono la stessa configurazione e i medesimi aggiornamenti di
  `dialog.data`. Per le automazioni DOM, prima il Tab stop del checkbox
  era il wrapper `.gc-custom-checkbox`, dopo è il checkbox nativo
  individuato per ruolo e nome. Space/Enter sul checkbox cambiano il
  valore senza confermare il dialogo. Nessuna modifica all'API dei
  template; controlli specializzati e radio non inclusi.

- **Changed (STD-04):** i Radio dei template generici usano Radio e,
  nei GroupBox a binding comune, Radio.Group di Ant Design. Prima e dopo,
  `{ type: 'Radio', bindingPath: 'shift', value: 'right', text: 'Shift cells right' }`
  conserva configurazione, valore originale, focus, tastiera e binding.
  Prima il gruppo si raggiungeva tramite `.gc-radio-group` e il radio tramite
  `.gc-radio-button`; dopo usare i ruoli e i nomi accessibili.
  Aspetto, indicatore di selezione e spaziatura del controllo seguono Ant Design;
  nessuna modifica ai nomi dei template, ai comandi o alla API pubblica.

- **Changed (STD-04):** i campi valore e le checkbox della scheda
  Settings di Validazione dati usano Input, Button, Checkbox e Flex Ant
  Design. Il layout si adatta senza sovrapporre la colonna checkbox.
  Prima e dopo, `designer.showDialog('dataValidationDialogTemplate', data, onConfirm)`
  conserva il template e i binding `source`, `formula2`, `ignoreBlank`
  e `inCellDropdown`; i nomi accessibili e il comportamento dei controlli
  restano invariati. Prima automazioni DOM tramite `.range-input` /
  `.range-select-button` e `.gc-custom-checkbox-box`, dopo tramite
  editor/pulsanti e checkbox per ruolo e nome. Il picker resta
  privo di azione sheet-picking come prima; i due Select non sono inclusi
  in questa tranche.

- **Changed (STD-04):** il pulsante Option e le quattro checkbox
  Find/Replace (Match case, Match exactly, Use wildcards, Ignore Hidden)
  seguono l'aspetto Ant Design. Prima e dopo,
  `designer.showDialog('findDialogTemplate', data, onConfirm)` mantiene
  il template e i binding `optionsOpen`, `matchCase`, `matchExactly`,
  `useWildcards`, `ignoreHidden`. Prima le automazioni DOM potevano usare
  le classi legacy `.gc-dialog-secondary` e `.gc-dialog-checkbox`;
  dopo usare pulsante e checkbox per ruolo/nome accessibile. Nessuna
  migrazione dell'API pubblica; le combo e la lista risultati restano invariate.

- **Changed (STD-04):** le liste dei risultati Find/Replace sono tabelle
  Ant Design in sola lettura. Prima e dopo, il template
  `{ type: 'FindResultsSection' }` usa `resultsShown`, `resultsLabel` e
  `results: [{ sheet: 'Data', cell: 'B2', value: 'North' }]`; il template
  `{ type: 'FindResults' }` mantiene anche la colonna `book`.
  Prima le automazioni DOM raggiungevano le righe tramite
  `.gc-find-result-row`, dopo tramite righe e celle della tabella semantica.
  L'ordine e i valori non cambiano; font, bordi e spaziatura seguono Ant
  Design. Nessuna migrazione della API pubblica o dei comandi di ricerca.

- **Changed (STD-04):** gli editor testuali e di riferimento dei dialoghi
  formula Sparkline e Cell Type Setting usano Input Ant Design. Prima e
  dopo i template ricevono, per esempio,
  `{ sparklineFunction: 'MONTHSPARKLINE', fields: { month: '1', data: 'B2:E2' }, locationRange: 'N4' }`
  e `{ caption: 'Send', spacing: 4 }`: le modifiche dei campi continuano
  a scrivere stringhe, inclusi i token formula e il valore vuoto. I nomi
  accessibili, i pulsanti range e l'API restano invariati. Prima i campi
  avevano aspetto e dimensioni legacy, dopo seguono Ant Design; nessuna
  migrazione del codice consumer.

- **Changed (STD-04):** il campo Name e i pulsanti Format/Clear dei
  dialoghi New Table Style e New Pivot Table Style usano Input e Button
  Ant Design. Prima e dopo, `designer.showNewTableStyleDialog()` e
  `designer.showNewPivotTableStyleDialog()` mantengono i binding
  `name` e `element` e le azioni sull'elemento di stile selezionato.
  Prima le automazioni DOM dei pulsanti potevano usare
  `.gc-table-style-format` / `.gc-table-style-clear`, dopo usare
  pulsante per ruolo e nome accessibile; il campo Name conserva
  l'associazione alla label. Nessuna modifica al contratto pubblico.

- **Changed (STD-04):** le liste degli elementi dei dialoghi New Table
  Style e New Pivot Table Style usano Listy Ant Design, con evidenza
  dell'elemento selezionato e degli elementi già formattati. Prima
  l'aspetto era definito dal CSS legacy; dopo segue i token Ant Design.
  Prima e dopo `designer.showNewTableStyleDialog()` e
  `designer.showNewPivotTableStyleDialog()` espongono lo stesso binding
  `element` (indice) e le stesse azioni Format/Clear. Per automazioni DOM
  usare il ruolo `listbox` con il nome del gruppo e le relative `option`
  con `aria-selected` (anziché `.gc-table-style-list-item.selected`).
  Nessuna migrazione dell'API.

- **Changed (STD-04):** i campi Reference di Go To e Step Value / Stop
  Value di Series usano Input Ant Design, con aspetto ereditato dal tema
  del consumer. Prima erano input con aspetto CSS legacy; dopo sono
  controlli Ant Design con gli stessi nomi accessibili, valori testuali
  e binding `reference`, `step` e `stop`. Trend disabilita ancora i
  due campi Series. Nessuna migrazione di API, template o comandi.

- **Changed (STD-04):** i gruppi Series in, Type, Date unit e Trend del
  dialogo Series usano Radio e Checkbox Ant Design. Prima erano widget
  custom; dopo sono controlli con tema Ant Design e gli stessi nomi,
  valori e callback `seriesIn`, `type`, `unit` e `trend`. Restano
  invariati l'ordine dei Tab stop, le frecce/Space, la disponibilità delle
  unità solo con Type Date e la disabilitazione degli editor con Trend.
  Nessuna migrazione dell'API, del template o del comando.

- **Changed (STD-04):** i filtri Numbers, Text, Logicals ed Errors di
  Go To Special passano dalle checkbox custom a Checkbox Ant Design,
  ereditando il tema del consumer. I binding `numbers`, `text`,
  `logicals` ed `errors` restano booleani, disponibili solo con
  Constants/Formulas; i quattro Tab stop e Space/Enter restano invariati.
  Nessuna migrazione di API, template o comandi.

- **Changed (STD-04):** i 19 radio di Go To Special ora usano Radio
  Ant Design anziché i widget custom. Restano i sei gruppi nativi distinti,
  le opzioni localizzate, i Tab stop, le frecce/Space e i binding
  `option`, `dependentsLevel` e `formatLevel`; i due gruppi subordinati
  conservano disponibilità e valori. Nessuna migrazione di API, template
  o comandi.

- **Changed (STD-04):** Select Data Source e Hidden and Empty Cell
  Settings usano Input, Button, Radio, Checkbox e Listy Ant Design
  al posto dei controlli nativi stilizzati e delle liste custom.
  Restano gli stessi riferimenti di cella, azioni sulle serie,
  selezione e ordine, categorie in sola lettura, binding `blanks`,
  `naAsBlank` e `hidden` e apertura delle finestre secondarie.
  Nessuna migrazione di API, template o comandi.

- **Changed (STD-04):** Barcode, Move Chart, Insert Slicer, Hyperlink
  e Page Setup usano Input, Button, Radio, Checkbox e Listy Ant Design
  nei campi, nelle azioni e nelle liste al posto dei controlli HTML/custom.
  Prima: spinner e picker stilizzati nel Designer; dopo: campi Ant Design
  con azioni Increase/Decrease, testo Auto, picker di range nominati e
  layout a flusso. Binding, stringhe Barcode, opzioni di stampa, nomi dei
  template e azioni sul workbook invariati. Nessuna migrazione dell'API.
  Le combo residue sono completate nella voce successiva.

- **Changed (STD-04):** le combo di Barcode, Move Chart e Page Setup
  sono ora composte da controlli Ant Design (Dropdown, Button e Listy),
  invece del dropdown custom. Il modello di tastiera resta invariato:
  frecce, Home/End, selezione esplicita con Enter/Space, Tab ed Escape senza
  conferma. Le opzioni, i binding (`barcodeType`, parametri Barcode,
  `sheetName`, `draft.paperName`, `draft.header`/`draft.footer`), i template
  e le API restano invariati; nessuna migrazione del codice consumer.

- **Changed (STD-04):** i dialoghi Spread Settings e Sheet Settings
  usano Input, Checkbox, Radio, Button, Dropdown, Listy e Table Ant Design.
  Prima: editor e liste HTML/custom; dopo: controlli tematizzabili, combo con
  conferma esplicita, palette dei colori del workbook con azioni No Color e
  More Colors, liste e pattern con selezione accessibile. Restano i nomi dei
  template, le opzioni, i tipi dei valori, il draft e l'applicazione tramite OK.
  Nessuna migrazione del codice consumer.

- **Changed (STD-04):** Sort, Remove Duplicates, Text to Columns, Subtotal e
  Validation Highlight usano Button, Input, Checkbox, Radio, DialogCombo,
  Table e Modal Ant Design. Prima: controlli custom e campi HTML, liste
  e finestre secondarie con stile proprietario; dopo: controlli tematizzabili,
  tabella editabile dei livelli e popup con ruoli e nomi accessibili.
  Restano gli stessi template, le opzioni, i binding (`levels`, `checked`,
  `delimiters`, `formats`, `destination`, `fn`, `highlightImage`), le
  anteprime canvas, la conferma esplicita e l'applicazione dei comandi al workbook.
  Nessuna migrazione del codice consumer.

- **Changed (STD-04):** New Formatting Rule, Conditional Formatting Rules
  Manager e i dialoghi Quick Rules usano DialogCombo, Input, Button,
  Checkbox, Listy, Table e ColorPicker Ant Design. Prima: liste/custom
  combo, picker nativi e toolbar con stile proprietario; dopo: controlli
  tematizzabili e selezione accessibile, con commit esplicito delle combo.
  Template, nomi, binding (tipo e valori della regola, preset, colori,
  indice e priorità, Stop If True), callback e comandi workbook restano
  invariati. Nessuna migrazione del codice consumer.

- **Changed (STD-04):** Manage/Create Cell States, Change/Insert Chart Type
  (Custom Combination) e gli editor Built-in File Icons e Sheet Tab Styles
  usano Table, Input, Button, Checkbox, DialogCombo e Listy Ant Design.
  Prima: tabelle e controlli HTML/custom con stile proprietario; dopo:
  tabelle tematizzabili, campi e azioni accessibili per nome, lista categorie
  Change Chart Type con selezione da tastiera. Restano i template, le mappe
  `icons`/`styles`, gli indici `selected`, `seriesType.<index>` e
  `seriesAxis.<index>`, i valori di `state` e `range`, i callback e le
  anteprime grafiche; nessun cambio del codice consumer.

- **Changed (STD-04):** Format Cells adotta Input/TextArea, Button,
  Checkbox, radio, combo, liste, Table e Modal Ant Design. Prima: editor,
  spinner, tab e popup custom o HTML nativi; dopo: controlli tematizzabili,
  con gli stessi nomi accessibili, regole di navigazione e conferma esplicita.
  Restano l'API e il template `formatDialogTemplate`, i binding delle dieci
  schede (inclusi `category`, `font`, `border`, `fill`, `cellButtons`,
  `decoration` e `maskPattern`), i token colore del workbook, le anteprime
  e la semantica dei formati Excel. Nessuna migrazione del codice consumer.

- **Changed (STD-04):** le combo dei template `ComboBox` e `LineStylePicker`,
  di Find/Replace, Data Validation, Sparkline, Cell Type e Stripe Size
  (stili Table/Pivot) adottano DialogCombo basato su Ant Design; i radio Zoom,
  il campo Custom, gli editor NumberOptions e le checkbox Cell Type adottano
  Radio/Input/Checkbox Ant Design. Prima: controlli HTML e widget con skin
  proprietaria; dopo: controlli Ant Design con apertura da tastiera,
  selezione esplicita, Tab/Escape senza commit e i valori originali.
  Il contratto di template, comandi e binding rimane invariato, incluse le
  opzioni numeriche, i token formula e la percentuale Zoom. Nessuna modifica
  necessaria al codice consumer.

- **Changed (STD-04):** Insert Function e Function Arguments adottano Input,
  Button, Listy e Typography Ant Design. Prima: ricerca, liste e picker
  intervallo con markup e stili custom; dopo: controlli tematizzabili dalle
  preferenze del consumer e lista funzioni virtualizzata. Restano i template
  `insertFunctionDialogTemplate` / `moreFunctionDialogTemplate`, i binding
  `search`, `category`, `function`, `args`, la ricerca localizzata,
  la selezione da tastiera e il picker di intervalli con anteprima formula.
  Nessuna migrazione del codice consumer.

- **Changed (STD-04):** Le liste dei template, Move or Copy, Unhide e Go To
  usano Listy Ant Design; le tab generiche condividono i pulsanti Ant Design
  dei dialoghi Format. Prima: righe e tab con markup e stili custom; dopo:
  colori, controlli e dimensioni di lista governati dal tema del consumer.
  Restano `List` / `TabControl`, gli stessi item e binding, selezione multipla
  con modificatori, navigazione da tastiera e tab senza Tab stop; nessuna
  migrazione del codice consumer.

- **Changed (STD-04):** Name Manager adotta Button, DialogCombo e Table
  Ant Design. Prima: toolbar, filtro e tabella con markup e skin custom;
  dopo: controlli tematizzabili, filtro con sette scelte, intestazioni
  ordinabili e selezione delle righe. Restano il template
  `nameManagerDialogTemplate`, i binding `filter`, `sort`, `selected`,
  i valori live del workbook, la tastiera e il ritorno al medesimo dialogo
  dopo New/Edit/Delete. Nessuna migrazione del codice consumer.

- **Changed (STD-04):** More Colors usa Input, Slider, Flex e Typography
  Ant Design per i tre editor RGB, il lightness e le relative anteprime.
  Prima: campi HTML e slider disegnato; dopo: componenti tematizzabili dal
  consumer, spettro H/S indipendente e aggiornamento live al click/drag.
  Restano il template `tabColorDialog`, i binding `red`, `green`, `blue`
  (stringhe per edit manuale, numeri per il picker), `pickerSelected`,
  i valori vuoti e i nomi accessibili. Nessuna migrazione consumer.

- **Changed (STD-05, tranche 1):** le shell dei dialoghi standard, modeless e sheet
  usano i token Ant Design effettivamente presenti nel proprio albero (anche per
  le variabili CSS del contenuto legacy); i titoli lunghi sono troncabili, le azioni
  e le schede possono andare a capo, i contenitori non eccedono la viewport.
  Prima: colori del body determinati da `Designer.setTheme(...)` e dal foglio CSS
  storico. Dopo: nelle shell React sotto un `ConfigProvider theme={{ token: {
colorPrimary: '#2457ab', fontSize: 17 } }}` il body segue il provider, senza
  riscrivere i token del workbook/host. Firme API e modello tastiera invariati;
  `setTheme/getTheme` restano per le parti legacy. La propagazione del provider
  dal consumer al Designer costruito in una root React separata è un intervento
  di integrazione ancora da completare con la traccia wrappers.

- **Changed (STD-05, tranche 2):** i template dei dialoghi generici usano la
  tipografia, le spaziature, i bordi dei gruppi e i separatori del ConfigProvider.
  Zoom, Insert/Delete Cells e Create Sparklines adottano un body a dimensione
  dipendente dal contenuto, non una geometria fissa. Prima: ad esempio un
  `{ type: 'GroupBox', text: 'Options', children: [...] }` era impaginato con
  colori e misure legacy; dopo: la stessa dichiarazione segue
  `<ConfigProvider theme={{ token: { borderRadius: 11, paddingSM: 19, fontSize: 20 } }}>`
  nell'albero React che ospita il dialogo. Nessun cambio a firme, binding,
  className dichiarative dei template, nomi accessibili o modello tastiera.
  Le misure specifiche dei dialoghi specializzati restano da migrare.

- **Changed (STD-05, tranche 3):** Find/Replace e Insert Hyperlink non
  impongono più dimensioni fisse ai campi e ai contenitori: le righe vanno
  a capo, l'altezza segue il contenuto e i risultati della ricerca scorrono.
  Prima: dimensioni e distanze fissate dalla skin storica; dopo: lo stesso
  template (`findDialogTemplate` o `hyperlinkDialogTemplate`) usa i token,
  ad esempio `<ConfigProvider theme={{ token: { controlHeight: 40 } }}>`
  nell'albero React che ospita il dialogo. API, template, opzioni, risultati,
  binding, navigazione e azioni rimangono invariati.

- **Changed (STD-05, tranche 4):** le schede Number, Alignment, Font e
  Protection di Format Cells non dipendono più da rettangoli assoluti:
  colonne e gruppi vanno a capo, liste e spinner seguono la dimensione dei
  controlli, bordi, testo e spaziature seguono il tema consumer.
  Prima: `designer.showDialog('formatDialogTemplate', data, callback)`
  con un corpo di geometria fissa; dopo: la stessa chiamata, con i token
  del `<ConfigProvider theme={{ token: { controlHeight: 40, paddingSM: 19 } }}>`
  effettivamente presente nell'albero del dialogo. Firme, categorie,
  anteprime del formato, valori, callback e modello tastiera invariati.
  Le altre schede e i popup condivisi restano nella prossima tranche.

- **Changed (STD-05, tranche 5):** Border e Fill di Format Cells, il menu
  colore condiviso e i popup More Colors/Fill Effect seguono i token del
  ConfigProvider effettivo; gruppi, campi e anteprime si adattano al contenuto
  e alla larghezza disponibile. Prima:
  `designer.showDialog('formatDialogTemplate', data, callback)` con
  posizionamenti e skin fissi; dopo: stessa chiamata sotto
  `<ConfigProvider theme={{ token: { controlHeight: 48, colorPrimary: '#176a42' } }}>`
  nell'albero React del dialogo. La selezione di bordi, colori (compresi i nomi
  tema del workbook), pattern e gradienti, i callback e le firme non cambiano.

- **Changed (STD-05, tranche 6):** Cell Button, Padding, Decoration e Mask
  completano il layout a flusso di Format Cells. Prima:
  `designer.showDialog('formatDialogTemplate', data, callback)` con
  geometria e colori UI fissi; dopo: la stessa chiamata, con
  `<ConfigProvider theme={{ token: { controlHeight: 48, paddingSM: 19 } }}>`
  effettivamente presente nell'albero React del dialogo. Liste, gruppi,
  campi, glifi e palette seguono il tema; le anteprime dei dati, le firme,
  i binding, gli id, la selezione e le callback restano invariati.

- **Changed (STD-05, tranche 7):** Spread Settings, Sheet Settings,
  Custom Lists, Named Patterns e gli editor Manage Icons/Manage Style
  seguono il tema consumer; gruppi, colonne, campi e tabelle si adattano
  al contenuto con wrap e scroll. Prima:
  `designer.showDialog('spreadSettingDialogTemplate', data, callback)`
  (analogamente `sheetSettingDialogTemplate`), con metriche fisse del
  modello; dopo: la stessa chiamata, con un
  `<ConfigProvider theme={{ token: { controlHeight: 48, paddingSM: 19 } }}>`
  nell'albero React effettivo. Firme, template, dati e binding delle opzioni,
  selezioni, callback e tastiera non cambiano.

- **STD-05 (Data dialogs):** Sort e Sort Options, Remove Duplicates, Text to
  Columns, Subtotal e Validation Highlight adottano contenitori flessibili,
  collezioni scrollabili e token Ant Design del provider effettivo. Prima
  gli stessi template (`customSortDialogTemplate`, `removeDuplicatesTemplate`,
  `textToColumnDialogWizardStep1Template`, `subTotalDialogTemplate` e
  `dataValidationDialogTemplate`, sezione Highlight Style) consumavano
  rettangoli e colori CSS fissi; dopo gli stessi nomi, binding e chiamate
  `designer.showDialog(...)` seguono il tema e lo spazio disponibile. Nessuna
  migrazione API; l'anteprima canvas continua a supportare le selezioni e il
  righello di larghezza fissa.

- **Changed (STD-05, tranche 9):** Select Data Source, Add/Edit Series,
  Axis Labels e Hidden and Empty Cell Settings seguono il tema Ant Design
  effettivo. Prima: `designer.showDialog('selectDataDialogTemplate', data, callback)`
  con pannelli e sotto-dialoghi a dimensioni CSS fisse; dopo: la stessa
  chiamata, con pannelli e liste dimensionati dai token del provider e
  toolbar che vanno a capo. Nomi dei template, binding, firme, ordine delle
  azioni e tastiera invariati; nessuna migrazione API.

- **Changed (STD-05, tranche 10):** Insert/Change Chart Type, Custom
  Combination e Manage/Create Cell States adottano un layout a flusso e
  i token del provider Ant Design effettivo per misure, bordi, selezioni
  e glifi. Prima: `designer.showDialog('insertChartDialogTemplate', data, callback)`
  e `designer.showDialog('cellStateManagerTemplate', data, callback)`
  consumavano geometrie e skin fisse; dopo: le stesse chiamate con layout
  adattabile e tema consumer. Nomi, binding, callback, tastiera e API
  invariati; nessuna migrazione. I colori espliciti degli stili del
  workbook non sono sostituiti dal tema.

- **Changed (STD-05, tranche 11):** New Formatting Rule, Conditional
  Formatting Rules Manager e quick rules adottano i token del provider
  Ant Design effettivo. Prima: `designer.showDialog('newFormattingRuleDialogTemplate', data, callback)`
  usava dimensioni e offset fissi variabili per tipo, con editor e
  anteprime vincolati a geometrie legacy; dopo: stessa chiamata, corpo
  adattabile, colonne a flusso e liste scrollabili. Anche
  `ruleManagerDialogTemplate` e `conditionalFormatQuickRuleDialogTemplate`
  mantengono nomi, binding, callback e tastiera; nessuna migrazione API.
  I colori espliciti delle regole e dei preset restano dati del workbook.

- **STD-05, tranche 12 — Changed:** Barcode, Move Chart, Insert Slicer e
  Page Setup seguono la dimensione dei controlli, gli spazi e i colori
  del `ConfigProvider` effettivo; colonne e schede non dipendono più
  dai rettangoli fissi legacy. Prima: `designer.showDialog('pageSetupDialog', data, callback)`
  usava tab e pannelli con offset e dimensioni in pixel fissi.
  Dopo: stessa chiamata, tab e pannelli in flusso e anteprime a token.
  Analogamente `barcodeDialogTemplate`, `moveChartDialogTemplate`
  e `insertSlicerDialogTemplate` mantengono API, nomi, binding,
  callback e tastiera. Nessuna migrazione API; colori del barcode come dati.

- **STD-05, tranche 13 — Changed:** Go To, Go To Special e Series
  adottano layout adattabile, colori e misure del ConfigProvider effettivo.
  Prima: `designer.showDialog('gotoSpecialDialogTemplate', data, callback)`
  usava una superficie di dimensioni fisse, colonne e rientri in pixel.
  Dopo: la stessa chiamata presenta gruppi a flusso con spazi da token.
  Anche `gotoDialogTemplate` e `fillSeriesDialogTemplate` conservano
  API, azioni, nomi, binding e tastiera; nessuna migrazione necessaria.

- **STD-05, tranche 14 — Changed:** Table/Pivot Style, Name Manager e
  Insert Function/Function Arguments seguono i colori e le misure del
  ConfigProvider effettivo, con colonne adattabili e liste scrollabili.
  Prima: `designer.showDialog('tableStyleDialogTemplate', data, callback)`
  presentava misure fisse e bordi propri per gli elementi e l'anteprima.
  Dopo: la stessa chiamata usa superfici a token e gruppi che vanno a capo.
  Anche `pivoTtableStyleDialogTemplate`, `nameManagerDialogTemplate`,
  `insertFunctionDialogTemplate` e `moreFunctionDialogTemplate`
  mantengono API, nomi, binding, azioni e tastiera. Nessuna migrazione API.

- **STD-05, tranche 15 — Changed:** New/Edit Name, Data Validation, i
  dialoghi Formula Sparkline e Cell Type Settings seguono misure e
  spazi del ConfigProvider effettivo, con righe adattabili e contenuto
  a flusso. Prima: `designer.showDialog('newNameTemplate', data, callback)`
  aveva una colonna etichette e una cornice in pixel fissi; dopo: stessa
  chiamata, etichette e campi dimensionati dai token. Anche
  `dataValidationDialogTemplate`, `formulaSparklineDialogTemplate` e
  i template `*CellTypeDialogTemplate` mantengono API, binding, callback,
  nomi accessibili e tastiera. Nessuna migrazione API.

- **STD-05, tranche 16 — Changed:** i dialoghi di protezione, Row Height /
  Column Width (incluse le dimensioni standard), Create Table, Goal Seek
  (e Status) e Format Comment seguono i token del ConfigProvider effettivo.
  Prima: `designer.showDialog('protectSheetDialogTemplate', data, callback)`
  apriva una cornice di misura fissa con rientri e colori propri; dopo:
  stessa chiamata, corpo scrollabile con larghezza derivata da controlHeight,
  spazi e campi adattabili. Step/Pause restano disabilitati nel footer
  Goal Seek Status, senza posizionamento assoluto. Nessuna migrazione API:
  nomi dei template, dati, binding, azioni e tastiera invariati.

- **STD-05, tranche 17 — Changed:** i template contestuali di celle e
  fogli (tag, valore predefinito, Rich Text, Transform Cells, Header Cells,
  Outline Column, Cell Template, New Cell Style, Shape Hyperlink,
  Group/Ungroup, Rename Sheet, Move/Copy e Unhide) seguono le misure
  e gli spazi del ConfigProvider effettivo.
  Prima: `designer.showDialog('headerCellsDialogTemplate', data, callback)`
  usava una cornice e una griglia di proprietà a larghezze fisse.
  Dopo: stessa chiamata, corpo scrollabile, colonne adattabili e campi
  dimensionati dai token. Nessuna migrazione API: nomi, binding, valori,
  azioni e tastiera invariati.

- **STD-05, tranche 18 — Changed:** More Colors, i picker colore dei
  template e i dialoghi Size and Position, Camera, Format Chart Area,
  Resize Table, Sparkline Weight e Chart Alt Text seguono le misure e
  gli spazi del ConfigProvider effettivo. Prima:
  `designer.showDialog('tabColorDialog', data, callback)` apriva un
  selettore H/S di 200×160 px; dopo: stessa chiamata, spettro flessibile
  con altezza da controlHeight e campi RGB che vanno a capo. Gli altri
  template ora hanno il corpo scrollabile a contenuto; la palette
  condivisa resta accessibile anche su viewport stretti. Nessuna
  migrazione API: valori RGB/HSL, binding, azioni e tastiera invariati.

- **STD-05, tranche 19 — Changed:** superficie della shell e contenitore
  del foglio adottano i token del ConfigProvider effettivo; la tipografia
  non impone più font e misura globali propri.
  Prima: shell con font Segoe UI/12px e fondi CSS fissi; dopo: la stessa
  UI React segue `<ConfigProvider theme={{ token: { fontFamily: 'serif',
fontSize: 18, colorBgLayout: '#efefef' } }}>` quando renderizzata
  nel suo albero. Nessun cambio alle firme pubbliche, ai dati o al
  rendering canvas. La propagazione del provider attraverso la root
  React indipendente rimane da integrare con la traccia wrappers.

- STD-05 (tranche 20): i pittogrammi dei controlli della UI del Designer
  seguono i colori del ConfigProvider effettivo, inclusi testo, fondi,
  bordi e accenti semantici; le anteprime di formati e le palette campione
  del documento conservano i loro colori. Prima: i glifi usavano una
  palette fissa anche con un tema scuro/custom. Dopo: il tema aggiorna
  i glifi senza rimontarli né cambiare i loro ID, dimensioni o geometria.
  Interfaccia prima/dopo invariata (iconClass nei comandi e nei template);
  nessuna migrazione delle configurazioni.

- **STD-05, tranche 21 — Added:** `Designer#setConfigProviderTheme(theme?: ThemeConfig)`
  trasmette il tema Ant Design del consumer alla root React indipendente del
  Designer, incluso l'algoritmo chiaro/scuro. Il cambio di tema mantiene
  workbook, componenti montati e dialoghi aperti; senza argomento ripristina
  il tema predefinito Ant Design. `getTheme/setTheme` rimangono separati.

  Prima:

  ```ts
  const designer = new Designer(host);
  // Il ConfigProvider esterno non raggiunge la root imperativa.
  ```

  Dopo:

  ```ts
  const designer = new Designer(host);
  designer.setConfigProviderTheme({ algorithm: theme.darkAlgorithm });
  // Ripristino del default Ant Design:
  designer.setConfigProviderTheme();
  ```

  Il wrapper React dovrà passare il valore di
  `useContext(ConfigProvider.ConfigContext).theme` alla creazione
  dell'istanza e a ogni cambio del tema (integrazione della traccia wrappers).
  Nessuna migrazione obbligatoria per i consumer imperativi.

- **STD-08, tranche 1 — Added:** accesso React programmatico a un Designer
  esistente tramite `DesignerProvider`, `DesignerContext`,
  `useDesignerControls(): DesignerControls` e `useDesignerVersion(): number`.
  Il provider non assume la proprietà del Designer; il hook dei controlli
  non sottoscrive il rendering, mentre il hook della versione aggiorna
  esplicitamente sui cambi della UI. Le operazioni e l'API imperativa
  preesistenti rimangono invariate.

  Prima (passaggio esplicito via prop):

  ```tsx
  <DesignerActions designer={designer} />
  // Nel componente: designer.getWorkbook()
  ```

  Dopo (accesso all'istanza nello scope del provider):

  ```tsx
  import {
    DesignerProvider,
    useDesignerControls,
  } from '@sheetsmith/spread-sheets-designer';
  <DesignerProvider designer={designer}>
    <DesignerActions />
  </DesignerProvider>;
  // Nel componente: useDesignerControls().getWorkbook()
  ```

  Opzionale: `useDesignerVersion()` per aggiornare un componente alla
  revisione della UI. Entrambi i hook lanciano un errore fuori dal context.
  Nessuna migrazione obbligatoria (aggiunta retrocompatibile).

- **Changed (STD-10):** nel dialogo Page Setup, Header/Footer usa la cultura del
  workbook per formattare le date delle anteprime e dei preset; Zoom localizza le
  etichette percentuali in sola lettura. Prima: data `12/1/2026` anche quando
  CultureManager esponeva `getCultureInfo('it-IT')`, zoom `75%` fisso. Dopo:
  data `01/12/2026` con it-IT; zoom `75 %` con fr-FR, `75%` con en-US.
  API e valori d'ingresso/uscita invariati: il preset continua a scrivere
  `&D` e la scelta zoom continua a fornire `'75'` (punti percentuali).
  Nessuna migrazione richiesta.
