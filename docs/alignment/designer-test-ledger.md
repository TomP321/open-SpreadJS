# Registro modifiche test — traccia designer

## STD-04 — tranche 6 (Save File)

File: `packages/spread-sheets-designer/test/task128-file-ui.test.ts`. Decisione del supervisore 2026-12-04 00:55 punto 6, B5.1–B5.5.

| Test | Prima | Dopo | Motivo |
| --- | --- | --- | --- |
| shows File Name + File Type combo with the trial labels and Excel type options | `host`, `select[aria-label="File Type:"]`, opzioni native `option`; presenza input/combo, quattro stringhe Excel esatte e titolo/label | DOM del portal, `[role="combobox"][aria-label="File Type:"]`, mousedown per aprire e `[role="option"]`; stesse asserzioni e stesse quattro stringhe | Ant Design Select non è un select nativo, il popup è in un portal. |
| OK hands back the typed name + chosen file type; a localized tree renames the dialog | Select nativo: value=xlsm + change; callback `{ fileName: 'prova', excelFileType: 'xlsm' }`, titolo e label italiana XLSX | Combobox via ruolo/nome, apertura mousedown e click sull'opzione Macro-Enabled Workbook; callback e titolo identici, apertura del popup per verificare la stessa label italiana | Cambia solo il modo di raggiungere e selezionare l'opzione, non il valore né il callback. |
| single-type kinds show NO File Type combo (trial: only the name row + extension suffix), Cancel (Escape) resolves null | Assenza di select, presenza input, suffissi .ssjson/.csv/.js/.pdf, Escape → null | Assenza di role combobox con stesso nome, query nel portal; stesse altre asserzioni ed evento Escape | Il nuovo controllo è in un portal, non un select nativo. |

Setup dei tre test SaveFileHost: stub locale di `ResizeObserver` (assente in jsdom, necessario per montare Select), rimosso al teardown; unmount esplicito dei due host Excel per evitare portal residui. Nessun test di geometria coinvolto, nessun cambiamento alle asserzioni di comportamento. Le altre 11 prove del file restano intatte.

## STD-04 — tranche 7 (MessageBox)

| File / test | Prima | Dopo | Motivo |
| --- | --- | --- | --- |
| `test/task130-designer-a11y.test.ts` — dialog roots keep role=dialog + aria-label but no aria-modal/aria-labelledby (official) | Lettura del sorgente dei due host, ricerca letterale del ruolo e aria-label, assenza di aria-modal | Montaggio di DialogHost e MessageBoxHost; due elementi role=dialog, nomi accessibili esattamente Settings e Warning (risoluzione di aria-label o aria-labelledby, anche da risorsa) | Decisione 00:55 punto 5: markup antd non è più vincolato alla parità DOM; verificato il contratto accessibile sul DOM reale. |
| `test/dialog-close-hover.test.ts` — turns the close button red with a white glyph in the light theme | Ricerca della regola condivisa (virgola prima del selettore MessageBox) e tre dichiarazioni colore/radius | Ricerca della stessa regola ora con selettore singolo; medesime tre dichiarazioni | Rimossa solo la parte relativa al controllo migrato; la verifica cromatica del DialogHost legacy rimane identica. |
| `test/dialog-close-hover.test.ts` — applies to message boxes too and is shipped in the built stylesheet | Presenza selettore hover MessageBox nel CSS sorgente; selettore e rosso nel CSS pubblicato | Montaggio Modal, close raggiungibile per ruolo/nome e callback 0, Escape → 0, OK → 1, focus sul primario e ritorno al trigger; identiche verifiche sul CSS pubblicato per il DialogHost legacy | B5.2: l'hover cromatico della MessageBox è ora gestito da antd. La verifica del controllo passa dal colore al comportamento; le asserzioni sugli stili ancora pubblicati non cambiano. |

Il secondo file passa a jsdom per il montaggio; nessun altro test di entrambi i file modificato. Totale invariato: 12 test.

## STD-04 — tranche 8 (footer DialogHost)

| File / test | Prima | Dopo | Motivo |
| --- | --- | --- | --- |
| `test/task121-keyboard.test.ts` — Enter on a focused footer button is left to the browser (Cancel stays Cancel) | Primo button del footer senza classe `gc-dialog-button-primary`, fixture risorse vuote; Invio non chiama close | Risorse OK/Cancel nella fixture, button con aria-label Cancel; stesso evento e stessa asserzione | B5.2: distinzione per nome, non per classe di stile. |
| `test/task148-dialog-frame.test.ts` — the trial shows NO pressed transform on dialog buttons (the old sub-pixel translate is gone) | Regex su dichiarazione CSS del pulsante Format Cells: nessuna translate | DOM montato, pulsanti per nome Back, Next e Finish; Back visivamente disabilitato ma operabile e non chiude, Next realmente disabilitato e non invoca il callback, Finish chiude con true | B5.2: l'asserzione esclusivamente geometrica del controllo sostituito è rimpiazzata da verifica operativa di stato/azione. |
| `test/task148-dialog-frame.test.ts` — the Find tab footer keeps the Replace buttons mounted-but-hidden (trial DOM: 5 buttons, first two 0x0) | Tutti i button nel vecchio footer `.gc-dialog-footer`; nomi ordinati, display e aria-hidden | Button con nome accessibile nell'area data-dialog-footer del dialogo; stesse cinque stringhe in ordine, stesse asserzioni di display e aria-hidden | B5.2: Flex antd sostituisce il vecchio contenitore; nessuna asserzione variata. |

## STD-04 — tranche 9 (shell sheet / Paste Special)

| File / test | Prima | Dopo | Motivo |
| --- | --- | --- | --- |
| `test/task148-dialog-frame.test.ts` — keeps the sheet-chrome dialog (Paste Special) nested in the centring overlay | Classe `.gc-dialog-sheet` e classe del nodo padre `.gc-designer-dialog-overlay` | Dialogo montato per ruolo, nome Paste Special, aria-modal, id template; click fuori non chiude, primo campo focalizzato; Close/Paste Link/OK/Cancel per nome, stessi Tab stop, click e Invio/Escape verificano callback esatti | B5.2: la struttura annidata legacy e la centratura sono sostituite dalla Modal antd; al posto del vincolo DOM si verifica il comportamento della shell e dei controlli. |
| `test/task148-dialog-frame.test.ts` — sheet-chrome dialogs never drag | Selettori `.gc-dialog-sheet` e `.gc-dialog-header` | Dialogo per ruolo e header dal riferimento aria-labelledby; identici pointerdown/move, identico atteso `style.left === ''` | B5.2: cambia solo il modo di raggiungere la shell sostituita, non la prova di assenza del drag. |

Nessuna modifica a `paste-modes.test.ts`, `task121-keyboard.test.ts` o ai test del template/config.
