# Traccia designer3 — STD-04

Base `35668f0`, ramo `align/designer3`, working tree iniziale pulito.
Decisione supervisore 2026-12-04 05:15: solo UI non dialogo (inclusi dialoghi pivot), B5 e risposte 5–7. Baseline ereditata da designer tranche 27: 131 file / 1121 test.

## STD-04 [~]

### Tranche 1 — dock, Selection Pane e Threaded Comments [x] (2026-12-04)

Migrare la chiusura condivisa del frame, i pulsanti della rail, toolbar e righe Selection Pane (incluso rename), toolbar, filtro multi-selezione e azione espandi dei commenti. Conservare stato, eventi, logica di selezione, ordinamento, rename, filtro OR e Reset All. La rail comanda il dock già esistente; non deve rimontare il PivotPanel. Il menu pivot e il resto del Designer restano per tranche successive. Rimuovere solo gli stili legacy dei controlli sostituiti; adattare solo pin DOM dei controlli e accessi ai controlli in task147 secondo B5. Nessun cambio API, configurazione, tooling o altri pacchetti.

**Esito:** migrati Button e Input della Selection Pane, Button della rail e chiusura condivisa, Button/Popover/Checkbox/Badge del filtro commenti, Card/Avatar/Typography e azioni New/espandi. Estratti quattro componenti interni (SelectionPaneRow, ThreadCommentFilter, ThreadCommentCard, ThreadReplyRow). Config, API, comandi, stato del dock, rename, visibilità, filtro e selezione sul workbook invariati. Rimosse 104 righe nette di CSS legacy, senza interventi sui controlli altrui.

- Verifiche mirate: task147 3/3 prima dell'estensione; 3/4 nella nuova prova rail (riferimento DOM obsoleto dopo cambio variante Button, mentre `_dockActive` era correttamente aggiornato); corretto il riferimento rileggendo il nodo montato. Suite completa 131 file / 1122 test passati (baseline 131 / 1121, +1 nuova prova). Solo adeguamenti B5 e verifiche aggiuntive nel ledger.
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning non bloccanti use client di antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (110,02 s); `npm run lint` 0; `git diff --check` 0. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 5206, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, backstage.tsx 659, insert-ui.tsx 516, pivot-dialogs.tsx 470, chart-galleries.tsx 412. File migrati: dock-stack.tsx 65, panel-frame.tsx 54, selection-pane.tsx 70, threaded-comments.tsx 84; nuovi componenti 71/49/49/34 righe.
- STD-04 resta [~]; prossima tranche: un'intera area non migrata, ad esempio status bar o menu pivot.

### Tranche 2 — status bar [x] (2026-12-04)

Migrare tutta la status bar: menu contestuale (10 opzioni), pulsanti Zoom In/Out, slider e tooltip, testi e layout Ant Design. Conservare aggregati, formati locali, aggiornamento dal workbook, toggle persistenti con controlli montati, zoom a passi di 10%, mappa non lineare e semantiche track release/knob drag di task158; l'Ant Design Slider conserva la navigazione da tastiera. Nessuna modifica ad API, config o logica degli altri componenti. Baseline 131 file / 1122 test; adattamenti DOM limitati a B5.

**Esito:** status bar interamente migrata (Dropdown/Menu con 10 toggle e valori live, Button Zoom In/Out, Slider, Tooltip, Typography, Flex). Separati modello aggregati, modello menu e modello zoom dai quattro componenti interni; mantenuti i punti di import precedenti, il formato locale, il default dei toggle, gli aggregati, i limiti e step di zoom e i valori precisi di task158. L'adattatore mouse conserva il rilascio sulla traccia e il drag live; Slider supporta frecce e Home/End. CSS: rimosse 35 righe nette di regole legacy della status bar (controlli, menu e tema); restano layout e visibilità.

- Test mirati: 82/86 al primo giro (4 fallimenti per i selettori dei controlli sostituiti, non per valori); dopo l'adeguamento B5, task147-zoom-mounted e task158-zoom-slider 8/8; task158 con prova aggiuntiva di tastiera 6/6. Suite completa 131 file / 1123 test passati (prima 131 / 1122, +1).
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd), `npm run typecheck -w @opensheets/spread-sheets-designer` 0, `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (118,52 s), `npm run lint` 0, `git diff --check` 0. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 5171, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, backstage.tsx 659, insert-ui.tsx 516, pivot-dialogs.tsx 470, chart-galleries.tsx 412, context-menu.tsx 349, formula-bar.tsx 345. Status bar suddivisa in 8 file da 29–86 righe.
- STD-04 resta [~]; prossima sessione: un'altra area non migrata (es. command palette e context menu).

## Resta da fare

- [ ] Ribbon (controls, menus, ribbon, gallery)
- [ ] Backstage
- [ ] Command palette, context menu
- [ ] Formula bar, formula editor panel
- [ ] Insert UI
- [ ] Pivot panel (menu), pivot dialogs
- [x] Dock stack, panel frame, selection pane, threaded comments
- [x] Status bar

## Richieste al supervisore

- STD-04: rigenerare, all'integrazione, i tre CSS pubblicabili del Designer in `packages/spread-sheets-designer/styles/` con il normale script build/finalize. Il build di verifica li rigenera, ma la directory è fuori perimetro di questa traccia; le copie generate vengono riportate alla baseline prima del commit. Sorgente autorevole: `lib/styles.css`.
