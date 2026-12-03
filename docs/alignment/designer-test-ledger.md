# Registro modifiche test — traccia designer

## STD-04 — tranche 6 (Save File)

File: `packages/spread-sheets-designer/test/task128-file-ui.test.ts`. Decisione del supervisore 2026-12-04 00:55 punto 6, B5.1–B5.5.

| Test | Prima | Dopo | Motivo |
| --- | --- | --- | --- |
| shows File Name + File Type combo with the trial labels and Excel type options | `host`, `select[aria-label="File Type:"]`, opzioni native `option`; presenza input/combo, quattro stringhe Excel esatte e titolo/label | DOM del portal, `[role="combobox"][aria-label="File Type:"]`, mousedown per aprire e `[role="option"]`; stesse asserzioni e stesse quattro stringhe | Ant Design Select non è un select nativo, il popup è in un portal. |
| OK hands back the typed name + chosen file type; a localized tree renames the dialog | Select nativo: value=xlsm + change; callback `{ fileName: 'prova', excelFileType: 'xlsm' }`, titolo e label italiana XLSX | Combobox via ruolo/nome, apertura mousedown e click sull'opzione Macro-Enabled Workbook; callback e titolo identici, apertura del popup per verificare la stessa label italiana | Cambia solo il modo di raggiungere e selezionare l'opzione, non il valore né il callback. |
| single-type kinds show NO File Type combo (trial: only the name row + extension suffix), Cancel (Escape) resolves null | Assenza di select, presenza input, suffissi .ssjson/.csv/.js/.pdf, Escape → null | Assenza di role combobox con stesso nome, query nel portal; stesse altre asserzioni ed evento Escape | Il nuovo controllo è in un portal, non un select nativo. |

Setup dei tre test SaveFileHost: stub locale di `ResizeObserver` (assente in jsdom, necessario per montare Select), rimosso al teardown; unmount esplicito dei due host Excel per evitare portal residui. Nessun test di geometria coinvolto, nessun cambiamento alle asserzioni di comportamento. Le altre 11 prove del file restano intatte.
