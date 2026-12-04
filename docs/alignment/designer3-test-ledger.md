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

## STD-04, tranche 10

- Nuovo file `test/ribbon-combo-controls-antd.test.ts`: cinque prove montate con i controlli del registro e il popup ComboMenu. Verificano commit testo/numerico su Invio, annullamento Escape/blur, opzioni selezionate, toggle/dismiss del menu sull'owner, scelta fit-page, label e azione More Number Formats, clamp 10–400, ripristino draft invalido, incremento/decremento di uno, commit su blur, routing preset al menu padre, variante font size e disablement. task130 conserva ruolo, nome, expanded e tab stop dei combo. Le nuove interazioni da tastiera inviano keydown e keyup come nel browser.
- `test/home-icons-supervisor.test.ts`, «records the font licence and draws the font-size caret like the font-name caret»: prima pin della sola regola CSS `.gc-designer-fontsize-arrow::after` con bordo 3/3/4 px e colore #888888; dopo verifica di entrambi i pulsanti caret con ruolo nativo button, nome Font Family/Font Size, abilitazione e simbolo di apertura nella nuova UI Ant Design. Motivo B5.2: il disegno precedente era puro CSS, sostituito da Button; le due asserzioni sulla licenza e tutte quelle sulle icone vettoriali restano intatte.

## Tranche 11 — color picker e palette colore

- `test/task130-designer-a11y.test.ts`, «combos are named comboboxes with aria-expanded; only the trial tab stops are focusable»: prima accesso al wrapper con `.gc-designer-ribbon-colorPicker`, dopo con `[role="combobox"][aria-label="Background Color"]`. B5.2: sostituita solo la classe privata; tutte le asserzioni di ruolo, nome, expanded e tabIndex restano intatte.
- `test/task133-cursor-parity.test.ts`, «ribbon tabs, the File button and interactive controls use the hand cursor»: prima pin CSS `.gc-designer-combo-container.gc-designer-ribbon-colorPicker` con cursor pointer; dopo quel singolo pin è coperto dalla nuova prova DOM `test/ribbon-color-controls-antd.test.ts`, «opens the named palette from the native button, retains all color choices and dispatches the theme tint name», che verifica il cursore calcolato del pulsante Ant Design per nome accessibile, l'abilitazione, l'apertura, entrambe le palette e il dispatch. B5.2: la classe e la regola di stile legacy non esistono più. Tutti gli altri pin del test restano invariati.

### Tranche 12 — trigger tema e gallery temi/stili pivot

- Nuovo `test/ribbon-theme-controls-antd.test.ts`: cinque prove montate per owner/tema workbook (tutti i fogli), dispatch separato Colors/Fonts, aggiornamento della sola parte colore/font, id e stato della tile builtin, azioni contestuali builtin/custom e footer. Prima: nessun test montato per questi controlli; dopo: comportamento verificato tramite ruolo/nome e payload. Nessun test preesistente modificato.

## Tranche 13 — gallery grafici Insert e Chart Design

- Nuovo `test/ribbon-chart-galleries-antd.test.ts`: undici prove montate nel RibbonMenu. Verificano tutte le 37 opzioni dei sette tipi di gallery con label risorsa/id nell'ordine, preview SVG e invocazione del comando; indice e suggerimento Quick Layout in entrambe le vie di apertura; valori Chart Style, chiusura su scelta/Escape e adattamento a un host stretto; tutte le 17 chiavi delle palette e bande risolte dal workbook, con payload e dismiss. Gli effetti dei comandi e i preset sono già coperti dalle suite preesistenti. Nessuna asserzione preesistente modificata.

## STD-04, tranche 14 — trigger dropdown/split e launcher di gruppo

- `test/task130-designer-a11y.test.ts`, «dropdown buttons carry aria-haspopup + aria-expanded=false while closed», «the open ribbon menu flips aria-expanded to true»: prima accesso al div `.gc-designer-ribbon-list` con role button, dopo al Button Ant Design nominato Border con aria-haspopup. Invariate le asserzioni di ruolo, aria-haspopup ed expanded false/true. Il contenitore ora ha ruolo group per evitare pulsanti accessibili annidati (B5.2: cambia solo l'accesso al controllo sostituito).
- `test/task133-cursor-parity.test.ts`, «ribbon tabs, the File button and interactive controls use the hand cursor»: prima pin CSS del cursore su `.gc-designer-ribbon-list-triangle`; dopo verifica del cursore calcolato del Button Border nella prima prova di task150. Tutti gli altri pin invariati. Motivo B5.2: il glyph CSS è sostituito dal pulsante Ant Design.
- `test/task150-caret.test.ts`, «draws the 6.5 px x 4 px triangle measured from the trial», «uses the trial caret ink #888888 (was #444 — too dark)»: prima solo regole di geometria e colore del triangolo CSS; dopo prove montate «exposes a named native caret button and opens the menu with its control as owner», «keeps both halves truly disabled when command state disables them». Verificano nome, puntatore, tabIndex, expanded, toggle, owner e disablement. Motivo B5.2: la caret è ora parte di un Button Ant Design e il colore/geometria non sono più il contratto. Aggiunte cinque prove per split (Border/Paste), main dei non-split, overflow, collasso/indicatore Font, Shape Styles More e popup annidato; verificano id, payload e assenza di dispatch indesiderati.

## STD-04, tranche 15 — liste comandi, sottomenus e cronologia

- Nuovo `test/ribbon-command-menus-antd.test.ts`: sei prove (cinque montate e una sul modello) per visibilità/disabilitazione/checked, id e icona vettoriale, separatori/titoli/gruppi/config, riga con sola freccia decorativa, hover e invocazione del figlio senza dispatch del padre, frecce destra/sinistra con ripristino del focus ed Escape, selezione con payload numerico originale, Undo/Redo al secondo livello con valori e profondità degli stack verificati sul workbook reale. Le prove esistenti su palette annidata e pruning dei grafici restano invariate. Nessuna asserzione di test preesistente modificata.

## STD-04, tranche 16 — gallery funzioni e More Functions

- Nuovo `test/ribbon-function-menus-antd.test.ts`: sedici prove montate per le undici categorie con tutte le 472 opzioni in ordine, nomi accessibili, id e invocazione canonica di Function Arguments; cinque categorie More Functions con icone, hover e selezione nel popup ancorato, apertura su click senza dispatch, Escape dal popup, navigazione da tastiera tra i livelli, localizzazione italiana separata dal payload, Enter/Escape e dismiss su pointerdown esterno. Le prove preesistenti sui cataloghi, localizzazione e comandi restano invariate. Nessuna asserzione preesistente modificata.

## STD-04, tranche 17 — gallery Paste

- Nuovo `test/ribbon-paste-gallery-antd.test.ts`: sette prove montate verificano le tre sezioni e tutte le quindici tile nell’ordine configurato, nomi risorsa, icone, tab stop, separatore e Paste Special; dispatch senza parametri aggiuntivi da ciascuna sezione e da Paste Special, stato live di visibilità/enablement, chiusura alla scelta, Escape e pointerdown esterno senza dispatch. Restano invariate le prove esistenti sui modi di incolla, effetti sul workbook, icone e dismiss. Nessuna asserzione preesistente modificata.

## STD-04, tranche 18 — Shape Size, Shape Styles More e Page Setup

- `test/task160-margins-canvas.test.ts` — «DOM: one 260x255 canvas in the trial spread-template TABLE/TR scaffold; no preset captions in the DOM»: prima `host.querySelector('.gc-designer-ribbon-separator-horizontal')` truthy; dopo `host.querySelector('[role="separator"]')` truthy. Motivo B5.2: Divider Ant Design sostituisce la classe privata; tutte le altre asserzioni su scaffold, dimensioni, testi, geometria, pittura, hover, click e stato Custom sono intatte.
- Nuovo `test/ribbon-page-shape-controls-antd.test.ts`: sei prove montate su RibbonMenu per modifica live di altezza/larghezza di più forme selezionate senza toccare le altre, rifiuto dei valori non positivi/vuoti, lock del rapporto, Escape, Invio e incremento da freccia, tutte le dieci carte nell'ordine dei dati con nomi risorsa e distinzione Letter iniziale/esplicito, payload/dismiss Paper Size, focus e dispatch Custom Margins separato, sette comandi Shape Styles More con menu ancora aperto dopo l'azione. I test preesistenti dei comandi Page Layout e del canvas non cambiano comportamento né asserzioni di valore.

## STD-04, tranche 19 — Table Styles e Cell Styles

- Nuovo `test/ribbon-style-galleries-antd.test.ts`: otto prove montate su RibbonMenu verificano tutte le 60 opzioni Table Styles e i gruppi Cell Styles nell'ordine dei dati, nomi risorsa e payload canonici (inclusi cell type), anteprime e payload dei temi/stili custom registrati sul workbook reale, apertura dei tre dialoghi dopo dismiss, clamp per host stretto, focus, Escape e chiusura esterna senza dispatch. Restano intatte le prove preesistenti su effetti workbook, stili e clamp. Nessuna asserzione preesistente modificata.

## STD-04, tranche 20 — Conditional Formatting

- Nuovo `test/ribbon-conditional-galleries-antd.test.ts`: otto prove montate verificano tutte le 44 tile ordinate nei gruppi originali, nomi accessibili, identificatori canonici e dispatch/dismiss, separatore e tre azioni More Rules, apertura del flyout misto su hover senza eseguire il comando padre, accettazione del pointerdown/click interno, focus e frecce destra/sinistra con ripristino del focus, Escape e dismiss esterno senza dispatch. Le prove preesistenti dei comandi sul workbook, dei dialoghi e del renderer SVG (task153) restano intatte. Nessuna asserzione preesistente modificata.

## STD-04, tranche 21 — Named Cell Templates

- Nuovo `test/ribbon-named-templates-antd.test.ts`: quattro prove montate verificano tutte le 21 card nei tre gruppi in ordine, nomi accessibili, identificatori canonici, esempi delle preview, risorse localizzate senza cambiare i valori, tab stop e focus, comportamento informativo senza dispatch, Escape e chiusura esterna, clamp e scroll entro l'host. Nessuna asserzione preesistente modificata.

## STD-04, tranche 22 — shell ribbon e popup

- `test/task133-cursor-parity.test.ts` — «ribbon tabs, the File button and interactive controls use the hand cursor»: prima pin CSS `.gc-designer-fileMenuButton`, `.gc-designer-ribbon-tab-nav-text`, `.gc-designer-ribbon-tab-collapsed-button`, `.sd-text-content` con `cursor: pointer`. Dopo: solo questi quattro pin puramente CSS rimossi (B5.2); i controlli sostituiti verificati montati in `ribbon-shell-antd.test.ts` per ruolo/nome/stato, click e tastiera. Tutti gli altri pin di task133 e i due test sui cursori non interessati restano intatti.
- Nuovo `test/ribbon-shell-antd.test.ts`: sei prove montate su schede nominate, File con id, commutazione comandi della scheda, collasso/riapertura anche dalla scheda selezionata, dismiss su File e Collapse, visibilità dei tab pivot senza autoattivazione (selezione manuale e fallback Home), stack parent/child, pressione dentro e Escape, token del ConfigProvider, modalità Toolbar e Invio da tastiera.

## STD-05, tranche 1

- `test/dock-theme.test.ts`, tre nuove prove: Selection Pane e Threaded Comments seguono token chiari/scuri per superficie, bordo, testo, tipografia, spaziatura e rail senza rimontaggio; il frame pivot mantiene lo stesso host quando nascosto e aggiornato al tema dark. Nessun test preesistente modificato; le quattro prove task147 su DOM, selezione, rename e filtro restano intatte.

## STD-05, tranche 2

- Nuovo `test/formula-theme.test.ts`: prova montata del passaggio tra due temi consumer, incluso darkAlgorithm; verifica font, superficie, bordo/radius, caret, padding, posizionamento del pannello inferiore, preservazione del testo e dei colori dei riferimenti, stessa istanza DOM e resize con altezza persistita. Nessuna modifica ai test preesistenti, inclusi task147 e formula-bar-text.

## STD-05, tranche 3

- Nuovo `test/backstage-theme.test.ts`: prova montata del cambio live dei token chiari/scuri del consumer, con font (anche variabile CSS ereditata), superfici, separatore, padding e scala delle icone, anteprima Print e pagina corrente mantenute senza rimontaggio, nome del file conservato tornando a Save. Nessun test preesistente modificato, incluse le prove dei flag/IO e dell'orientamento di stampa.

## STD-05, tranche 4

- Nuovo `test/popup-theme.test.ts`: due prove montate di cambio live del ConfigProvider (incluso darkAlgorithm) per font, colore, superficie, radius e dimensioni dei glifi, senza rimontare la command palette o il menu contestuale. Conservati query, highlight e focus della palette, highlight da tastiera del menu, azione Hide sul foglio cliccato e dismiss. Nessuna modifica ai test preesistenti.

## STD-05, tranche 5

- Nuovo `test/insert-pivot-theme.test.ts`: tre prove montate di cambio ConfigProvider, con darkAlgorithm, per Format Shape e gallery Insert (font, superficie, padding, bordo, stessa forma e avvio Form Control), overlay di trascinamento (colori effettivi dei token, dimensioni e completamento), menu pivot e opzioni (font, superficie, radius, bordo, campo/voce selezionati e dispatch). Nessun test preesistente modificato.

## STD-05, tranche 6

- Nuovo `test/ribbon-surface-theme.test.ts`: due prove montate (Classic e Toolbar) di cambio live dei token light/dark, font ereditato, separatori, padding e radius della shell/popup di gruppo, conservando le superfici DOM, il valore del combo, lo stato del menu e il dispatch del comando. Nessuna modifica ai test preesistenti, incluse le sei prove di `ribbon-shell-antd.test.ts`.

## STD-05, tranche 7

- Nuovo `test/ribbon-gallery-theme.test.ts`: tre prove montate aggiornano il ConfigProvider light/dark, verificano spaziatura e padding della gallery chart con artwork invariato e dispatch, misura delle icone di menu/azione e colori dei glifi funzione, radius e padding del menu degli stili pivot con anchor e scelta mantenuti. Nessuna modifica ai test preesistenti, compresi task160 e task153 sui painter.

## STD-05, tranche 8

- Nuovo `test/status-bar-consumer-theme.test.ts`: verifica montata di cambio live del ConfigProvider light/dark (font, testo, superficie, bordo, padding e altezza minima), mantenimento degli stessi nodi della barra e del valore Zoom anche quando nascosto mediante il menu; verifica inoltre l'azione Zoom In sul workbook prima e dopo il cambio. Nessuna modifica ai test preesistenti.

## STD-06, tranche 1

- Nuovo `test/preview-overlay-lifecycle.test.ts`: due prove montate di ciclo di vita. La preview deve dipingere l'ultima richiesta ignorando il completamento obsoleto, mantenere l'indice del pager dopo il refresh, ridisegnare al cambio pagina e non dipingere dopo unmount; l'overlay deve rimuovere Escape al detach e ripristinarlo al mount successivo. Nessuna modifica ai test preesistenti.

## STD-06, tranche 2

- Nuovo `test/pivot-panel-lifecycle.test.ts`: prova montata in StrictMode con il pannello core reale, verifica istanza e host invariati al hide, attach al cambio pivot e al rename, menu chevron e drop verso il pivot target mentre nascosto, localizzazione dopo mutazione DOM, destroy e rimozione dei listener/observer al detach, nuovo montaggio funzionante. Nessun test preesistente modificato.

## STD-06, tranche 3

- Nuovo `test/formula-bar-lifecycle.test.ts`: tre prove montate in StrictMode verificano iscrizione unica agli otto eventi workbook, refresh del Name Box anche con formula invariata, mirroring di EditChange mentre la cella è in editing, rimozione e ripristino delle sottoscrizioni; rilettura del workbook dopo fromJSON e sincronizzazione dello scroll del layer sintattico; inserimento funzione già pendente al mount con focus/caret e annullamento del frame al detach. Nessun test preesistente modificato.

## STD-06, tranche 4

- Nuovo `test/ribbon-lifecycle.test.ts`: tre prove montate in StrictMode verificano clamp dopo mount e cambio anchor, stack parent/child con unico listener Escape, pressione sull'owner e marker di toggle, cleanup al detach; comparsa dei tab contestuali, priorità Chart Design, mantenimento della scelta manuale, riattivazione solo alla ricomparsa e fallback Shape Format/Home senza attivare Sparkline. Nessun test preesistente modificato.


## STD-06, tranche 5 (risposta supervisore 16:00)

- Nuovo `test/ribbon-width-lifecycle.test.ts`: due prove montate della sottoscrizione di useRibbonWidth. In StrictMode verifica larghezza dell'host, aggiornamento da ResizeObserver, fallback a innerWidth e aggiornamento da window.resize, sostituzione host/observer, cleanup al detach e corrispondenza dei listener aggiunti/rimossi; senza ResizeObserver verifica che resize continui ad aggiornare la larghezza. Nessuna modifica ai test preesistenti.

## STD-10, tranche 1 (risposta supervisore 19:00)

- Nuovo `test/ui-date-format.test.ts`: 5 prove. Timestamp noto (29 febbraio 2024, 13:05 locali) per CultureManager EN e IT sia come Date sia come ISO, incluso rendering del reply e mancata mutazione del timestamp; i due campi data pivot mostrano valori locali EN/IT e la selezione del giorno aggiorna il binding canonico M/D/YYYY senza modificare l'altra data; raggruppamento numerico invariato. Nessuna asserzione preesistente modificata.
