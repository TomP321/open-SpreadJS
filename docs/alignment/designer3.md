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

### Tranche 3 — menu contestuali [x] (2026-12-04)

Intera area context-menu: menu per celle/righe/colonne/corner, oggetti/chart, schede, sottomenus, opzioni incolla e colori scheda. Sostituire righe, sottomenus e separatori con Menu Ant Design, preservando comandi, menuData, valori colore (nomi tema inclusi), azioni sul target cliccato, ESC/frecce/Invio e dismiss senza cambio selezione. La command palette resta per una tranche successiva. Baseline ereditata 131 file / 1123 test; i tre CSS pubblicabili erano già rigenerati localmente all'inizio, da riportare alla baseline dopo build. Solo CSS esclusivo del menu migrato; le regole condivise con gallery e dialoghi restano.

**Esito:** menu per griglia, schede e oggetti migrati a Menu Ant Design (voci, gruppi, icone, separatori e sollevamento dei flyout), con palette scheda di opzioni nominate e Badge. Conservati id e azioni di menuData, target su foglio cliccato, opzioni incolla, nomi tematici/tinte, dialogo More Colors e comportamento undoable. Il modello mantiene focus sul workbook, gestione di ESC, frecce, Home/End/Invio e click di sola chiusura sulla griglia; i popup Ant Design sono contenuti nella shell ancorata al puntatore. Ridotto context-menu.tsx da 349 a 79 righe e separati i sei moduli interni (48–62 righe); 119 righe nette di CSS legacy rimosse, preservando quelle condivise con la gallery pivot o altri picker.

- Verifiche mirate: 3/4 nei primi due giri (popup colori non ancora montato durante l'animazione), poi 4/4 attendendo il mount asincrono reale. Aggiunte quattro prove (nessun test esistente adattato). Suite completa 132 file / 1127 test passati (prima 131 / 1123, +4).
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd), `npm run typecheck -w @opensheets/spread-sheets-designer` inizialmente 2 per il tipo del fixture di installazione menuData (TS2345), risolto con bridge di tipi identico al costruttore Designer; retry 0. `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (128,17 s); retry mirato dopo il solo cambio di tipo 4/4; `npm run lint` 0; `git diff --check` 0. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 5052, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, backstage.tsx 659, insert-ui.tsx 516, pivot-dialogs.tsx 470, ribbon/chart-galleries.tsx 412, formula-bar.tsx 345.
- STD-04 resta [~]; prossima tranche: command palette oppure un'intera area residua.

### Tranche 4 — command palette [x] (2026-12-04)

Migrare l'intera command palette: Input di ricerca, Button Clear, Card e lista raggruppata di Button Ant Design con ruolo option. Conservare il ruolo listbox, i titoli localizzati, ricerca/ranking, recenti/suggeriti, Find With, hover e navigazione circolare con frecce, Invio, Escape e chiusura esterna. Nessun cambio all'API o al trigger ribbon (tranche successiva); shell di posizionamento confinata al designer. Baseline 132 file / 1127 test. Aggiungere prove DOM senza modificare quelle esistenti; rimuovere solo le regole CSS dei controlli migrati.

**Esito:** command palette migrata integralmente (Card, Input, Button, Flex e Typography), con backdrop confinato all'host e ruoli listbox/group/option conservati. Ranking, recenti/suggeriti, Find With, limite 50, navigazione circolare, comando per id, hover, dismiss e focus del campo preservati; Clear riporta il focus al campo. Raggruppamento estratto senza modifiche in un modello interno con i precedenti punti di import. Rimosse 15 righe nette di CSS legacy specifico, conservato il solo layout.

- Test mirati: 5/9 al primo giro (aspettative delle nuove prove non identiche alle label risorsa e nodo obsoleto dopo cambio variante Button); 8/9 al secondo (id reale `unProtectSheet` distinto dall'alias `unprotectSheet` nel registro). Corrette esclusivamente le aspettative delle nuove prove. Suite completa 133 file / 1132 test passati (prima 132 / 1127, +5); nessuna asserzione preesistente toccata.
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd), `npm run typecheck -w @opensheets/spread-sheets-designer` 0, `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (132,14 s), `npm run lint` 0, `git diff --check` 0. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 5037, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, backstage.tsx 659, insert-ui.tsx 516, pivot-dialogs.tsx 470, ribbon/chart-galleries.tsx 412, formula-bar.tsx 345. Command palette: 96, 66 e 34 righe.
- STD-04 resta [~]; prossima sessione: altra area residua (ad esempio backstage oppure formula bar/editor).

### Tranche 5 — barra della formula e Formula Editor Panel [x] (2026-12-04)

Migrare l'intera famiglia: campo Name Box, apertura e lista dei nomi definiti, tre azioni della barra (Cancel Edit, Commit Edit, Insert Function), editor del pannello inferiore e relative etichette. Conservare la selezione del testo al focus, risoluzione/creazione dei nomi, ripristino su riferimento non valido, selezione del range, integrazione con l'editor di cella e comportamento di tastiera. L'editor inline della barra resta nativo per l'overlay di sintassi e la gestione della selezione/caret da parte del core (eccezione B5). Nessuna modifica alle API. Baseline 133 file / 1132 test; i tre CSS pubblicabili risultano già rigenerati all'avvio e saranno ripristinati alla baseline dopo la verifica.

**Esito:** Name Box migrato a Input e Popover con Button/option e listbox; le tre azioni della barra sono Button con Tooltip. Formula Editor Panel usa Input.TextArea, Flex e Typography, colori/bordo/ombra da token. Conservati commit e ripristino del Name Box, nomi scoped, riferimento attivo, selezione, bridge con l'editor di cella, espansione e input nativo con overlay sintattico (eccezione motivata). Estratti FormulaNameBox e FormulaBarActions, ridotte 44 righe nette di CSS limitate ai controlli migrati. Nessun cambio API, id, workbook o configurazione.

- Verifiche mirate: 8 file / 82 test verdi; dopo spostamento del Popover nel portale per evitare il clipping dell'host, task64 e le 2 nuove prove montate del pannello verdi (2 file / 24 test). Adeguati esclusivamente gli accessi DOM dei controlli sostituiti (ledger B5). Suite completa 134 file / 1134 test passati (prima 133 / 1132, +2).
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (108,53 s); `npm run lint` 0; `git diff --check` 0. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4993, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, backstage.tsx 659, insert-ui.tsx 516, pivot-dialogs.tsx 470, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280. Nuovi componenti: 71, 29 righe; pannello: 48 righe.
- STD-04 resta [~]; prossima tranche: backstage oppure un'altra area residua.

### Tranche 6 — backstage [x] (2026-12-04)

Migrare tutte le pagine File (New, Open, Save, Import, Export, Print, Info): navigazione, checkbox/flag, scelte formato, input, selezione fogli, impostazioni di stampa e pager, azioni. Conservare stato al cambio pagina, risorse, valori/default, dialogo Save File, azioni IO, impostazioni e anteprima di stampa (canvas esistente), proprietà documento e ruoli accessibili. Separare le pagine e i controlli comuni; eliminare solo CSS esclusivo del backstage. Baseline 134 file / 1134 test; i tre CSS pubblicabili risultano già rigenerati all'avvio e saranno riportati alla baseline dopo la verifica. Nessun cambio API, configurazione o altri pacchetti.


**Esito:** tutte le pagine migrate a Menu, Button, Radio, Checkbox, Input, Input.Password, Select, InputNumber, Flex e Typography. Conservati i ruoli della navigazione, opzioni e flag anche al cambio pagina, formati, nomi dei campi, parametri IO (incluso Save File), proprietà documento e azioni di stampa. Il canvas dell'anteprima resta del renderer; le sottoscrizioni di caricamento/repaint sono quelle preesistenti. Backstage ridotto da 659 a 43 righe, 21 nuovi moduli interni da 5–71 righe, rimosse 99 righe nette di CSS legacy esclusivo. Nessun cambio API/id/config.

- Verifiche mirate: 6/6, poi 7/7 dopo la prova PDF. Typecheck iniziale 2 (tipi di min stringMode e trigger Select); primo gate 2 (inferenza dei divider e prop documento opzionale); retry 2 (attributo role non dichiarato nel tipo MenuItem); corretti esclusivamente i tipi e la costruzione tipizzata degli item che inoltrano il ruolo, senza cambiare asserzioni. Verifica finale: 135 file / 1141 test passati (prima 134 / 1134, +7), nessun test preesistente modificato.
- Gate consecutivi finali: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (126,26 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili ripristinati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4894, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, insert-ui.tsx 516, pivot-dialogs.tsx 470, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280.
- STD-04 resta [~]; prossima tranche: Insert UI oppure un'intera famiglia di controlli ribbon.

### Tranche 7 — Insert UI [x] (2026-12-04)

Migrare le tre gallery di inserimento (Shapes, Sparklines, Form Controls) e l'intero pannello Format Shape: pulsanti/tooltip, raggruppamenti, selezione fill/line, ColorPicker, campi numerici e testo, chiusura e schede. Conservare id, risorse, azioni, geometria canvas originale e drag-to-place, patch undoable, valori e visibilità condizionale dei campi. La scheda Text Options precedentemente solo informativa resta non attivabile. Il layer di drag e le miniature canvas non hanno equivalente Ant Design; i controlli intorno migrano. Nessun cambio API, config o logica di altri componenti. Baseline 135 file / 1141 test; i tre CSS pubblicabili sono già rigenerati all'avvio e saranno riportati alla baseline dopo le verifiche. Nessun test esistente da adattare individuato; aggiungere prove montate per comandi e patch.

**Esito:** migrate tutte le gallery Shapes, Sparklines, Form Controls (186 + 23 + 9 opzioni) e tutti i controlli del pannello Format Shape con Button, Tooltip, Flex, Typography, Tabs, Select, ColorPicker, InputNumber e Input. I painter e l'overlay di drag restano del renderer; invariati ordine, id, risorse, avvio/cancellazione del tool, azioni sparkline, patch undoable, valori e visibilità condizionale. Il pannello usa token e una sola pagina attiva come prima. `insert-ui.tsx` ridotto da 516 a 6 righe, 21 moduli interni da 6–101 righe; rimosse 37 righe nette di CSS legacy esclusivo, conservate le regole condivise e le shell.

- Verifiche mirate: 17/18 inizialmente (Select virtualizzato esponeva opzioni ARIA sintetiche; disattivata la virtualizzazione per i due piccoli elenchi per rendere le opzioni reali accessibili), poi 18/18; 6/6 con prova colore aggiunta. Prima suite completa 135/136 file, 1146/1147 test (timeout 5 s nella nuova prova cumulativa Fill/Border sotto carico); separata in due prove indipendenti con tutte le asserzioni e timeout invariati. Retry completo 136 file / 1148 test passati (baseline 135 / 1141, +7). Nessun test preesistente modificato.
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd), `npm run typecheck -w @opensheets/spread-sheets-designer` 0 (anche retry dopo separazione prove), `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 al retry (121,39 s), `npm run lint` 0, `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4857, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, pivot-dialogs.tsx 470, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280, ribbon/theme-galleries.tsx 268, pivot-panel.tsx 248.
- STD-04 resta [~]; prossima tranche: pivot panel/dialoghi pivot oppure una famiglia completa di controlli ribbon.

### Tranche 8 — dialoghi pivot e menu del pannello [x] (2026-12-04)

Migrare tutti i corpi dei dialoghi pivot (creazione/spostamento, grouping, value/field settings, opzioni, campi/elementi calcolati, solve order, report filter) e il menu chevron del pannello a componenti Ant Design. Conservare binding, valori, tab, selezione multipla, invocazioni immediate dei comandi, callback OK/Cancel e formato annidato. Il pannello core resta montato e delegato all'add-on (fuori perimetro); il menu Designer è migrato. Nessun cambio API o template, nessuna modifica ai file di altre tracce. Baseline 136 file / 1148 test; CSS pubblicabili già rigenerati all'avvio, da riportare alla baseline dopo build.

**Esito:** migrati tutti i corpi dei dialoghi pivot (dieci corpi distinti, più Format Cells annidata) e il menu chevron a Modal, Button, Input, InputNumber, Radio, Checkbox, Tabs, Select, Menu, List, Flex e Typography. Conservati binding, default, valori, selezione dei subtotali e base field/item, invocazioni immediate, modalità OK/Cancel, id/template e target dei comandi. Il bridge al pannello add-on e il renderer FormatDialogContent (di competenza delle altre tracce) rimangono invariati. `pivot-dialogs.tsx` ridotto a 9 righe, `pivot-panel.tsx` a 161; 21 moduli interni da 10–85 righe. Rimosse 225 righe nette di CSS esclusivo.

- Prove mirate: iniziale estensione .test.tsx non inclusa dal runner, convertita alla convenzione .test.ts senza toccare la config; 6/6, poi 7/7 con prova della finestra annidata. Suite completa 137 file / 1155 test passati (baseline 136 / 1148, +7). Nessun test preesistente modificato.
- Gate consecutivi finali: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (142,29 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4632, ribbon/menus.tsx 3469, ribbon/controls.tsx 1557, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280, ribbon/theme-galleries.tsx 268, pivot-panel.tsx 161.
- STD-04 resta [~]; prossima sessione: una famiglia coerente di controlli ribbon.

### Tranche 9 — ribbon: pulsanti diretti, toggle, etichette e Shape Style [x] (2026-12-04)

Migrare l'intera famiglia dei comandi diretti (icon-only, grandi, orizzontali, checkbox/dbclickCheckbox, label e sette tile Shape Style) a Button, Checkbox, Tooltip e Typography Ant Design. Conservare id, risorse, visibilità, disablement, valori checked e argomenti ai comandi, etichette e anteprime vettoriali. I trigger di menu, combo, spinner, ribbon host e layout dei gruppi restano per tranche successive. Baseline 137 file / 1155 test; CSS pubblicabili già rigenerati all'avvio, da riportare alla baseline dopo build. Nessun cambio API o configurazione.

**Esito:** migrati pulsanti icon-only, orizzontali e grandi, toggle con icona (Button con ruolo checkbox), checkbox testuali (Checkbox nativa), label (Flex/Typography) e tile Shape Style (Button/Tooltip). Conservati id/data-command, risorse, dispatch e valori booleani, enablement/visibilità, invalidate e disegni originali. Sostituiti i layout rigidi delle caption con token, wrapping e tooltip; rimossi 104 righe nette di CSS legacy esclusivo. `controls.tsx` ridotto da 1557 a 1242 righe; quattro moduli interni da 30–76 righe. Nessun cambio API/config.

- Prove mirate: 4/4. Suite completa 138 file / 1159 test passati (prima 137 / 1155, +4). Nessun test preesistente modificato.
- Gate consecutivi finali: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (133,70 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4529, ribbon/menus.tsx 3469, ribbon/controls.tsx 1242, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280, ribbon/theme-galleries.tsx 268, pivot-panel.tsx 161, ribbon/ribbon.tsx 152.
- STD-04 resta [~]; prossima tranche: famiglia combo, spinner e picker ribbon, poi split/dropdown, shell e gallery.

### Tranche 10 — ribbon: combo, spinner e selettori preset [x] (2026-12-04)

Migrare l'intera famiglia combo (font, formato numero, fit pages, sparkline weight e combo configurabili), spinner (fitPageScale), fontSize e righe preset. Migrare anche le liste ComboMenu, mantenendo il coordinamento di apertura/chiusura del ribbon, le risorse, i payload dei comandi, il formato dei valori e il commit da tastiera. I color picker, i trigger tema e i menu split restano per la tranche dedicata alle rispettive palette/menu. Baseline 138 file / 1159 test; i tre CSS pubblicabili risultano già rigenerati all'avvio, da riportare alla baseline dopo verifica. Nessun cambio API/config; aggiornare solo eventuali pin DOM B5.

**Esito:** combo editabili e statici, font size, spinner Scale, preset Margin/Paper e popup ComboMenu migrati a Input, Button, Space.Compact, Flex, Typography, Divider e Tooltip. Conservati dispatch, valori/tipi, risorse, lista selezionata, owner/toggle, More Number Formats, commit/annullamento, limiti 10–400 e step. Gli editor composti preservano i valori arbitrari e la shell dei popup condivisa (eccezioni documentate). Cinque moduli interni da 35–78 righe; controls.tsx da 1242 a 968, menus.tsx da 3469 a 3342, CSS esclusivo ridotto di 64 righe nette. Nessun cambio di API/config.

- Verifiche mirate: 11/12 nel primo giro (la nuova prova non inviava keyup tra due Enter, necessario per il controllo Ant Design); retry 12/12. Prima suite completa: 138/139 file, 1163/1164 test; unico fallimento `home-icons-supervisor.test.ts`, attesa vecchia regola CSS del caret con bordo 3/3/4 px e colore #888888, non più presente. Adeguato soltanto il pin geometrico/cromatico nei limiti B5.2 (ledger), conservate licenza e asserzioni vettoriali. Suite finale 139 file / 1164 test passati (prima 138 / 1159, +5).
- Gate consecutivi finali: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (119,14 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4465, ribbon/menus.tsx 3342, ribbon/controls.tsx 968, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280, ribbon/theme-galleries.tsx 268, pivot-panel.tsx 161, ribbon/ribbon.tsx 152.
- STD-04 resta [~]; prossima tranche: color picker e palette colore, oppure split/dropdown con i menu relativi; restano anche trigger tema, shell e gallery.

### Tranche 11 — ribbon: color picker e palette colore [x] (2026-12-04)

Migrare tutti i color picker del ribbon (inclusi quelli contestuali e i popup annidati) a Button, Tooltip, Flex, Typography e swatch interattivi Ant Design. Conservare combobox nominata, owner/toggle/dismiss, disablement, preview, 60 tinte tematiche con payload simbolici, 10 colori standard, No Color (eccetto focusCellColor), More Colors e callback del template tabColorDialog. La griglia tematica non può essere sostituita dal ColorPicker generico senza perdere i nomi dei colori e il contratto del template: comporla con Button Ant Design. Conservare le regole CSS utilizzate dai dialoghi e gli altri trigger/menu per tranche successive. Baseline 139 file / 1164 test; tre CSS pubblicabili già rigenerati all'avvio, da riportare alla baseline dopo verifica. Nessun cambio API/config.

**Esito:** tutti i trigger colorPicker e le palette (anche annidate) migrati a Button, Tooltip, Flex, Typography e Divider Ant Design. Conservati preview, 60 opzioni tematiche con nome/tinta simbolici e 10 colori standard, payload null/RGB, eccezione No Color, template tabColorDialog e relativo callback; owner, toggle, dismiss, Escape e tab order invariati. Estratti quattro moduli interni da 23–59 righe; controls.tsx da 968 a 895, menus.tsx da 3342 a 3197, CSS esclusivo ridotto di 44 righe. Preservate le regole condivise con i dialoghi. Nessun cambio API/config.

- Verifiche mirate: 2 file / 11 test, poi 5/5 dopo l'aggiunta della prova di menu annidato. Adeguati solo i due pin CSS/DOM B5 (ledger). Suite completa 140 file / 1169 test passati (prima 139 / 1164, +5).
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` inizialmente 2 (commandName richiesto da ICommand nel nuovo fixture), retry 0 dopo il solo adeguamento del fixture; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (139,63 s); `npm run lint` inizialmente 1 per due import di soli tipi non più utilizzati in controls.tsx, rimossi senza effetti sul runtime, retry 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4421, ribbon/menus.tsx 3197, ribbon/controls.tsx 895, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280, ribbon/theme-galleries.tsx 268, ribbon/chart-design-galleries.tsx 245, pivot-panel.tsx 161, ribbon/ribbon.tsx 152.
- STD-04 resta [~]; prossima tranche: trigger tema e gallery tema oppure split/dropdown e menu relativi. Restano anche shell e gallery.

### Tranche 12 — ribbon: trigger tema e gallery temi/stili pivot [x] (2026-12-04)

Migrare i tre trigger Themes, Colors, Fonts, tutte le opzioni delle tre gallery Page Layout e la gallery PivotTable Styles (tile builtin/custom, footer, menu contestuale della tile). Conservare nomi/valori, anteprime dei dati del workbook, invocazioni, id, protezione, selezione, dismiss/owner e azioni custom. Le miniature vettoriali/canvas restano disegnate dal renderer; i controlli interattivi passano a Button, Tooltip, Menu, Flex, Typography e Divider. Nessun cambio API/config. Baseline 140 file / 1169 test; CSS pubblicabili già rigenerati all'avvio, da riportare alla baseline dopo verifica.


**Esito:** trigger Themes, Colors, Fonts e tre gallery Page Layout migrati a Button, Tooltip, Flex e Typography (swatch e font dei temi come dati; anteprime disposte in lista leggibile). Gallery PivotTable Styles migrata a Button, Divider, Flex, Typography e Menu Ant Design per tile, footer e azioni contestuali. Conservati owner/toggle e percorso di comando preesistente (Colors/Fonts), tutti i nomi/payload, applicazione al workbook, stato aria-checked, miniature SVG/canvas, azioni custom e dismiss contestuale. `theme-galleries.tsx` ridotto da 268 a 2 righe, sette moduli interni da 24–82 righe; `controls.tsx` da 895 a 821. Rimosse 45 righe nette di CSS esclusivo, nessun cambio API/config.

- Verifiche mirate: 5/5 nuove prove montate; suite completa 141 file / 1174 test passati (prima 140 / 1169, +5). Nessun test preesistente modificato.
- Gate consecutivi: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client di antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (148,51 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4376, ribbon/menus.tsx 3197, ribbon/controls.tsx 821, ribbon/chart-galleries.tsx 412, formula-bar.tsx 280, ribbon/chart-design-galleries.tsx 245, pivot-panel.tsx 161, ribbon/ribbon.tsx 152.
- STD-04 resta [~]; prossima tranche: trigger split/dropdown e menu relativi oppure gallery chart. Restano anche shell e altri menu/gallery.

### Tranche 13 — ribbon: gallery grafici Insert e Chart Design [x] (2026-12-04)

Migrare tutte le sette gallery dei tipi di grafico (37 opzioni) e le gallery Quick Layout, Change Colors e Chart Styles (10 + 17 + 6 opzioni) a Button, Tooltip, Flex e Typography Ant Design. Conservare risorse, ordine, id, payload, template, chiusura del popup e preview SVG basate sui dati/preset esistenti. Le thumbnail disegnate restano del renderer; eliminare soltanto CSS esclusivo delle tile e delle sezioni. Conservare i punti di import interni e le specifiche dati dei popup; limitare il popup all'host quando necessario. Baseline 141 file / 1174 test; tre CSS pubblicabili già rigenerati all'avvio, da riportare alla baseline dopo la verifica. Nessun cambio API/config e nessun trigger split/dropdown in questa tranche.

**Esito:** migrate tutte le sette gallery Insert (37 opzioni) e Quick Layout, Change Colors, Chart Styles (10 + 17 + 6 opzioni) a Button, Tooltip, Flex e Typography. Conservati nomi risorsa, ordine, id/data-value, tooltip multilinea, dispatch e payload, preview SVG e colori risolti dai dati workbook, owner/dismiss ed Escape. I popup dei grafici si adattano alla larghezza disponibile dell'host e mantengono scroll e wrapping; tooltip sopra la shell condivisa. Conservati i punti di import: chart-galleries.tsx e chart-design-galleries.tsx ridotti a 4/5 righe; 13 moduli interni (12 da 21–55 righe, più renderer vettoriale preesistente di 288 righe). Rimosse 44 righe nette di CSS esclusivo, comprese due copie delle regole Chart Design. Nessuna modifica ad API/config.

- Verifiche mirate: 3 file / 53 test passati; aggiunta una prova per host stretto. Suite completa 142 file / 1185 test passati (prima 141 / 1174, +11); ripetuta dopo aver allineato lo z-index dei tooltip alla shell condivisa, stesso esito. Nessun test preesistente modificato.
- Gate consecutivi finali: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (151,51 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4332, ribbon/menus.tsx 3205, ribbon/controls.tsx 821, ribbon/chart-controls/chart-preview-glyphs.tsx 288, formula-bar.tsx 280, pivot-panel.tsx 161, ribbon/ribbon.tsx 152.
- STD-04 resta [~]; prossima tranche: trigger split/dropdown e menu relativi; restano shell e altre gallery/menu ribbon.

### Tranche 14 — ribbon: trigger dropdown/split e launcher di gruppo [x] (2026-12-04)

Migrare tutti i trigger dropdown/split (grandi, orizzontali, overflow), thumbnail di collasso, launcher indicatore di gruppo, Shape Styles More e overflow toolbar a Button, Tooltip, Flex e Typography Ant Design. Conservare id, nomi, dispatch principale distinto dalla caret, state/disablement, anchor/owner, popup annidati e modello di tastiera. I contenitori e le metriche di collasso restano B5; i corpi dei menu non ancora migrati saranno tranche successive. Baseline 142 file / 1185 test; i tre CSS pubblicabili già rigenerati all'avvio saranno riportati alla baseline dopo verifica. Nessun cambio API/config. Adeguare solo pin puramente visivi dei trigger sostituiti (B5).

**Esito:** tutti i trigger dropdown/split, overflow, thumbnail dei gruppi collassati, indicatori di gruppo e Shape Styles More migrati a Button/Tooltip/Flex/Typography. Conservati id, nomi, stato, dispatch della metà principale (alias Bottom Border, Merge Center, Clear All inclusi), caret, anchor/owner, toggle e popup padre/figlio. Le due metà sono pulsanti nativi in un gruppo nominato, senza ruoli button annidati; aria-expanded sulla caret. Metriche di collasso e contenitori ribbon invariati, come da B5. `controls.tsx` da 821 a 477 righe, sette moduli interni da 4–77 righe; rimosse 47 righe nette di CSS esclusivo. Nessun cambio API/config.

- Verifiche mirate: 50/53 (tre errori task130 perché la lettura di currentRibbon era diventata incondizionata anche sui piccoli comandi; ripristinato lo short-circuit originale, nessuna modifica alla fixture), poi 53/53. Dopo prove aggiuntive per collasso/indicatore/Shape Styles More e trasferimento del ruolo al Button, 55/55. Adeguati solo pin DOM/geometrici/cromatici B5 (ledger; asserzioni di ruolo e expanded intatte). Suite completa 142 file / 1190 test passati (prima 142 / 1185, +5).
- Gate consecutivi finali: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning noti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (136,47 s); `npm run lint` 0; `git diff --check` 0. CSS pubblicabili riportati alla baseline. Nessun server avviato.
- Maggiori file nel perimetro rimasti (wc -l): styles.css 4285, ribbon/menus.tsx 3205, ribbon/controls.tsx 477, ribbon/chart-controls/chart-preview-glyphs.tsx 288, formula-bar.tsx 280, pivot-panel.tsx 161, ribbon/ribbon.tsx 152.
- STD-04 resta [~]; prossima tranche: corpi dei menu ribbon (MenuList/MenuItem e relativi sottomenus); restano shell e altre gallery/menu.

## Resta da fare

- [~] Ribbon (pulsanti diretti, checkbox/toggle, label e Shape Style, combo/popup ComboMenu, spinner, preset, color picker/palette, trigger tema/gallery temi e stili pivot e tutte le gallery grafici Insert/Chart Design completati; trigger split/dropdown e launcher di gruppo completati; restano shell, corpi dei menu e altre gallery)
- [x] Backstage
- [x] Command palette
- [x] Context menu
- [x] Formula bar, formula editor panel
- [x] Insert UI
- [x] Pivot panel (menu), pivot dialogs
- [x] Dock stack, panel frame, selection pane, threaded comments
- [x] Status bar

## Richieste al supervisore

- STD-04: rigenerare, all'integrazione, i tre CSS pubblicabili del Designer in `packages/spread-sheets-designer/styles/` con il normale script build/finalize. Il build di verifica li rigenera, ma la directory è fuori perimetro di questa traccia; le copie generate vengono riportate alla baseline prima del commit. Sorgente autorevole: `lib/styles.css`.
