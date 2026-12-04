# Registro test designer3 — B5

## STD-04, tranche 1

- `test/task147-panels-dom.test.ts`, «selection pane nests panel ...»: prima classe e wrapper immagine del close e percorso CSS della toolbar; dopo pulsante nativo con nome Close, contenuto icon-only e SVG (stesse verifiche), pulsante con testo Show All. Motivo: Button Ant Design sostituisce markup custom; tutte le asserzioni sul contenitore e titolo restano.
- Stesso file, «comments panel: trial frame ...»: prima classe New, struttura del dropdown e span con classi checkbox, accesso a Active Only e Reset All via classi della vecchia UI; dopo button con nome New/Filter By/Reset All e input checkbox con label esatte nell'ordine, click e stato nativo `checked`. Popover monta il filtro nel portale. Invariati contatore, indirizzo B2, presenza item, testi del filtro, numero opzioni, numero thread dopo reset; nessun test o asserzione comportamentale rimosso.
- Stesso file, «dv-stack carries ...»: aggiunte verifiche di attivazione e `aria-pressed` tramite pulsanti nominati; pin precedenti intatti.
- Stesso file, nuovo test «Selection Pane buttons preserve object selection, visibility and rename»: copertura aggiuntiva di selezione, Hide/Show All, visibilità individuale/deselezione, Escape e Invio sul rename.

## STD-04, tranche 2

- `test/task147-zoom-mounted.test.ts`, «toggling Zoom and Zoom Slider off keeps the nodes ...», «toggling them back on ...»: prima ricerca delle righe per classe `.gc-statusbar-contextmenu-content` dentro l'host e dei pulsanti per classi custom; dopo ricerca per ruolo `menuitem` e nome accessibile nel portale Dropdown, pulsanti per nome `Zoom Out` / `Zoom In`. Invariate asserzioni sui nodi montati, classe di visibilità, testo 100% e ripristino.
- `test/task158-zoom-slider.test.ts`, «two ▸ clicks land on exactly 120 % ...», «a knob press drags live along the grid»: prima accesso al pulsante e alla manopola via classi custom, dopo `button[aria-label="Zoom In"]` e `[role="slider"][aria-label="Zoom"]`. Motivo: sostituzione con Button e Slider. Tutti gli eventi e tutte le asserzioni (step, press/mousemove/mouseup, valori esatti e label) immutati; preservati anche i test di mapping e geometria dei relativi helper.
- Stesso file, nuovo test «the accessible slider changes zoom with arrow keys and reaches both bounds»: copertura aggiuntiva di ArrowRight, Home/End, valori accessibili 100%/25%/400%, superamento dei plateau e pulsante Zoom Out. Nessuna asserzione preesistente rimossa.

## STD-04, tranche 3

- Nuovo file `test/context-menu-antd.test.ts`: aggiunte prove DOM per disabilitazione di Unhide senza fogli nascosti (click non esegue il comando), chiusura Escape, Hide del foglio cliccato non attivo, navigazione Home/frecce/End/Invio nel submenu posizione, selezione mouse di Accent 1 con pointerdown all'interno del popup e dispatch undoable con nome del foglio e nome tematico invece di RGB. Nessuna asserzione/test esistente modificata.

## STD-04, tranche 4

- Nuovo file `test/command-palette-antd.test.ts`: cinque prove montate, con il registro comandi e il ranking reali. Verificano autofocus, limite 50 caratteri, gruppi e ruoli accessibili, selezione circolare con frecce/Invio e dispatch dell'id comando, ricerca e reset dell'opzione attiva, Find With con testo trimmato, Clear e ritorno al campo, Escape, hover/press/click e dismiss esterno senza dispatch. Le quattro prove di `command-palette-groups.test.ts` restano intatte. Nessuna asserzione di test preesistente modificata.

## STD-04, tranche 5

- `test/task64-dialogs.test.ts`, «the fx button opens the Insert Function dialog»: prima `button.fx`, dopo Button con aria-label Insert Function; invariata asserzione sul numero di chiamate. «the name box dropdown lists the defined names and selecting one ranges + names the box»: prima `.gc-name-box-dropdown` e `.gc-name-box-dropdown-item` nell'host, click su `.gc-designer-namebox-arrow`; dopo listbox con nome Name Box Dropdown e opzioni per ruolo nel portale Ant Design, apertura con Button nominato e act asincrono; fixture montata nel documento e rimossa a fine prova. Invariati ordine/valori NorthCell e Sales, range B2:B5, nome tracciato e valore finale del Name Box.
- `test/task130-designer-a11y.test.ts`, «fx buttons announce "Cancel Edit" / "Commit Edit" / "Insert Function"»: prima classi private dei tre pulsanti, dopo elementi button per nome accessibile; invariati i tre valori aria-label.
- Nuovo file `test/formula-editor-antd.test.ts`: due prove montate verificano formula visualizzata e commit su blur, aggiornamento al cambio cella, abilitazione/disabilitazione alla selezione di una forma. Nessuna asserzione precedente modificata.

## STD-04, tranche 6

- Nuovo file `test/backstage-antd.test.ts`: sette prove montate per azione Blank e Back, flag Open/Save (default, disabilitazione/indeterminato, persistenza e parametri IO), Import CSV (escape dei delimitatori, password e valori persistenti), Export CSV (opzioni e Save File), Export PDF (metadati, scelta foglio via Select e persistenza tra formati), proprietà documento effettive sul workbook e orientamento Print. Le azioni di file sono osservate al confine con la logica IO già coperta da task108/task128, mentre le proprietà e la stampa usano il workbook reale. Nessuna asserzione di test preesistente modificata.

## STD-04, tranche 7

- Nuovo file `test/insert-ui-antd.test.ts`: sette prove montate verificano nomi e ordine di tutte le 186 forme, 23 sparklines e nove form controls; selezione dell'id del tool, dispatch del comando, chiusura del menu, comparsa e annullamento Escape del layer; modifica di posizione, rotazione, testo e chiusura del pannello; visibilità/attributi di fill e line e valori numerici; modifica colore RGB con ColorPicker e preservazione della trasparenza. Le patch passano da `runUndoable` al vero `applyInsertAction` sul workbook. Nessuna asserzione preesistente modificata.

## STD-04, tranche 8

- Nuovo file `test/pivot-ui-antd.test.ts`: sette prove montate per scelta placement, abilitazione location e valore del range; tutte le sette unità grouping, selezione multipla e intervallo string; lista completa degli undici subtotali, binding numerico e OK; apertura/annullamento Modal Format Cells senza commit o perdita dello stato; selezione multipla, flag layout e persistenza al cambio tab; inserimento della reference quotata nella formula; menu con enablement derivato dal PivotTable reale, target ancora presente durante il dispatch del comando e chiusura. Nessuna asserzione di test preesistente modificata. Stub locale dell'API Range.getClientRects mancante in jsdom, già adottato nei test di FormatDialog.

## STD-04, tranche 9

- Nuovo file `test/ribbon-direct-controls-antd.test.ts`: quattro prove montate per dispatch di pulsanti icon-only/orizzontali/grandi, id e invalidate; toggle con icona e dbclickCheckbox, checkbox testuale nativa e valori checked in entrambi i sensi; stati enabled, uiDisabled e visible; etichetta non interattiva e tile Shape Style (id, invocazione e disablement). Nessuna asserzione preesistente modificata. La fixture osserva il confine dei comandi; gli effetti sul workbook restano verificati dalle suite di comportamento esistenti.
