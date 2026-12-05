# Registro modifiche test — traccia designer

## STD-04 — tranche 6 (Save File)

File: `packages/spread-sheets-designer/test/task128-file-ui.test.ts`. Decisione del supervisore 2026-12-04 00:55 punto 6, B5.1–B5.5.

| Test                                                                                                                   | Prima                                                                                                                                  | Dopo                                                                                                                                                                            | Motivo                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| shows File Name + File Type combo with the trial labels and Excel type options                                         | `host`, `select[aria-label="File Type:"]`, opzioni native `option`; presenza input/combo, quattro stringhe Excel esatte e titolo/label | DOM del portal, `[role="combobox"][aria-label="File Type:"]`, mousedown per aprire e `[role="option"]`; stesse asserzioni e stesse quattro stringhe                             | Ant Design Select non è un select nativo, il popup è in un portal.                        |
| OK hands back the typed name + chosen file type; a localized tree renames the dialog                                   | Select nativo: value=xlsm + change; callback `{ fileName: 'prova', excelFileType: 'xlsm' }`, titolo e label italiana XLSX              | Combobox via ruolo/nome, apertura mousedown e click sull'opzione Macro-Enabled Workbook; callback e titolo identici, apertura del popup per verificare la stessa label italiana | Cambia solo il modo di raggiungere e selezionare l'opzione, non il valore né il callback. |
| single-type kinds show NO File Type combo (trial: only the name row + extension suffix), Cancel (Escape) resolves null | Assenza di select, presenza input, suffissi .ssjson/.csv/.js/.pdf, Escape → null                                                       | Assenza di role combobox con stesso nome, query nel portal; stesse altre asserzioni ed evento Escape                                                                            | Il nuovo controllo è in un portal, non un select nativo.                                  |

Setup dei tre test SaveFileHost: stub locale di `ResizeObserver` (assente in jsdom, necessario per montare Select), rimosso al teardown; unmount esplicito dei due host Excel per evitare portal residui. Nessun test di geometria coinvolto, nessun cambiamento alle asserzioni di comportamento. Le altre 11 prove del file restano intatte.

## STD-04 — tranche 7 (MessageBox)

| File / test                                                                                                                    | Prima                                                                                                     | Dopo                                                                                                                                                                                           | Motivo                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task130-designer-a11y.test.ts` — dialog roots keep role=dialog + aria-label but no aria-modal/aria-labelledby (official) | Lettura del sorgente dei due host, ricerca letterale del ruolo e aria-label, assenza di aria-modal        | Montaggio di DialogHost e MessageBoxHost; due elementi role=dialog, nomi accessibili esattamente Settings e Warning (risoluzione di aria-label o aria-labelledby, anche da risorsa)            | Decisione 00:55 punto 5: markup antd non è più vincolato alla parità DOM; verificato il contratto accessibile sul DOM reale.                                                           |
| `test/dialog-close-hover.test.ts` — turns the close button red with a white glyph in the light theme                           | Ricerca della regola condivisa (virgola prima del selettore MessageBox) e tre dichiarazioni colore/radius | Ricerca della stessa regola ora con selettore singolo; medesime tre dichiarazioni                                                                                                              | Rimossa solo la parte relativa al controllo migrato; la verifica cromatica del DialogHost legacy rimane identica.                                                                      |
| `test/dialog-close-hover.test.ts` — applies to message boxes too and is shipped in the built stylesheet                        | Presenza selettore hover MessageBox nel CSS sorgente; selettore e rosso nel CSS pubblicato                | Montaggio Modal, close raggiungibile per ruolo/nome e callback 0, Escape → 0, OK → 1, focus sul primario e ritorno al trigger; identiche verifiche sul CSS pubblicato per il DialogHost legacy | B5.2: l'hover cromatico della MessageBox è ora gestito da antd. La verifica del controllo passa dal colore al comportamento; le asserzioni sugli stili ancora pubblicati non cambiano. |

Il secondo file passa a jsdom per il montaggio; nessun altro test di entrambi i file modificato. Totale invariato: 12 test.

## STD-04 — tranche 8 (footer DialogHost)

| File / test                                                                                                                                  | Prima                                                                                                          | Dopo                                                                                                                                                                                      | Motivo                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `test/task121-keyboard.test.ts` — Enter on a focused footer button is left to the browser (Cancel stays Cancel)                              | Primo button del footer senza classe `gc-dialog-button-primary`, fixture risorse vuote; Invio non chiama close | Risorse OK/Cancel nella fixture, button con aria-label Cancel; stesso evento e stessa asserzione                                                                                          | B5.2: distinzione per nome, non per classe di stile.                                                                       |
| `test/task148-dialog-frame.test.ts` — the trial shows NO pressed transform on dialog buttons (the old sub-pixel translate is gone)           | Regex su dichiarazione CSS del pulsante Format Cells: nessuna translate                                        | DOM montato, pulsanti per nome Back, Next e Finish; Back visivamente disabilitato ma operabile e non chiude, Next realmente disabilitato e non invoca il callback, Finish chiude con true | B5.2: l'asserzione esclusivamente geometrica del controllo sostituito è rimpiazzata da verifica operativa di stato/azione. |
| `test/task148-dialog-frame.test.ts` — the Find tab footer keeps the Replace buttons mounted-but-hidden (trial DOM: 5 buttons, first two 0x0) | Tutti i button nel vecchio footer `.gc-dialog-footer`; nomi ordinati, display e aria-hidden                    | Button con nome accessibile nell'area data-dialog-footer del dialogo; stesse cinque stringhe in ordine, stesse asserzioni di display e aria-hidden                                        | B5.2: Flex antd sostituisce il vecchio contenitore; nessuna asserzione variata.                                            |

## STD-04 — tranche 9 (shell sheet / Paste Special)

| File / test                                                                                                        | Prima                                                                           | Dopo                                                                                                                                                                                                                           | Motivo                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — keeps the sheet-chrome dialog (Paste Special) nested in the centring overlay | Classe `.gc-dialog-sheet` e classe del nodo padre `.gc-designer-dialog-overlay` | Dialogo montato per ruolo, nome Paste Special, aria-modal, id template; click fuori non chiude, primo campo focalizzato; Close/Paste Link/OK/Cancel per nome, stessi Tab stop, click e Invio/Escape verificano callback esatti | B5.2: la struttura annidata legacy e la centratura sono sostituite dalla Modal antd; al posto del vincolo DOM si verifica il comportamento della shell e dei controlli. |
| `test/task148-dialog-frame.test.ts` — sheet-chrome dialogs never drag                                              | Selettori `.gc-dialog-sheet` e `.gc-dialog-header`                              | Dialogo per ruolo e header dal riferimento aria-labelledby; identici pointerdown/move, identico atteso `style.left === ''`                                                                                                     | B5.2: cambia solo il modo di raggiungere la shell sostituita, non la prova di assenza del drag.                                                                         |

Nessuna modifica a `paste-modes.test.ts`, `task121-keyboard.test.ts` o ai test del template/config.

## STD-04 — tranche 10 (shell modale standard)

| File / test                                                                                                                                    | Prima                                                                                                           | Dopo                                                                                                                                        | Motivo                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — renders the overlay as an EMPTY element before a modal dialog (opaque colour + opacity .3)               | Overlay vuoto/sibling prima della shell; regex del colore e opacità legacy (light/dark)                         | Dialogo per ruolo/nome, aria-modal, mask presente, click esterno non chiude, Close per nome con callback esatto `('t148Dialog', false)`     | B5.2: la struttura e il colore della maschera sono gestiti da Ant Design; verificati modalità e comportamento della chiusura. |
| `test/task148-dialog-frame.test.ts` — pointerdown+move on the header switches the dialog to explicit left/top and follows 1:1                  | Root/classe header legacy, regola CSS del cursore; attesi left/top, margin/right, important e rilascio del drag | Root per ruolo, titolo da aria-labelledby e handle interno; regola CSS equivalente per il nuovo handle; tutti gli attesi del drag invariati | B5.2: solo il modo di raggiungere la shell e la regola di stile cambiano.                                                     |
| `test/task148-dialog-frame.test.ts` — the drag clamps the dialog fully inside the viewport at a 10px margin (trial edges 10,10 / vw-10, vh-10) | Root e header per classi legacy; clamp 10px e viewport meno dimensioni/margine                                  | Root per ruolo e handle nel titolo accessibile; identici eventi, dimensioni e attesi                                                        | B5.2: adeguamento selettori, comportamento invariato.                                                                         |
| `test/task148-dialog-frame.test.ts` — pointerdown on the close button does not start a drag                                                    | Shell e close per classi legacy; left resta vuoto                                                               | Shell per ruolo e close per nome; stessi eventi e stesso atteso                                                                             | B5.2: controllo sostituito da Ant Design Close.                                                                               |

Nessuna modifica a task130 (nome accessibile), task121 (tastiera), task152, stacking o test API/workbook. Le prove CSS dei controlli/host legacy non ancora migrati restano intatte.

## STD-04 — tranche 11 (shell modeless)

| File / test                                                                                                                          | Prima                                                                 | Dopo                                                                                                                                                                                                                                                          | Motivo                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — mounts NO overlay for the modeless Find/Replace (trial: grid stays clickable while it is open) | Assenza overlay legacy e presenza root per classe/template            | Dialogo per ruolo/nome, stesso ID template e assenza overlay (legacy e antd); verifica non-modalità, focus iniziale sul campo, focus/click esterno e Enter/Escape esterni senza callback, Enter/Escape interni e Close per nome con callback esatti; drag 1:1 | B5.2: shell Card al posto del div legacy; l'assenza di dimming/intercettazione resta verificata e si aggiungono prove comportamentali. |
| `test/task111-find-replace-size.test.ts` — exposes the active tab on the dialog root (DialogHost)                                    | Lettura del sorgente DialogHost e regex `data-active-tab={activeTab}` | Lettura del sorgente ModelessDialogFrame con la stessa regex; la verifica DOM dell'attributo è anche nella prova task148                                                                                                                                      | Il markup della shell modeless è stato estratto. Le asserzioni sulle dimensioni e sul tab attivo non cambiano.                         |

Nessun altro test modificato. Le regole cromatiche/di geometria ancora usate dai dialoghi specializzati legacy restano intatte.

## STD-04 — tranche 13 (TextEditor e NumberEditor)

| File / test                                                                                                                         | Prima                                                                                   | Dopo                                                                                                                                                                                                                                                                                                                                                                      | Motivo                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task152-dialog-states.test.ts` — fields darken their stroke on hover: light -> #c7c7c7 token, dark -> #757575 (both measured) | Regex CSS light/dark per campi generici, select e password, con esclusioni range/search | Test rinominato «legacy fields darken their stroke on hover; migrated text and numeric editors preserve their bindings»: stessi attesi colore delle regole legacy, esclusione dei due Input migrati; DOM montato con password per etichetta, tipo e valore iniziale, focus, campo numerico con valore iniziale 5; modifica password e numero con binding 12.5 e vuoto → 0 | B5.2: il controllo sostituito eredita l'aspetto Ant Design, non deve essere vincolato ai colori legacy; restano gli attesi cromatici per gli altri controlli, aggiunte verifiche operative dei due editor. |

Nessun altro test modificato; 125 file / 1106 test prima e dopo.

## STD-04 — tranche 14 (RangePickButton e RangePickerEditor)

| File / test                                                                                                                                                                | Prima                                                                                        | Dopo                                                                                                                                                                                                                                                                                                             | Motivo                                                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — combo field cursor is auto, the 19px dropdown button and the range picker are pointer                                                | Regole CSS del combo e del cursore del range picker                                          | Stesse asserzioni per il combo; picker per nome, Tab stop 0, focus iniziale sul campo, click aggiorna il binding e il valore visibile (Z2:AA5), non chiude; Enter sul picker invia l'azione predefinita una sola volta e non ripete il pick                                                                      | B5.2: il cursore del nuovo Button è responsabilità antd; sostituita l'asserzione puramente visiva con quella operativa. |
| `test/task148-dialog-frame.test.ts` — New Name: 72px label column, 254px Refer-to input, 96px Comment (beats the generic 120px textarea min-height)                        | Geometria CSS di label, Refer-to editor e textarea                                           | Invariati label/textarea; campo Refer to: inizializzato, focus, modifica manuale e selezione con il pulsante per nome, tabIndex -1, aggiornamento binding, nessuna chiusura. L'atteso B2:C4 è il risultato della formula preesistente (riga finale zero-based), non si corregge quella formula in una tranche UI | B5.2: la larghezza del vecchio editor non è più il contratto; l'editor antd si ridimensiona con Flex.                   |
| `test/task148-dialog-frame.test.ts` — CSS pins: Create Table range container, New Name 280x26 editor, Insert Function 510x30 row, dialog-root outline, dark disabled combo | Quattro asserzioni di misura/bordo dei due range editor, più regole CSS dei controlli legacy | Input e button per nome accessibile Create Table/Refer to:, valori iniziali, tabIndex 0/-1. Tutte le altre regole CSS e gli attesi sui controlli legacy intatti                                                                                                                                                  | B5.2: geometria e colore del composito migrato sostituiti dal contratto semantico.                                      |

Nessun altro test modificato; il test sorgente sui tipi dei template Create Table, i test task159 sui nomi accessibili reali e tutti i test workbook/comandi rimangono intatti.

## STD-04 — tranche 15 (TextArea)

| File / test                                                                                                                                          | Prima                                                                                          | Dopo                                                                                                                                                                                                                                                                            | Motivo                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — New Name: 72px label column, bound Refer-to editor, 96px Comment (beats the generic 120px textarea min-height) | Asserzioni di layout della label, binding/interazioni Refer-to, regex CSS altezza Comment 96px | Test rinominato «New Name: 72px label column, bound Refer-to and multiline Comment editors»: invariati label e Refer-to; campo multilinea individuato per nome accessibile, valore iniziale, Tab stop, focus, modifica su due righe e binding, Enter non chiude, Escape annulla | B5.2: altezza/misure del vecchio textarea sostituite da verifiche d'interazione con Ant Design. |

Setup ambiente `test/setup-env.ts` registrato in `vitest.config.ts` (decisione 02:35 punto 7): aggiunge solo ResizeObserver quando assente in jsdom. Nessun'altra asserzione o fixture modificata.

## STD-04 — tranche 16 (CheckBox e Button generici)

| File / test                                                                                                                                     | Prima                                                                                         | Dopo                                                                                                                                                                | Motivo                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task152-dialog-states.test.ts` — template / Go To Special / Page Setup check-box rows carry the trial tabindex 0 wrapper (walk hits them) | Nel template Protect Sheet, selettore `.gc-custom-checkbox` del wrapper, attributo tabindex=0 | Nel medesimo template, checkbox per ruolo e nome "Select locked cells", tabIndex=0 e focus iniziale; click e Enter aggiornano checked e binding, Enter non conferma | B5.2: il Tab stop ora è sull'input nativo anziché sul wrapper. Il comportamento della tastiera resta coperto, con verifica aggiuntiva del binding. |
| `test/task121-keyboard.test.ts` — Space toggles a check box without submitting the dialog                                                       | Selettore `[role=checkbox]` e stato `aria-checked` false → true su Space                      | Checkbox nativo per tipo e nome "X", proprietà checked false → true su Space; stessa asserzione di mancata conferma                                                 | B5.2: Ant Design usa il ruolo e lo stato impliciti dell’input nativo; sequenza e attesi comportamentali invariati.                                 |

Gli altri test restano intatti.

## STD-04 — tranche 17 (Radio generici e GroupBox)

| File / test                                                                                                                                     | Prima                                                                                                     | Dopo                                                                                                                                                                                                                                                                                                                                            | Motivo                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `test/task152-dialog-states.test.ts` — the template Radio GroupBox renders the trial radiogroup div (insertCells/deleteCells)                   | Selettore .gc-shift-cells-group .gc-radio-group, ruolo radiogroup, due input con stesso nome e tabIndex=0 | Test rinominato «the template Radio GroupBox has named radios with shared binding and keyboard selection (insertCells/deleteCells)»: gruppo per ruolo e nome, due radio nativi per nome, stesso name non vuoto, tabIndex=0 per entrambi. Verifiche aggiuntive di checked iniziale, focus, Space, ArrowDown, click, binding e conferma con Enter | B5.2: il gruppo Ant Design non usa la classe precedente; ruolo, mutua esclusione e tastiera conservati. |
| `test/task148-dialog-frame.test.ts` — Create Table and New Name range controls keep accessible names and distinct tab stops; remaining CSS pins | Fra le regole CSS legacy, padding-left 7px dei radio Insert/Delete Cells                                  | Rimosso solo il pin puramente geometrico dei radio ora Ant Design; comportamento e Tab stop verificati nel test task152 sopra. Tutte le altre asserzioni conservate                                                                                                                                                                             | B5.2: l'indentazione in pixel del radio sostituito non è più contratto.                                 |

Le verifiche dei radio specializzati (CustomRadio/CustomRadioGroup) e gli altri test sono invariati.

## STD-04 — tranche 18 (campi valore e checkbox Validazione dati)

File: `packages/spread-sheets-designer/test/task160-dv-source-widget.test.ts`.

| Test                                                                                                | Prima                                                                                                   | Dopo                                                                                                                                                                                                                                                                                    | Motivo                                                                                                      |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| List Source: renders gc-range-select > input.range-input + range-select-button (no gc-dialog-input) | SSR: classi del composito legacy, testo Source:, valore $E$4:$E$5, assenza della classe gc-dialog-input | DOM montato: editor per ruolo implicito/nome Data Validation e pulsante per ruolo/nome, stesso testo e valore iniziale esatto. Verifiche aggiuntive: Tab stop e focus, modifica di source, click del picker senza modifica, checkbox nominati e stati/Tab stop/callback (click e Space) | B5.2: il composito di Input e Button antd non ha il markup precedente, il contratto è valore e interazione. |
| the range input and picker carry the DIALOG TITLE as aria-label (trial probe, not the field label)  | SSR: esattamente 4 occorrenze aria-label="Data Validation"                                              | DOM montato: esattamente 4 elementi con la stessa etichetta, due editor e due pulsanti                                                                                                                                                                                                  | B5.2: il numero e il nome accessibile non cambiano; si verifica il DOM dei controlli nuovi.                 |
| the between pair, the single-value label and Custom Formula all use the widget                      | Per Date, Text length e Custom, SSR con classe gc-range-select, senza gc-dialog-input                   | Stesse tre fixture, coppie di editor/pulsante per ruolo e nome, conteggi 2/1/1 ed etichette Start Date:/End Date:, Minimum:, Formula:; aggiunto Any value (nessun editor/pulsante, Ignore Blank disabilitato e assenza In-cell dropdown)                                                | B5.2: sostituzione della classe con verifica dei controlli effettivi, casi e condizioni preservati.         |

Il file passa a jsdom per verificare i controlli montati; tre test prima e dopo. I test di ordine DOM (task156), operatore (task149) e tastiera esistenti restano intatti.

## STD-04 — tranche 19 (Option e flag Find/Replace)

| Test                                                                                                                           | Prima                                                              | Dopo                                                                                                                                                                                                                                                                     | Motivo                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — the Find Option toggle is named "Option" (trial aria-label); the arrows stay in the text | Selettore `.gc-find-options-button`, nome Option e testo Option >> | Pulsante per nome accessibile Option, stessi attesi; aggiunte apertura/chiusura con callback `optionsOpen` e testo Option <<, presenza delle quattro checkbox per nome solo con opzioni aperte, stato iniziale, Tab stop, focus e callback di ognuno dei quattro binding | B5.2: raggiungere il pulsante senza dipendere dalla classe legacy, dimostrando inoltre l'interazione del gruppo migrato. Nessun atteso precedente rimosso. |

I test delle combo, del layout della finestra, della tastiera e dei risultati Find/Replace restano intatti.

## STD-04 — tranche 20 (tabelle risultati Find/Replace)

| File / test                                                                                                               | Prima                    | Dopo                                                                                                                                                                                                     | Motivo                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `test/find-results-table.test.ts` — shows the count and ordered sheet, cell and value data only while results are visible | Nessun test DOM dedicato | Nuova prova: visibilità, conteggio, nome accessibile Search results, ordine e valori esatti delle tre colonne, duplicati, assenza di controlli interattivi/Tab stop e stato vuoto senza testo aggiuntivo | Copertura aggiuntiva del comportamento del renderer migrato; nessun atteso esistente modificato. |
| `test/find-results-table.test.ts` — preserves the book column for the generic result-list template                        | Nessun test DOM dedicato | Nuova prova: quattro colonne, dati esatti e ordine delle righe comprese quelle duplicate                                                                                                                 | Copertura aggiuntiva della variante generica, senza modificare prove precedenti.                 |

Setup `test/setup-env.ts` (decisione supervisore 02:35 punto 7): aggiunto matchMedia ove assente e il fallback per il pseudo-elemento di getComputedStyle non implementato in jsdom, richiesti da Ant Design Table. Nessuna asserzione preesistente cambiata; i test sulle misure di shell e i comandi Find/Replace restano intatti.

## STD-04 — tranche 21 (editor Sparkline e Cell Type)

| File / test                                                                                                           | Prima                                                     | Dopo                                                                                                                                                          | Motivo                                                                                |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `test/specialized-dialog-inputs.test.ts` — keeps Sparkline argument order, raw formula tokens and range bindings      | Nessuna prova DOM dedicata agli editor di questo template | Nuova prova: ordine/nome degli input, default, Tab stop, callback dei token formula e della location e cattura della selezione workbook per entrambi i picker | Copertura aggiuntiva della migrazione Input; nessuna asserzione esistente modificata. |
| `test/specialized-dialog-inputs.test.ts` — keeps Cell Type text and numeric settings as strings and excludes metadata | Nessuna prova DOM dedicata agli editor di questo template | Nuova prova: esclusione metadata, nomi, valori e callback stringa per proprietà testuali/numeriche, incluso il vuoto                                          | Copertura aggiuntiva dei binding; nessun test preesistente modificato.                |

`task93-sparklines.test.ts` e tutte le altre prove sui comandi, sulle formule e sui tipi cella rimangono intatte. Nessun nuovo setup jsdom.

## STD-04 — tranche 22 (Name e Format/Clear stili tabella/pivot)

| File / test                                                                                                | Prima                                          | Dopo                                                                                                                                                                                                     | Motivo                                                                                            |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `test/style-dialog-controls.test.ts` — preserves name binding and selected element actions for table style | Nessuna prova DOM dedicata a Name/Format/Clear | Nuova prova: label associata, ID, valore iniziale, focus, Tab stop, callback name, selezione elemento e callback Format/Clear per la chiave iniziale e quella successiva, senza chiamare le azioni pivot | Copertura aggiuntiva del comportamento dei controlli migrati; nessun atteso esistente modificato. |
| `test/style-dialog-controls.test.ts` — preserves name binding and selected element actions for pivot style | Nessuna prova DOM dedicata a Name/Format/Clear | Stesse verifiche per la variante pivot, incluse chiavi specifiche e assenza di chiamate delle azioni tabella                                                                                             | Copertura aggiuntiva dei controlli pivot; nessuna modifica ai test esistenti.                     |

`task65-dialogs.test.ts`, `task93-pivot-styles.test.ts` e gli altri test di workbook, comandi e API restano invariati. Nessun nuovo setup jsdom.

## STD-04 — tranche 23 (liste elementi stile tabella/pivot)

| File / test                                                                                              | Prima                                                                          | Dopo                                                                                                                                                                                                                          | Motivo                                                                                    |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `test/style-dialog-controls.test.ts` — keeps all 13 elements selectable in the Table Element: list       | La prova Name/Format/Clear esistente verificava il click sulla seconda opzione | Nuova prova indipendente: ruolo e nome, 13 opzioni ordinate con chiavi ed etichette localizzabili, selezione esclusiva, assenza di Tab stop, evidenza degli elementi formattati, click sull'ultima opzione e binding numerico | Copertura addizionale durante la migrazione a Listy; la prova precedente resta invariata. |
| `test/style-dialog-controls.test.ts` — keeps all 25 elements selectable in the Pivot Table Element: list | Come sopra per la variante pivot                                               | Nuova prova indipendente con 25 opzioni e chiavi pivot, stesse garanzie di interazione, stato ed enfasi                                                                                                                       | Copertura addizionale della variante pivot; nessuna asserzione preesistente modificata.   |

`task65-dialogs.test.ts`, `task93-pivot-styles.test.ts` e tutte le altre prove esistenti restano intatte. Nessun nuovo setup.

## STD-04 — tranche 24 (editor Go To e Series)

| File / test                                                                                                     | Prima                                         | Dopo                                                                                                                                                                                                        | Motivo                                                        |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `test/specialized-dialog-inputs.test.ts` — preserves Go To selection, reference binding and autofocus           | Nessuna prova DOM dedicata al campo Reference | Nuova prova: nome accessibile, valore iniziale, focus, Tab stop, binding di range e vuoto, scelta ordinata di un nome e aggiornamento dell'editor                                                           | Copertura aggiuntiva del comportamento del controllo migrato. |
| `test/specialized-dialog-inputs.test.ts` — preserves Series step and stop order, raw values and Trend disabling | Nessuna prova DOM dedicata ai campi Step/Stop | Nuova prova: ordine e nomi accessibili, valori iniziali, focus e Tab stop, binding di decimali, notazione esponenziale e vuoto come stringhe, callback Trend, disabilitazione e riabilitazione degli editor | Copertura aggiuntiva del comportamento dei controlli migrati. |

`task64-dialogs.test.ts`, `task148-dialog-frame.test.ts` e le altre prove preesistenti restano intatte. Nessun nuovo setup.

## STD-04 — tranche 25 (radio e Trend Series)

| File / test                                                                                                                          | Prima                                                        | Dopo                                                                                                                                                             | Motivo                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `test/specialized-dialog-inputs.test.ts` — preserves Series step and stop order, raw values and Trend disabling                      | Click sullo span con role=checkbox e aria-label=Trend        | Click sull'input nativo type=checkbox con lo stesso aria-label; tutte le asserzioni su callback, stato e valori restano identiche                                | B5.2: il ruolo checkbox ora è implicito nel controllo nativo Ant Design.         |
| `test/series-choice-controls.test.ts` — preserves radio order, selected values, group-local arrow navigation and Date unit disabling | Nessuna prova DOM dedicata ai radio di Series                | Nuova prova su nomi accessibili, ordine, Tab stop, radio selezionati, frecce con wrap locale, Space, Enter non intercettato, click e disabilitazione delle unità | Copertura aggiuntiva dei binding e modello di tastiera preesistente.             |
| `test/series-choice-controls.test.ts` — keeps Trend on a single row Tab stop with Space, Enter and click toggling                    | La prova precedente copriva solo il click Trend e gli editor | Nuova prova per nome accessibile, focus sul wrapper, input a tabindex=-1, Space/Enter e click con callback singola                                               | Copertura aggiuntiva delle interazioni senza cambiare le aspettative precedenti. |

Nessun altro test o setup modificato.

## STD-04 — tranche 26 (checkbox filtro Go To Special)

| File / test                                                                                                                                     | Prima                                                 | Dopo                                                                                                                                                                                                                                   | Motivo                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — the 16x19 check-box box is NOT pointer-cursor and keeps the #242424 foreground colour                     | Pin CSS `.gc-goto-check { cursor: default; }`         | Montaggio del dialogo con Notes, ruolo checkbox nativo, quattro nomi accessibili in ordine e stato disabled; altri pin dei widget legacy invariati                                                                                     | B5.2: il cursore della checkbox migrata segue Ant Design, mentre semantica e disponibilità dei filtri restano verificabili. |
| `test/task148-dialog-frame.test.ts` — Create Table and New Name range controls keep accessible names and distinct tab stops; remaining CSS pins | Pin altezza 20px del controllo `.gc-goto-check`       | Dopo le asserzioni preesistenti, rimontaggio del dialogo con Constants; quattro checkbox per nome, abilitazione, tabIndex=-1 del controllo e wrapper a tabindex=0; tutte le altre asserzioni invariate                                 | B5.2: la misura del widget non è più il contratto, i Tab stop sì.                                                           |
| `test/goto-special-filters.test.ts` — preserves disabled row Tab stops, localized labels, bindings and keyboard/click activation                | Nessuna prova DOM dedicata a tutti e quattro i filtri | Nuova prova di ordine/nome, quattro wrapper focalizzabili anche se disabilitati, nessuna callback da disabled, Space/Enter, click input/label e callback singole, valori booleani conservati passando da Constants a Formulas e Blanks | Copertura aggiuntiva del comportamento preesistente.                                                                        |

Nessun altro test o setup modificato. Prima esecuzione mirata: 62/63, errore del nuovo rimontaggio (due createRoot sullo stesso container); corretto il solo cleanup del nuovo montaggio, retry 63/63. Nessuna asserzione comportamentale indebolita.

## STD-04 — tranche 27 (radio Go To Special)

| File / test                                                                                                                                                            | Prima                                                                                  | Dopo                                                                                                               | Motivo                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — CustomRadio renders a native input.gc-radio-button (trial: 16x14, Tab stop, label sibling)                                       | Pin CSS cursore default inclusivo di .gc-goto-radio                                    | Stesso pin per tutti i widget legacy rimasti, escluso il selettore del radio sostituito; altre asserzioni intatte  | B5.2: il cursore del radio Go To Special segue Ant Design.                   |
| `test/task148-dialog-frame.test.ts` — Go To Special radios delegate to the same native input (trial input:radio keys)                                                  | Markup statico input.gc-radio-button, wrapper gc-goto-radio, assenza di role esplicito | Montaggio DOM, radio nativo con nome Notes, stato e tabIndex=0, click e singola callback senza argomenti           | B5.2: classi interne sostituite, ruolo/nome nativi e interazione preservati. |
| `test/task148-dialog-frame.test.ts` — Go To Special pitches (CSS pin, battery-measured trial y-values): levels rows 18.75/14.85 with margins 4.2/0, filters bottom 3.9 | Pin altezza 18.75px del primo radio subordinato e pin margini                          | DOM del gruppo Direct only / All levels con nomi, ordine, stato, enabled e Tab stop; pin margini invariati         | B5.2: altezza del singolo radio non più contratto.                           |
| `test/goto-special-radios.test.ts` — keeps six distinct named groups, their localized options, selection and native Tab stops                                          | Nessuna prova DOM dedicata ai sei gruppi                                               | Nuova prova di nomi, gruppi nativi, ordine, stato, disabled, frecce locali con wrap, focus, Space/Enter e callback | Copertura aggiuntiva.                                                        |
| `test/goto-special-radios.test.ts` — preserves the subordinate level bindings and availability when changing main choices                                              | Nessuna prova DOM dedicata ai livelli subordinati                                      | Nuova prova di click radio e label, frecce/Space, binding dei livelli, disabilitazione e conservazione dei valori  | Copertura aggiuntiva.                                                        |

Prima esecuzione mirata: 70/71, il nuovo test della callback senza argomenti rilevava l'evento Ant Design. Corretto l'adattatore di produzione (non il test), retry 71/71. Nessun altro test o setup modificato.

## STD-04 — tranche 28 (Select Data Source / Hidden and Empty Cell Settings)

Nessuna modifica o rimozione di test preesistenti, soglie o setup. Nuovo file `test/chart-data-dialog-controls.test.ts`:

- «preserves range editing, picking, ordered actions and series/category lists»: prima nessuna prova DOM dedicata; dopo nomi/ordine/Tab stop dei nove pulsanti, binding e picker del range, nomi e selezione delle serie, frecce/Space/Enter, categorie in sola lettura, spostamento/rimozione, apertura Add/Edit/Category e cambio orientamento.
- «opens the hidden-cell settings and commits chart properties only on confirmation»: prima nessuna prova DOM dedicata; dopo apertura per nome, draft iniziale, Cancel invariato, OK aggiorna le tre proprietà del grafico e invalida una volta.
- «keeps blank-display radio values, native group and checkbox toggles»: prima nessuna prova DOM dedicata; dopo gruppo/nome, Tab stop, selezione numerica, frecce/Space/Enter e binding delle due checkbox.

## STD-04 — tranche 29 (InsertDialogs)

| File / test                                                                                                                                                                    | Prima                                                                                                        | Dopo                                                                                                                                                                     | Motivo                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `test/task146-dialog-structure.test.ts` — First page number is a spinner with Increase/Decrease and the trial aria names                                                       | Cerca i due i[role=button] nel parent immediato dell'input                                                   | Cerca i pulsanti nel gruppo del campo First page number; asserzioni sui nomi, `Auto`, 100, campi Fit vuoti e Paper size invariate                                        | B5.2: Ant Design usa button nativi e Space.Compact.     |
| `test/task152-dialog-states.test.ts` — orientation: role=radiogroup with the 26px icon + 16x14 native input + label items                                                      | Pin CSS delle due icone                                                                                      | Due radio con lo stesso nome, Portrait checked; gruppo, nomi Portrait/Landscape e altre asserzioni mantenuti                                                             | B5.2: rimosse le icone decorative della skin del radio. |
| `test/task152-dialog-states.test.ts` — scaling/paper/quality/first-page use the trial spinner DOM with the trial accessible names                                              | Pin classe spinner-input                                                                                     | Cinque azioni Increase e cinque Decrease per nome; asserzioni sui nomi degli editor e tipo input invariate                                                               | B5.2: classe interna sostituita.                        |
| `test/task152-dialog-states.test.ts` — Margins: six fields Top/Header/Left/Right/Bottom/Footer with 0.25-step spinners; Sheet: range-inputs + 22x22 pickers named by their row | Pin classe range-input                                                                                       | Due controlli per ogni nome del range; tutti i nomi originali dei campi Margins e Sheet invariati; passo 0.25 verificato anche nel nuovo test                            | B5.2: markup Input/Button Ant Design.                   |
| `test/task152-dialog-states.test.ts` — CSS pins the trial geometry: tabs 60px min, panel origin (14,85), the CF/Page-Setup key rows                                            | Pin larghezze/coordinate assolute `.gc-ps-spin-quality .spinner-input` e `.gc-sheet-print-area .range-input` | Solo i due pin geometrici dei controlli sostituiti cadono; pin tab, pannello e lista funzione invariati. Le verifiche funzionali di spinner e picker sono nel nuovo test | B5.2: layout in flusso dei controlli migrati.           |

Nuovo file `test/insert-dialog-controls.test.ts` (5 prove):

- Barcode: editing text/number/color con tipo stringa, opzioni condizionali QR/lineari.
- Move Chart e Slicer: nomi, selezione, gruppo, frecce, focus, availability, aggiornamento campi e singola callback.
- Hyperlink: due liste e selezione click/frecce, quoting del foglio e binding del nome definito.
- Spinner: clamp, step 0.25, disabled/vuoto, Increase/Decrease e Auto.
- Page Setup: orientamento, scaling, stampa, margini, print area, gridlines, ordine, custom header e checkbox. La prima prova nuova attendeva B2:C3 per il range 2×2; il calcolo preesistente di PageSheetTab restituisce B2:C2 (riga finale zero-based). Verificato nel sorgente HEAD e fissato nella sola prova nuova come baseline comportamentale: nessuna correzione del calcolo nell'allineamento.

Probe temporanea Select Ant Design puro (rimossa): ArrowDown su opzione B seguito da Tab con valore iniziale A ha chiamato onChange('B', {label:'B',value:'B'}) una volta anziché zero. La migrazione CustomSelect richiede un adattatore condiviso, non un cambio dei test tavola/tastiera. I CustomSelect del file restano invariati; la probe non è un test preesistente né un gate. Nessuna soglia, setup o asserzione workbook modificata.

### STD-04 — tranche 30 (combo InsertDialogs)

- `test/dialog-combo.test.ts` (nuovo): 3 prove DOM. Prima: non esisteva la prova dell'adattatore antd; dopo: «starts on the selected option, clamps arrows, supports Home/End and commits only on Enter/Space» (ruolo/nome, opzioni ordinate, selected vs active, focus, clamp, Home/End, Enter/Space e no-op del valore corrente), «Tab closes without committing or preventing navigation, Escape does not reach the dialog» (keyCode nativi, propagazione, nessun commit e focus), «caret click, pointer selection, repeated current choice, outside click and disabled» (caret a -1, click, hover, chiusura esterna, disabled). Motivo: regressione del modello tastiera evidenziata nella tranche 29; nessun test sostituito.
- `test/insert-dialog-controls.test.ts`, «keeps all Insert combo option sets and their original value bindings» (nuovo): verifica le opzioni e le callback di ogni campo combo Barcode (QR e lineare), Move Chart (incluso disabled) e Page Setup (paper size e preset di header/footer con token di stampa). Prima: copertura dei campi non combo, cataloghi e altri controlli; dopo: anche la scelta reale DOM delle combo residue. Le 5 prove esistenti sono intatte. B5.1/B5.5, nessun adeguamento di asserzioni preesistenti.

### STD-04 — tranche 31 (Settings)

- `test/settings-dialog-controls.test.ts` (nuovo): 6 prove DOM. Prima: test del modello Settings, nessuna prova DOM diretta della famiglia dopo migrazione; dopo: «keeps typed settings drafts, all tabs, native named radio groups and settings actions» (ordine e Tab stop, effetto sul draft ma non sul workbook, input numerici con min e vuoto, callback combo tipizzata, Manage Icons e gruppo radio); «preserves custom list selection, keyboard navigation, add and protected deletion» (ruolo/selected, frecce/focus, protezione built-in, eliminazione e aggiunta); «maintains named pattern rows and adds, replaces and deletes entries without applying to the workbook» (selezione, editing e CRUD del draft); «resolves workbook theme colors and opens the palette with Enter» (ruoli/nome, apertura tastiera e valore tema), «clears the gridline color with No Color» (click e stringa vuota), «opens the custom color dialog and switches header subtabs» (callback dialogo custom e subtab). Motivo: verifica dei binding e della tastiera conservati dal passaggio ad antd. Primo mirato 13/14: nuova prova No Color interrogava il vecchio nodo popup distrutto alla chiusura; corretto solo il selettore della nuova prova. Suite completa iniziale: 1136/1137, timeout 5000ms sulla nuova prova cumulativa colore; suddivisa in tre prove indipendenti (una apertura popup ciascuna), mantenendo tutte le verifiche e il timeout originale. Nessuna asserzione preesistente o setup alterati.

### STD-04 — tranche 32 (DataDialogs)

- `test/task148-dialog-frame.test.ts`, «CSS: no background/padding of its own, svg margin 5 + caption padding 3, 5px row gap, measured widths»: rimossi soltanto i pin del gap 5px e delle 6 larghezze dei pulsanti Sort/Remove Duplicates sostituiti da Button antd; restano le altre asserzioni CSS condivise non migrate. B5.2.
- Stesso file, «Sort toolbar buttons are div[role=button][tabindex=-1] like the trial (never Tab stops, focus() on open yes)»: prima conteggio >=6 dei div CSS gc-image-button a -1 e due caption; dopo sei Button nel DOM con tutti i nomi accessibili nell'ordine e tutti a -1. «opening the Sort dialog focuses "Add Level" (trial firstActive), not the header check box»: classe gc-image-button → tag Button, testo/focus Add Level invariati; apertura reale ancora testata. B5.1/B5.2.
- Stesso file, «Sort combos: the CustomSelect field stretches to its fixed wrapper (trial 180/210/207px) in the 281/231/231 grid»: pin del grid pixel → tabella con tre combobox nominate in ordine; la regola CSS condivisa CustomSelect resta verificata. B5.2.
- Stesso file, «Remove Duplicates rows: the trial role=checkbox boxes with the column names as aria-labels»: prima markup statico role=checkbox, aria-label ColumnA e My data has headers, -1 sul box, assenza input nativo; dopo DOM nativo Checkbox, quattro nomi accessibili in ordine, tab stop effettivo 0 (prima sul wrapper), stato false/true/true/true. B5.2; test aggiuntivo verifica Enter sul controllo e binding.
- `test/data-dialog-controls.test.ts` (nuovo): 8 prove DOM: «keeps sort level edits, copy, order, deletion and header binding»; «keeps color ordering and the secondary orientation dialog bindings»; «keeps the Remove Duplicates checkboxes and select/unselect all actions»; «preserves Text to Columns mode and delimiter bindings with the original Tab stops»; «keeps the last wizard step formats and date type»; «keeps the last wizard step separators and destination editing»; «keeps Subtotal typed function and group bindings and native checkboxes»; «opens the Validation Highlight icon modal with only the icon choices and close action». Prima mancava la copertura diretta dei nuovi controlli; dopo sono verificati azioni/binding/stati, ordine, Tab stop, frecce, input e popup, immutabilità del workbook prima della conferma. L'ultima prova verifica realmente il contenuto della Modal Select Icon dopo il montaggio (il precedente SSR in task149-round4 rimane intatto, e non materializza necessariamente i popup antd). Prima suite completa: timeout 5000ms sulla nuova prova cumulativa del terzo step (5071ms); suddivisa in due prove indipendenti conservando tutte le asserzioni e il timeout predefinito. Nessuna asserzione dei comandi, del workbook o dei canvas modificata, nessuna soglia o setup cambiati.

### STD-04 — tranche 33 (Conditional Formatting)

| File e test                                                                                                                                                             | Prima                                                       | Dopo                                                                                                          | Motivo                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `test/task152-dialog-states.test.ts` — toolbar buttons carry data-cf-act (the trial-width override hook) and press to the dialog surface (#ffffff light / #292929 dark) | Conteggio di 5 data-cf-act e pin sui due colori CSS :active | Stesso conteggio e presenza dei nomi delle cinque azioni New Rule, Edit Rule, Delete Rule, Move Up, Move Down | B5.2: Ant Design gestisce l'aspetto del Button; solo i due pin cromatici sono sostituiti. Le prove di callback, disponibilità, selezione e tastiera restano. |

Nuovo file `test/conditional-dialog-controls.test.ts` (6 prove DOM):

- Scelta tipo con frecce, focus/blur, rank, Increase e percentuale non tabbabile con Space.
- Quick Rule Between: coppia input, valori stringa, apertura Custom Format tramite combo e assenza di modifica del preset.
- Operatore numerico, formula stringa e apertura Format Cells.
- Scala colori: cambio tipo numerico, valore e colore della palette finita.
- Data Bar: apertura del ColorPicker ed Escape confinato al popup.
- Manager: nome della tabella, ordine di priorità inverso, Tab stop, Edit in assenza di selezione no-op, selezione riga, toggle Stop If True senza variazione della selezione, Move Up e Delete sull'indice originario.

Nessuna modifica alle asserzioni sui comandi, al workbook o ai gate; il setup non cambia.

- `test/task146-dialog-structure.test.ts`, «Move Up/Move Down carry no disabled/aria-disabled state»: prima cercava esclusivamente elementi con attributo esplicito `[role=button]`; dopo trova anche il ruolo implicito del tag `button`, sempre per nome. Attese `disabled` assente e `aria-disabled` null intatte. B5.2: il primo gate completo ha ottenuto undefined dal selettore legacy, non un diverso stato del controllo.

### STD-04 — tranche 34 (dialoghi specializzati con tabelle)

Nuovo file `test/specialized-dialog-tables.test.ts`: prima mancavano prove DOM dirette dei controlli migrati; dopo:

- «selects Cell States rows and preserves the manager actions»: nome tabella, range, Tab stop, selezione, callback Add/Remove.
- «retains the numeric cell-state type, range binding and picker/format callbacks»: combo e binding numerico, modifica range e callback.
- «preserves chart category Tab stops and arrow selection»: 13 opzioni, stato selezionato, Tab stop, cambio categoria e focus con ArrowDown.
- «keeps the Custom Combination series index, type name and numeric axis binding»: nome tabella, due serie, callback con indice e tipo, toggle asse numerico.
- «keeps the icon option map and removes only the selected row»: modifica URL e rimozione dalla mappa.
- «preserves other style properties when editing the tab state map»: tre stati, modifica colore, preservazione degli altri attributi.
  Motivo: verifica aggiuntiva B5.1/B5.5 dopo migrazione dei controlli. Nessuna asserzione preesistente modificata, nessuna modifica a soglie, setup o gate.

### STD-04 — tranche 35 (Format Cells)

| File e test                                                                                                       | Prima                                                                                        | Dopo                                                                                                                                  | Motivo                                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `test/task146-dialog-structure.test.ts` — Font Family is an editable combo: combobox + named input + caret button | Il caret era cercato per role=button esplicito e classe gc-custom-select-arrow               | Cercato per ruolo implicito button, nome Font Family ed esclusione del combobox; le altre asserzioni sul campo e sul combobox restano | B5.2: sostituzione CustomSelect con DialogCombo. Il primo mirato otteneva undefined dal selettore legacy.                              |
| `test/task146-dialog-structure.test.ts` — Bold/Italic/Font Color are icon buttons with no DOM letters             | Bold/Italic con textContent vuoto (glifi CSS); Color tag BUTTON, aria-label, nessun combobox | Bold/Italic button nominati con aria-pressed=false; le tre asserzioni sul Color rimangono identiche                                   | B5.2: i glifi non sono più pseudo-elementi CSS, i nuovi pulsanti hanno nome e stato. Il primo mirato otteneva B anziché stringa vuota. |

Nuovo file `test/format-dialog-controls.test.ts`:

- Input dei decimali, clamp a 30, Decrease, checkbox separatore e callback/stato.
- Spinner con valore iniziale NaN: draft stabile e modifica valida, senza ciclo di render (Object.is mantiene la semantica precedente del dependency array).
- Combo Horizontal: Tab senza commit, scelta Center con binding numerico. Prima prova nuova fallita perché la fixture non caricava le risorse inglesi (opzione Center assente); fixture corretta con englishResources, nessuna asserzione preesistente cambiata.
- Table Decoration: editing dimensione numerica della riga e azioni Add/Delete con binding dell'array.
- Picker Font: scelta del token Accent 1 (non conversione in esadecimale) e tracciamento del campo touched.
- Fill Effect: cambiamento shading confinato alla Modal, Cancel senza callback, riapertura con draft originale, conferma gradiente verticale.
  Il modello di tastiera del tab principale, frecce e blur della categoria, campioni dei numeri, stati disabilitati e hidden editors restano coperti dai test esistenti invariati, inclusi task121, task148, task156 e task146. Nessuna modifica ad asserzioni workbook, API, gate, soglie o setup.

### STD-04 — tranche 36 (combo residue dei template e dialoghi)

- `test/task146-dialog-structure.test.ts`, «Look in lists the trial targets: Values, Formulas, Cell Tags, Comments, Threaded Comments»: prima ricerca delle option dentro host del dialogo, dopo ricerca dentro il listbox indicato da aria-controls del combobox (popup portale Ant Design). L'apertura con click e la lista esatta di cinque valori rimangono intatte. B5.2, solo cambio di percorso DOM.
- `test/remaining-dialog-combos.test.ts` (nuovo): otto prove DOM per tipi/opzioni ComboBox, LineStylePicker, focus e mancata conferma del dialogo; sette opzioni Allow, Data disabilitato e operatore numerico; tre combo Find; checkbox Cell Type con tabIndex=-1, Space e click e le due opzioni stringa; token stringa Sparkline; Stripe Size Table/Pivot da 1 a 7 e binding numerico; format code stringa e decimali numerici; radio Zoom, frecce con wrap, focus e campo Custom numerico. Prima mancava la copertura DOM diretta dei binding migrati; dopo vengono esercitati i controlli reali. Le prove dirette dei widget legacy restano intatte. Nessuna modifica a gate, soglie, setup, test workbook o asserzioni di comportamento.

### STD-04 — tranche 37 (FunctionDialogs)

| File e test                                                                                                                                     | Prima                                                                      | Dopo                                                                                                                                                                              | Motivo                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — Create Table and New Name range controls keep accessible names and distinct tab stops; remaining CSS pins | Assert CSS `.gc-function-search` con width 510px / height 30px             | Rimossa la sola asserzione geometrica del search migrato; nome, valori e focus degli altri campi, outline e freccia filtro invariati. La ricerca è coperta dalla nuova prova DOM. | B5.2: Input/Button Ant Design non dipendono più dal contenitore custom. |
| `test/task152-dialog-states.test.ts` — CSS pins remaining tab/panel and function-list geometry                                                  | Assert CSS `.gc-function-category-list` con height 312px / overflow hidden | Resta la verifica dei tab/panel Page Setup; nuova prova DOM sulle categorie e lista virtualizzata.                                                                                | B5.2: Listy usa altezza derivata dai token, non il CSS precedente.      |

Nuovo `test/function-dialog-controls.test.ts`: due prove DOM sul vero DialogHost.

- Ricerca XLOOKUP, categorie accessibili e localizzate, lista virtualizzata, doppio click per aprire gli argomenti, Clear, frecce su categorie e funzioni, focus e mancato submit.
- Valori dei campi argomento, attivazione del picker con Space, callback intervallo, anteprima formula, disarmo con Enter senza conferma del dialogo e cleanup allo smontaggio.
  Primo mirato 95/96: la nuova fixture creata senza costruttore non aveva l'arrow field `functionArgumentPicker`; inizializzato il campo nella sola fixture nuova come delegato della selezione. Retry delle nuove prove 2/2. Nessuna asserzione preesistente di comportamento modificata, nessuna modifica a gate/soglie/setup.

### STD-04 — tranche 38 (liste e tab dei template)

| Test                                                                         | Prima                                                                                   | Dopo                                                                                                          | Motivo                                                                                                                            |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `test/task152-dialog-states.test.ts` — CSS pins remaining tab/panel geometry | Assert CSS `.gc-page-setup-tabs .gc-dialog-tab` min-width 60px e geometria del pannello | Rimossa soltanto l'asserzione della larghezza minima del controllo tab; resta il pin geometrico del pannello. | B5.2: i tab Button Ant Design non usano più la larghezza fissa precedente; la navigazione resta coperta integralmente da task121. |

Nuovo `test/template-list-controls.test.ts`: quattro prove DOM su List tipizzato
(focus, frecce, Space, Invio e valore), Move/Copy (ordine, scelta finale, binding),
Go To (nomi, freccia, focus, riferimento e nessun submit) e Unhide (Shift/Ctrl,
Home/End, cursore, Space e multi-selezione). Nessuna modifica a test di
comportamento preesistenti, soglie, setup o gate.

### STD-04 — tranche 39 (famiglia Name Manager)

| Test                                                                                                                                            | Prima                                                                                      | Dopo                                                                                                                                                     | Motivo                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `test/task148-dialog-frame.test.ts` — CSS: no background/padding of its own, svg margin 5 + caption padding 3, 5px row gap, measured widths     | Pin CSS del background trasparente della toolbar Name Manager                              | Rimossa solo quella asserzione; tutte le altre regole verificate intatte.                                                                                | B5.2: il background dei Button deriva da Ant Design.            |
| `test/task148-dialog-frame.test.ts` — Name Manager toolbar buttons are div[role=button] with the caption as aria-label (trial firstActive)      | Tag DIV con role=button, aria-label New..., tabIndex 0, Edit aria-disabled, focus iniziale | Button nativo individuato per nome accessibile, stesse asserzioni su aria-label, tabIndex, aria-disabled e focus; aggiunto disabled effettivo di Edit.   | B5.2: cambio del tag e del percorso DOM, comportamento intatto. |
| `test/task148-dialog-frame.test.ts` — Create Table and New Name range controls keep accessible names and distinct tab stops; remaining CSS pins | Pin CSS cursor:pointer della freccia del filtro                                            | Rimossa la sola asserzione CSS del controllo migrato, tutte le altre asserzioni invariate.                                                               | B5.2: il filtro usa Button della combo Ant Design.              |
| `test/task148-dialog-frame.test.ts` — the Name Manager filter keeps the trial 166x36 hidden editor at the VIEWPORT origin (both themes)         | Posizione, dimensione e colore CSS del textarea nascosto                                   | Combo non-editabile con nome accessibile Filter with:, placeholder Filter, popup listbox con stesso nome e tutte le sette opzioni nell'ordine originale. | B5.2: il nuovo filtro non ha bisogno dell'editor invisibile.    |

Nuovo `test/name-manager-controls.test.ts`: due prove DOM sul DialogHost con workbook reale.

- Colonne Value, ordinamento crescente/decrescente e binding sort, frecce e selezione, focus iniziale, Enter per New/Edit, click Edit/Delete e mancata chiusura del dialogo.
- Filtro con placeholder, Escape senza commit, scelta tastiera Workbook/Clear, aggiornamento delle righe dopo modifica dei nomi live.
  Il primo mirato ha evidenziato che il sorter integrato di Table imposta aria-label=Name (invece di Name sort) e tabindex=0; sostituito con l'hook pubblico onHeaderCell e controlli Ant Design per mantenere l'ordine di Tab e il nome accessibile, non adattata l'asserzione. Retry nuovo file 2/2. Nessun cambio di test workbook, API, gate, soglie o setup.

### STD-04 — tranche 40 (famiglia More Colors)

| Test                                                                                                          | Prima                                                                                                  | Dopo                                                                                                                                                                                                                                                                                              | Motivo                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `test/tab-color-editor.test.ts` — starts with empty channels and selects a color using lightness and spectrum | Slider individuato per classe CSS e click/pointermove sulla superficie; spettro individuato per classe | Slider individuato dal ruolo e nome Lightness (root per la geometria jsdom); spettro dal nome Color spectrum; mousedown/mouseup e drag effettivo sul handle con mousemove di documento. Le asserzioni su campi vuoti, rosso, ciano e nero restano identiche e quella sul nero precede il mouseup. | B5.2: diversa struttura e interazione DOM del controllo Ant Design, stessa verifica del comportamento anche durante il drag. |

Due nuove prove nello stesso file: conversione HSL in RGB (sei settori, wrap,
arrotondamento, bianco/nero/grigio) e digitazione dei tre canali con valori
stringa, pickerSelected=false, limiti e cancellazione del campo. Mirato
con `settings-dialog-controls.test.ts`: 2 file, 9 test, exit 0. Nessun altro
test, setup, scenario, soglia o gate modificato.

### STD-04 — tranche 41 (widget legacy dei dialoghi)

| Test                                                                                                                                                                       | Prima                                                                                  | Dopo                                                                                                                                                 | Motivo                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `test/task121-keyboard.test.ts` — opens on ArrowDown, moves the highlight, selects on Enter                                                                                | Listbox dentro host, singola classe active e indice 1/2; listbox assente alla chiusura | Listbox collegato via aria-controls, option attiva via aria-activedescendant con testo B/C; alla chiusura aria-expanded=false e nessun aria-controls | B5.2: popup Ant Design in portale e highlight via nome/ruolo. Stessi eventi, valore finale e chiusura.           |
| `test/task121-keyboard.test.ts` — Escape closes only the popup and is never seen by the dialog handler                                                                     | Listbox dentro host/null                                                               | Listbox collegato via aria-controls; aria-expanded=false e nessun aria-controls alla chiusura                                                        | B5.2: portale, stessa verifica che Escape non raggiunge il dialogo.                                              |
| `test/task121-keyboard.test.ts` — every radio is a Tab stop and the arrow keys move the selection                                                                          | input.gc-radio-button                                                                  | input[type=radio]                                                                                                                                    | B5.2: classe Ant Design, invariati Tab stop, selezioni, focus, frecce e Space.                                   |
| `test/task121-keyboard.test.ts` — Space toggles and the keystroke does not submit the dialog                                                                               | span[role=checkbox], aria-checked=true                                                 | input[type=checkbox] con nome Wrap, checked=true                                                                                                     | B5.2: ruolo implicito del controllo nativo; Tab stop -1 e callback invariati.                                    |
| `test/task68-widgets.test.ts` — opens on click, marks the current option selected, and commits the picked value                                                            | option dentro host e assenza al termine                                                | option nel listbox collegato via aria-controls, aria-expanded=false al termine                                                                       | B5.2: portale; ordine esatto, selezione e valore 4 invariati.                                                    |
| `test/task68-widgets.test.ts` — keeps a disabled combo inert                                                                                                               | Assenza option dentro host                                                             | Assenza option nell'intero documento                                                                                                                 | B5.2: portale; disabled, aria-expanded=false e nessun callback invariati.                                        |
| `test/task68-widgets.test.ts` — renders no native checkbox, is controlled, and reports toggles through onChange                                                            | nessun input, span con aria-checked false/true                                         | checkbox nativa con nome Wrap text, checked false/true                                                                                               | B5.2: cambia tag, non stato controllato o callback.                                                              |
| `test/task68-widgets.test.ts` — renders the trial's native input.gc-radio-button and fires onChange from input or label                                                    | classe gc-radio-button, click sul wrapper del caption                                  | radio nativa, click sul label associato                                                                                                              | B5.2: cambia classe/markup, nome, stato iniziale e i due callback invariati.                                     |
| `test/task148-dialog-frame.test.ts` — CustomRadio renders a native input.gc-radio-button (trial: 16x14, Tab stop, label sibling)                                           | regex markup, classe e pin CSS misura/sfondo/cursore                                   | input radio con nome Entire row, tabIndex=0 e label associato                                                                                        | B5.2: skin e struttura sostituite da Radio Ant Design.                                                           |
| `test/task149-alignment-commits.test.ts` — picking the already-selected option fires no change event                                                                       | helper pickOption cerca le option dentro host                                          | helper cerca nel documento (portale)                                                                                                                 | B5.2: stessa scelta con click e callback [] / [1].                                                               |
| `test/task152-dialog-states.test.ts` — DOM: span.gc-spinner > input.spinner-input + span.gc-designer-input-group-addon > i[role=button] Increase/Decrease (domp pageSetup) | classi span/input e i con role=button, nomi Increase/Decrease e type=text              | editor nativo type=text con nome % normal size e due button con gli stessi nomi                                                                      | B5.2: PageSetupSpinner usa Input/Button; i test decimali, Auto, incremento, gruppi radio e nomi restano intatti. |

Nessuna asserzione sul workbook, gate, soglia o setup modificata. I pin
CSS residui non dipendenti dal markup migrato restano per STD-05.

## STD-05 — tranche 1

- Nuovo `test/dialog-theme.test.ts`, tre prove DOM parametrizzate sulle shell
  standard, modeless, sheet: verifica token colore/superficie/font del
  ConfigProvider, margine responsive, aggiornamento con darkAlgorithm senza
  sostituzione del contenuto, isolamento dai token/attributo tema dell'host
  e callback di chiusura. Nessuna prova preesistente modificata.
- `task148-dialog-frame.test.ts`, «pointerdown+move on the header switches the
  dialog to explicit left/top and follows 1:1»: nel mirato iniziale passavano
  gli assert di drag (coordinate), non il pin CSS esatto
  `.gc-dialog-drag-handle { cursor: move; user-select: none; touch-action: none; }`
  (era stato aggiunto min-width nella stessa regola); conservata la regola
  e applicata separatamente la misura al Flex, senza cambiare l'asserzione.

## STD-05 — tranche 2

- Nuovo `test/template-layout-theme.test.ts`: due prove DOM per i cambi di
  token del GroupBox (bordo, raggio, padding, font, aggiornamento dark senza
  rimontaggio o perdita del binding radio) e per le primitive generiche
  (spaziature token, larghezza dichiarata limitata dal contenitore,
  tipografia e separatore). Nessun test preesistente modificato.

## STD-05 — tranche 3

- `test/task111-find-replace-size.test.ts`, «grows the dialog on the Replace
  tab in the stylesheet»: prima tre regex sulle dimensioni del vecchio
  frame (527×241/301/517 px); dopo «expands on Replace to include the second
  editor, options and results», con DOM del template reale: clic sulla
  scheda Replace, data-active-tab, editor Replace with, apertura Option,
  3 combo/4 checkbox, Find All su workbook e valore North nella tabella,
  dimensioni dei controlli da token e risultati scrollabili. B5.2: Card antd
  ha sostituito il frame legacy, l'altezza è a flusso.
- Stesso file, «keeps the Find tab sizes from TASK 68»: prima tre regex
  su 508×205/265/481 px; dopo «expands on Find to reveal options and results
  while keeping one editor», con stesso flusso sulla scheda Find, assenza
  del secondo editor e aggiornamento delle dimensioni dei controlli al
  cambio token senza perdita della ricerca. B5.2, solo pin geometrici
  sostituiti; il pin sorgente data-active-tab resta identico. Il percorso
  di lettura di quest'ultimo usa resolve/cwd perché l'ambiente jsdom
  necessario ai due test DOM non fornisce un URL file Node.
- Nuovo `test/hyperlink-layout-theme.test.ts`: verifica dimensioni colore
  e token aggiornati, identità del campo testo, passaggio a This Document,
  selezione del foglio con nome quotato e conservazione del binding.
  Nessun altro test preesistente modificato. Le verifiche jsdom coprono
  contenuto e token, non misure effettive di layout browser.

### STD-05 — tranche 4 (Format Cells: Number, Alignment, Font, Protection)

- Nuovo `test/format-layout-theme.test.ts`: quattro casi parametrizzati
  montano le schede con ConfigProvider, verificano i token del corpo e il
  loro aggiornamento senza rimontare gli editor o modificare valori e binding;
  confermano anche l'anteprima numerica e l'azione Locked. Nessun test
  preesistente modificato. La verifica jsdom non misura geometrie browser.

### STD-05 — tranche 5 (Format Cells: Border, Fill, popup colore/gradiente)

- `test/format-layout-theme.test.ts`: aggiunte tre prove DOM. Border verifica
  token, colore del glifo Outline, identità e valore dell'editor raggio dopo
  cambio tema e payload del preset; Fill verifica i token nel popup portaled
  e il valore applicativo Accent 1; Fill Effect verifica il cambio tema con
  scelta Vertical in corso, senza commit fino a OK. Esteso l'helper di render
  con un token opzionale colorPrimary usato solo dalla nuova prova Border.
  Nessuna asserzione, soglia, interazione o fixture di comportamento già
  esistente modificata. Le verifiche jsdom non misurano la geometria browser.

### STD-05 — tranche 6 (Format Cells: Cell Button, Padding, Decoration, Mask)

- `test/format-layout-theme.test.ts`: aggiunto gruppo parametrizzato con
  quattro test, unicamente nuove asserzioni. Verifica token consumer
  (controlHeight, padding, foreground), identità e valore degli editor
  dopo cambio tema e assenza di aggiornamenti spuri. Azioni verificate:
  Delete di Cell Button, Bold di Padding, Add icona di Decoration
  ed Exclude Literal di Mask, con payload applicativi invariati.
  Nessuna fixture, asserzione o soglia preesistente cambiata. Nessuna
  verifica della geometria browser in jsdom.

### STD-05 — tranche 7 (Spread/Sheet Settings)

- Nuovo `test/settings-layout-theme.test.ts`: quattro test, sui gruppi
  condivisi e sul fieldset Selection Policy, e due casi parametrizzati sugli
  editor Custom Lists e Named Patterns. Verificano wrap, semantica dei gruppi,
  bordi e spaziature dai token, identità e valori degli editor al cambio di
  tema, binding del draft e assenza di scrittura sul workbook. Nessuna
  asserzione preesistente modificata, inclusi i pin del modello e delle
  classi wide-group. Geometria effettiva in browser non misurata in jsdom.

### STD-05 — tranche 8 (Data dialogs)

- Nuovo `test/data-layout-theme.test.ts`: cinque prove sui token dei
  contenitori Sort, Remove Duplicates e Subtotal, sui bordi/altezza della
  preview Text to Columns, sull'identità degli editor e dei draft durante
  il cambio di tema e sull'inserimento di una separazione tramite il
  righello dopo scroll orizzontale. Nessuna asserzione o fixture
  preesistente modificata; la geometria effettiva in browser non è
  misurata in jsdom.

### STD-05 — tranche 9 (Select Data Source)

- Nuovo `test/chart-data-layout-theme.test.ts`: due prove DOM del cambio
  tema su Select Data Source e Hidden and Empty Cell Settings. Verificano
  dimensione base dei pannelli, colore del bordo/indicatore SVG derivati
  dal tema, identità di editor e liste, selezione, focus e valori delle
  opzioni radio/checkbox. Nessuna asserzione o fixture preesistente
  modificata; geometria effettiva browser non misurata in jsdom.

### STD-05 — tranche 10 (Chart Type / Cell States)

- Nuovo `test/chart-type-cell-state-theme.test.ts`: tre prove DOM del cambio
  tema in Insert Chart, Change Chart Type/Combo e Manage/Create Cell States.
  Controllano token di dimensione/layout, tinta dei glifi, altezza delle
  liste, bordo dei gruppi, identità e focus degli editor, mantenimento di
  selezione/binding e dei colori del workbook. Nessuna fixture o asserzione
  preesistente modificata; geometria effettiva browser non misurata in jsdom.

### STD-05 — tranche 11 (Conditional Formatting)

- `test/task152-dialog-states.test.ts`, «the dialog keeps its top-left
  corner while resizing per rule type (trial x=468 for every width)»:
  prima regex su left/top fissi (232/288px) della shell legacy.
  Dopo «the rule dialog has a consistent token-based width across rule
  types and an accessible title»: un'unica larghezza da controlHeight,
  altezza a contenuto, verifica DOM del ruolo dialog e nome accessibile
  «New Formatting Rule», e listbox «Select a Rule Type:». B5.2:
  sostituzione del pin puramente geometrico della shell già migrata ad
  Ant Design Modal; nessuna asserzione di tastiera, selezione, binding
  o azione viene modificata.
- Nuovo `test/conditional-layout-theme.test.ts`: tre prove DOM verificano
  cambio tema, token di dimensione, viewport del manager, identità e
  focus dei campi, selezione, valori, gradiente e preset senza riscrivere
  i dati del workbook. Geometria effettiva browser non misurata.

### STD-05 — tranche 12 (Insert e Page Setup)

- `test/task152-dialog-states.test.ts`, «CSS pins remaining tab/panel geometry»:
  prima un'unica asserzione sulla regola CSS di posizionamento assoluto
  (left 14px, top 85px, width 536px, height 415px).
  Dopo «Page Setup tabs size to content and expose the named tabs and active panel»:
  verifica altezza a contenuto, assenza del posizionamento assoluto del contenitore,
  ruoli tablist/tab/tabpanel, nomi Page e Margins e presenza dei rispettivi campi
  Portrait e Top: dopo il cambio scheda. B5.2: il test precedente misurava
  esclusivamente geometria legacy del controllo schede già migrato ad antd;
  tutte le asserzioni comportamentali preesistenti rimangono intatte.
- Nuovo `test/insert-layout-theme.test.ts`: tre prove DOM verificano la variazione
  dei token di bordo e dimensione in Barcode, Move Chart, Slicer e Page Margins,
  preservando valori, focus, identità dei campi e assenza di aggiornamenti del draft.
  Geometria effettiva browser non misurata.

### STD-05 — tranche 13 (Go To, Go To Special e Series)

- `test/task148-dialog-frame.test.ts`, «Go To Special level groups keep their named choices and existing layout margins»:
  prima asseriva esclusivamente per la geometria i margini CSS 4.2px/0
  dei livelli e 6px/3.9px dei filtri. Dopo «Go To Special level groups
  keep their named choices in a wrapping named group»: verifica il gruppo
  Select con legend e la presenza dei sei radiogroup. Restano intatte
  tutte le asserzioni su Direct only / All levels, valori checked, disabled
  e Tab stop; B5.2 per i margini legacy dei controlli già migrati.
- Nuovo `test/goto-series-layout-theme.test.ts`: tre prove di cambio
  ConfigProvider verificano altezza delle opzioni, bordo e rientri dei
  gruppi, larghezza flessibile degli editor, selezioni e stati disabled,
  identità, focus e valori dei campi, assenza di modifiche del draft.
  Geometria effettiva browser non misurata.

- STD-05, tranche 14 — nuovo `test/style-name-function-layout-theme.test.ts`:
  quattro prove DOM del cambio ConfigProvider (Table Style, Pivot Style,
  Name Manager, ricerca e argomenti delle funzioni). Verificano che dimensioni
  dei gruppi, lista, canvas e editor seguano i token, senza perdere identità,
  focus, selezione, valori del draft e dati live del workbook; nessun
  aggiornamento del draft causato dal tema. Nessun test preesistente cambiato.
  Geometria effettiva browser non misurata.

- STD-05, tranche 15 — `test/task148-dialog-frame.test.ts`,
  «New Name: 72px label column, bound Refer-to and multiline Comment
  editors»: prima presenza CSS della colonna fissa 72px; dopo presenza
  CSS della colonna flessibile con flex-basis pari a tre controlHeight
  del provider. Nome del test aggiornato per la sola geometria.
  In «Create Table and New Name range controls keep accessible names and
  distinct tab stops; remaining CSS pins»: prima padding-top fisso 10px,
  dopo padding dai token nella superficie condivisa delle famiglie.
  Motivo B5.2: layout degli editor Ant Design, non contratto geometrico
  legacy. Tutte le asserzioni su ruoli, focus, tab stop, accessibilità,
  valori, binding e interazioni restano intatte.
- STD-05, tranche 15 — nuovo `test/name-validation-specialized-theme.test.ts`:
  quattro prove DOM di cambio ConfigProvider, per Edit Name, Data
  Validation, Formula Sparkline e Cell Type Settings: token della
  superficie, bordo e padding del gruppo, flex-basis dei campi,
  preservazione dei valori del draft, focus, nome accessibile e stati
  checkbox. La superficie sparkline non riceve più una width inline
  misurata per tipo. Geometria effettiva browser non misurata.

- STD-05, tranche 16 — nuovo `test/compact-dialog-layout-theme.test.ts`:
  tredici prove DOM: crescita della superficie al variare di controlHeight e
  del gap del provider, altezza a contenuto con limite viewport, identità,
  focus e valori degli editor di dimensioni, Create Table, Goal Seek,
  protezione e commenti; preservati i 18 permessi e il relativo binding,
  i campi password mascherati, i valori Goal Seek Status e gli stati disabled
  di Step/Pause nel footer. Nessun test preesistente modificato.
  Geometria effettiva browser non misurata.

- STD-05, tranche 17 — nuovo `test/contextual-dialog-layout-theme.test.ts`:
  quindici prove DOM sul cambio ConfigProvider, dimensionamento a
  controlHeight, corpo scrollabile a contenuto, persistenza di identità,
  focus e draft degli editor; binding dei radio Group/Ungroup, selezione
  e focus delle liste Move/Copy e Unhide. Nessuna asserzione o fixture
  preesistente modificata. Geometria effettiva browser non misurata.

- STD-05, tranche 18 — nuovo `test/residual-dialog-layout-theme.test.ts`:
  sette prove DOM sul dimensionamento a controlHeight, cambio del
  ConfigProvider, persistenza di identità, focus e draft degli editor
  di forma, camera, resize, sparkline e alt text, persistenza dei valori
  RGB e dello slider del selettore colore e dei colori del grafico.
  Nessuna asserzione o fixture preesistente modificata. Geometria
  effettiva browser non misurata.

- STD-05, tranche 19 — nuovo `test/designer-shell-theme.test.ts`:
  «updates typography and both surfaces without recreating the workbook
  host or stealing focus» verifica i token fontFamily/fontSize, colore
  testo e fondi al cambio ConfigProvider chiaro/scuro; identità della
  shell, del contenitore e dell'host del foglio, valore e focus
  dell'editor, tema imperativo esterno invariati. Nessuna asserzione
  o fixture preesistente modificata; geometria browser non misurata.

### STD-05, tranche 20 — pittogrammi UI (risposta 13b / B5.2)

Sostituzione dei soli pin cromatici della UI con riferimenti al ruolo
tematico corrispondente (di seguito `text`, `primary`, ecc. indicano
`var(--designer-icon-<ruolo>)` sull'attributo SVG). Il numero e la
struttura degli elementi, i path, le misure, le soglie, i mapping dei
comandi e le asserzioni sui campioni di dati restano invariati.

| File                          | Nome del test                                                                                           | Prima → dopo (solo colore)                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| icons.test.ts                 | draws open action marks with strokes, so checks, links and plus signs remain visible                    | stroke hex → stroke con variabile di tema (path, fill none e stroke-width invariati); caret fill #666666 → text (path invariato) |
| home-icons-supervisor.test.ts | double underline draws two bars and orientation keeps its orange arrow                                  | #fa7541 → fill warning; due barre invariate                                                                                      |
| home-icons-supervisor.test.ts | draws fx, Sigma and the Themes Aa as filled serif outlines, with the font licence recorded              | fill #367fc9 → primary per fx/Sigma; Themes #44546a e serie colori invariati; outline e licenza intatti                          |
| icons151.test.ts              | redrawn resizeTable fills the 16px box like the reference (16x14 ink) and keeps the corner-handle motif | #ee8815 → warning; span invariato                                                                                                |
| icons151.test.ts              | convertToRange keeps the official 14x12 motif (framed table + orange arrow)                             | #ee8815 → warning; span invariato                                                                                                |
| icons151.test.ts              | group/un-group redrawn to the reference motif fills the 16px box                                        | fill #367fc9 → primary, stroke #666666 → text, #d9534a → error; span invariato                                                   |
| icons151.test.ts              | clearSparkline has its own eraser glyph (no longer the Home Clear reuse)                                | fill #e0704a → warning; mapping e span invariati                                                                                 |
| icons151.test.ts              | line/column/win-loss type glyphs carry the axis pair and the enlarged motif                             | stroke #7f7f7f → secondary; span invariato                                                                                       |
| task153-menu-icons.test.ts    | all seven menu tiles exist and paint the yellow board and the grey clip                                 | fill #ffca00 → warning (stesso conteggio minimo); fill #595959 → text                                                            |
| task153-menu-icons.test.ts    | letter/digit badges are font outlines (Carlito / Liberation Serif), never hand strokes                  | stroke #666666 → text; font outline invariato                                                                                    |
| task153-menu-icons.test.ts    | New Threaded Comment and Insert Comment are outline glyphs with a small coloured plus                   | stroke #666666 → text, #3fa65f → success, #367fc9 → primary                                                                      |
| task153-menu-icons.test.ts    | Format Cells menu row paints the bordered square with four blue marks                                   | stroke #595959 → text, fill #367fc9 → primary (esattamente quattro come prima)                                                   |
| task153-menu-icons.test.ts    | Link menu row uses the grey interlocking-link variant                                                   | stroke #595959 → text                                                                                                            |
| task153-menu-icons.test.ts    | Rich text row gained an icon where the trial has one (outline box + Carlito A)                          | stroke #595959 → text; font outline invariato                                                                                    |
| task153-menu-icons.test.ts    | General / Currency / Accounting render their measured motifs                                            | #367fc9 → primary, #595959 → text, #ef9c12 → warning; font outline invariato                                                     |
| task153-menu-icons.test.ts    | Column Width row mirrors Row Height (orange horizontal double arrow)                                    | #fa7541 → warning, fill #ffffff → surface                                                                                        |
| task153-menu-icons.test.ts    | every row the trial paints has an icon, drawn as vector geometry with the measured grey frame           | stroke #595959 → text, #fa7541 → warning; copertura, geometria e assenza text invariate                                          |
| task153-menu-icons.test.ts    | the letter sets ("ab", "abc" + white "a" chip, "A" hyperlink) are Carlito font outlines                 | fill #ffffff → surface (conteggio 1 invariato); font outline invariato                                                           |

Nuovo `test/icon-theme.test.ts`:

- «updates decorative paints from the active provider without changing
  geometry or identity» verifica in DOM le variabili realmente collegate
  ai token effettivi, i tratti/riempimenti che le consumano, il cambio
  chiaro/scuro, identità del nodo SVG e della forma, viewBox e aria-hidden.
- «preserves chart and workbook colour sample paints while adapting the
  surrounding glyph» verifica palette e geometria campione immutate nei
  due temi, preservando il campione nero anche quando il testo cambia.
  Nessuna asserzione preesistente sulle gallery CF, color scale, marker,
  serie di grafici e ordine forme modificata; nessun gate visuale eseguito.

## STD-05 — tranche 21 (ponte tema della root imperativa)

Nuovo `test/designer-config-provider-theme.test.ts`, tre prove sul Designer
reale con canvas stub già disponibile:

- «applies consumer light, dark and default themes without recreating the
  workbook or shell»: token di font/sfondo/testo, reset, identità shell e
  workbook, host del foglio, valore di cella e getTheme legacy invariati.
- «preserves the draft, focus and Save File result during theme updates»:
  apertura del dialogo, digitazione, aggiornamento dark e reset, identità
  e focus del campo, conferma Enter con nome e tipo CSV originali.
- «ignores theme updates after destroy»: nessun errore né nuova shell
  dopo la distruzione dell'istanza.

Nessuna asserzione o fixture preesistente modificata (B5.1–B5.5).

## STD-06 — tranche 2 (lifecycle shell e Function Arguments)

Nuovo `test/designer-shell-lifecycle.test.ts`, due regressioni sul Designer reale:

- «keeps one global shortcut listener across renders and releases it on destroy»:
  F9/Shift+F9 producono una sola chiamata a calculate per evento anche dopo
  l'aggiornamento del tema; dopo destroy nessuna chiamata, host foglio rimosso.
- «handles F10 in both capture phases before the target and releases both listeners»:
  keydown/keypress sono intercettati prima del target e portano il focus alla
  shell; dopo destroy gli eventi raggiungono il target senza essere consumati.

Nessuna asserzione o fixture preesistente modificata. Restano invariati anche
i test del picker degli argomenti, della tastiera e del tema della shell.

## STD-06 — tranche 3 (lifecycle DialogHost)

Nuovo `test/dialog-host-lifecycle.test.ts`, tre regressioni in StrictMode:

- «adopts externally replaced drafts without clobbering the controller data or moving focus on re-render»:
  l'oggetto sostituito dal controller rimane quello corrente, l'editor mantiene nodo
  e focus, la modifica è pubblicata sincronicamente con il percorso toccato.
- «uses the same active tab for a refreshed modeless draft, its body, and footer»:
  sostituendo la bozza della finestra modeless la tab attiva, il contenuto e il
  pulsante primario restano coerenti; il click cambia il binding e il footer.
- «keeps a single keyboard listener across StrictMode commits and removes it on detach»:
  un solo callback Escape dopo più commit e nessuna chiamata dopo lo smontaggio.

Nessuna asserzione o fixture preesistente modificata. Restano invariati i test
di keyboard, focus, commit degli spinner, frame e template.

## STD-08 — tranche 1 (provider e hook pubblici)

Nuovo `test/designer-provider.test.ts`, due regressioni:

- «throws when either hook is used outside a provider»: entrambi gli hook
  pubblici segnalano la mancanza del context.
- «scopes controls, subscribes only on request and releases the subscription in StrictMode»:
  due Designer reali e provider annidati; identità del context e dei controlli,
  scrittura sul solo workbook più vicino, nessun render dei controlli quando
  cambia la revisione, aggiornamento opt-in e cleanup della sottoscrizione,
  workbook ancora operativo allo smontaggio del provider. Il numero di
  sottoscrizioni della shell è misurato separatamente da quello della probe
  React, senza alterare la logica o le asserzioni dei test esistenti.

Nessuna asserzione o fixture preesistente modificata.

## STD-08 — tranche 2 (FC e context locale dei template)

Nuovo `test/template-render-context.test.ts`, una regressione in StrictMode:

- «isolates nested template editors and tabs across simultaneous dialog hosts»:
  due DialogHost aperti sullo stesso Designer, template con Container, TabControl
  e GroupBox annidati; leggere e modificare il primo editor aggiorna solo la
  relativa bozza e il percorso toccato; cambiare tab nel secondo pubblica solo
  la selezione relativa, lascia il primo editor montato e il suo valore invariato.

Nessuna asserzione o fixture preesistente modificata.

## STD-08 — tranche 3 (context delle composizioni specializzate)

Nuovo `test/specialized-dialog-context.test.ts`, due regressioni in StrictMode:

- «scopes Settings rows and actions to their dialog and reads replacement drafts»:
  due SettingsBody indipendenti; lettura e modifica della riga numerica,
  preservazione degli altri valori della bozza, sostituzione della bozza senza
  rimontaggio dell'input, azione Manage Icons sul solo Designer interessato.
- «scopes Format Cells tab edits and replacement data to their own dialog»:
  due FormatDialogContent sullo stesso Designer; modifica dei decimali nella
  seconda istanza tramite callback controllata, sostituzione esterna della
  prima bozza, input preservato e valori/azioni isolati.

Nessuna asserzione o fixture preesistente modificata.

### STD-10 — tranche 1

Nuovo file `packages/spread-sheets-designer/test/culture-display.test.ts`:

- «uses the active workbook culture without changing print tokens»: verifica
  CultureManager reale en-US, it-it, ja-JP e preset localizzato con token `&D` invariato.
- «keeps the local calendar day at midnight and preserves literal culture separators»:
  bisestile a mezzanotte locale, cultura con separatori non latini e fallback en-US.
- «formats zoom percentages for the active locale and falls back for unknown locale names»:
  percentuali en-US/fr-FR, nome cultura non BCP 47 e default.
  Nessuna asserzione o fixture preesistente modificata.

## STD-05 — riconciliazione finale dopo integrazione (B5.1–B5.5)

I test di comportamento, tastiera, valori, callback e accessibilità preesistenti restano;
si eliminano esclusivamente pin CSS dei controlli ora Ant Design. Nessuna soglia,
skip o scenario drop-in modificati. Elenco (file in `packages/spread-sheets-designer/test/`):

| File / test prima                                                                                                                   | Asserzione prima → dopo                                                                                | Motivo                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| task148-dialog-frame, «the header element itself carries the 14.5px/500 title font»                                                 | font 14.5/500 → titolo accessibile del dialogo                                                         | Modal antd gestisce la tipografia                                                                                      |
| task148-dialog-frame, «content and tabs paint the dialog surface»                                                                   | due background legacy → tab nominato, selezione e contenuto del pannello con binding                   | Superficie e tab antd                                                                                                  |
| task148-dialog-frame, «the close button keeps the default button font-size»                                                         | background, colore, font-size → bottone Close abilitato, cancel una volta                              | Modal antd                                                                                                             |
| task148-dialog-frame, «dark theme: the close BUTTON computes #000»                                                                  | colore e stroke dark → Close in ConfigProvider dark, cancel una volta                                  | Modal antd                                                                                                             |
| task148-dialog-frame, «combo field cursor is auto, the 19px dropdown button is pointer and the range picker captures the selection» | cursor/width legacy tolti; selezione, aggiornamento binding, focus, Invio e callback invariati         | Combo/Button antd                                                                                                      |
| task148-dialog-frame, «the 16x19 check-box box is NOT pointer-cursor...»                                                            | cursor/colore tolti; nomi e filtri disabilitati invariati                                              | Checkbox antd                                                                                                          |
| task148-dialog-frame, «CSS: no background/padding of its own...»                                                                    | background/stroke/padding/focus legacy → Add Level per nome, aggiunta al binding                       | Button antd                                                                                                            |
| task148-dialog-frame, «Sort combos expose the three named fields in column order»                                                   | pin larghezza custom-select tolto; nome/ordine invariati                                               | Combo antd                                                                                                             |
| task148-dialog-frame, «a disabled check box computes cursor default...»                                                             | cursor → click sul filtro Numbers disabilitato non cambia il binding                                   | Checkbox antd                                                                                                          |
| task148-dialog-frame, «Create Table and New Name range controls keep accessible names and distinct tab stops; remaining CSS pins»   | outline legacy e background select dark tolti; valori, tab-stop, filtri e padding responsivo invariati | Focus/Select antd                                                                                                      |
| task152-dialog-states, «the DARK close button turns RED...»                                                                         | hover rosso/bianco → Close annulla nel tema dark                                                       | Modal antd                                                                                                             |
| task152-dialog-states, «native radios stay computed BLACK...»                                                                       | colore nero in dark → selezione radio nominata e callback in tema dark                                 | Radio antd                                                                                                             |
| task152-dialog-states, «legacy fields darken their stroke on hover; migrated text and numeric editors preserve their bindings»      | due pin hover stroke tolti; tipo password, focus, valori e binding numerici intatti                    | Input antd                                                                                                             |
| task152-dialog-states, «HOVER beats SELECTED on list rows, light and dark»                                                          | due background hover → click su opzione nominata e binding                                             | Listy antd                                                                                                             |
| dialog-close-hover, «turns the close button red with a white glyph in the light theme»                                              | CSS hover/radius/colore → Close nominato cancella in tema light                                        | Modal antd                                                                                                             |
| dialog-close-hover, «message boxes expose an operable named close button; legacy dialog hover is still shipped»                     | due pin CSS artefatto tolti; close, Escape, OK, focus di ritorno intatti                               | Modal antd                                                                                                             |
| dialog-close-hover, «out-ranks the Format Cells close-button background rule»                                                       | specificità CSS → Close nominato cancella in tema dark                                                 | Modal antd                                                                                                             |
| dialog-close-hover, «puts every dialog close button in the header corner at the official size»                                      | geometria 35x34/radius → Close nominato focusabile e operabile light                                   | Modal antd                                                                                                             |
| dialog-close-hover, «draws the X at the official 10px span and bolder on hover»                                                     | geometria/hover SVG → Close nominato focusabile e operabile dark                                       | Modal antd                                                                                                             |
| task133-cursor-parity, «remaining legacy ribbon interactive controls use the hand cursor»                                           | sei selettori cursor → azioni Copy e Bold nominate, dispatch esatto                                    | Button/Checkbox antd; altre azioni coperte da ribbon-direct-controls-antd/ribbon-shell-antd/ribbon-combo-controls-antd |
| task133-cursor-parity, «the undo/redo buttons and the Font Family combo arrow keep the plain arrow»                                 | due cursor legacy → Undo/Redo dispatch e apertura menu Font Family                                     | Button antd                                                                                                            |
| task133-cursor-parity, «the formula-bar splitter is w-resize and the panel bottom handle ns-resize»                                 | identico (tre pin strutturali)                                                                         | Editor custom, fuori migrazione                                                                                        |

Test aggiunti (non sostituiscono prove preesistenti): `designer-config-provider-theme.test.ts` precedenza consumer → imperativo → default, merge/reset/copia ITheme, variabili host separate dalla shell; wrapper `consumer-theme.test.tsx` prova il nuovo canale separato mantenendo i test originali del bridge precedente.
