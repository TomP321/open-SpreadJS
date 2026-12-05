# Traccia docs3 — Designer e risorse

Branch `align/docs3`, fase 5 autorizzata; baseline working tree pulito. Criteri B11/B12 e risposta del supervisore del 2026-12-04 22:50 applicati progressivamente. Nessun cambio di contratto né di comportamento; testi nuovi neutrali.

## STD-11

- [x] 01 — Designer: registro e API dei dialoghi, template e message box (2026-12-04).
- [x] 02 — Designer: istanza, namespace, lifecycle ed eventi (2026-12-04).
- [x] 03 — Designer: ribbon, configurazione, comandi, tipi delle liste e formati (2026-12-04).
- [x] 04 — Designer: tema, risorse, provider/context/hook e completamento README (2026-12-05).
- [x] 05 — Risorse Designer EN (2026-12-05).
- [x] 06 — Risorse Designer IT (2026-12-05).
- [x] 07 — Ripasso JSDoc e README già in inglese (decisioni del supervisore 23:20–23:50).

### Tranche 01 — esito

- Documentati 15 export alle dichiarazioni, inclusi entrambi gli overload delle funzioni di apertura; verificata la presenza di tutti e 15 i JSDoc nell'entry dei tipi prodotta dalla build. Nessuna firma, valore o istruzione di runtime modificata.
- README: setup condiviso con il core e peer UI, esempio di registrazione/apertura di un dialogo con validazione e scrittura nel workbook, esempio di message box con distinzione tra No e Cancel, bundle browser autosufficiente per la UI. Nessun breaking proprio di questa tranche; migrazione generale, config e provider saranno completati nelle tranche successive.
- Inventario export → test (tutti in `packages/spread-sheets-designer/test/`):

| Export                       | Test                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------- |
| TemplateNames                | public-dialogs.test.ts (lookup Format Cells)                                                  |
| registerTemplate             | public-dialogs.test.ts (registrazione custom)                                                 |
| getTemplate                  | public-dialogs.test.ts (clone indipendente e assenza)                                         |
| showDialog                   | public-dialogs.test.ts (binding, validazione, errore)                                         |
| closeDialog                  | public-dialogs.test.ts (submit, cancel)                                                       |
| showMessageBox               | public-dialogs.test.ts (config e risposta)                                                    |
| IComponentBaseOption         | public-dialogs.test.ts (className del controllo)                                              |
| IBindingComponentBaseOption  | public-dialogs.test.ts (bindingPath e modifica draft)                                         |
| IComponentDialogButtonOption | public-dialogs.test.ts (footer tipizzato); dialog-host-lifecycle.test.ts (stato footer e tab) |
| IDialogTemplate              | public-dialogs.test.ts (template registrato e montato)                                        |
| IComponentRenderType         | public-dialogs.test.ts (TextEditor e binding live)                                            |
| ITemplateConfig              | public-dialogs.test.ts (expectTypeOf; tipo descrittivo, verificato con typecheck)             |
| MessageBoxButtons            | public-dialogs.test.ts (yesNoCancel)                                                          |
| MessageBoxIcon               | public-dialogs.test.ts (warning)                                                              |
| MessageBoxResult             | public-dialogs.test.ts (no/cancel); task160-alert-cancel.test.ts                              |

- Verifiche sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer` (warning noti sulle direttive dei moduli UI), `npm run typecheck -w @sheetsmith/spread-sheets-designer`, `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4 test/public-dialogs.test.ts` (1 file, 5 test), `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4` (baseline 202 file / 1451 test → finale 203 file / 1456 test, entrambi verdi; messaggi canvas jsdom noti), `npm run lint`.
- `npm run coverage:api` prima e dopo exit 0: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (tutti 100%); report tracciato identico.
- File: 4 sorgenti (solo JSDoc), 1 README, 1 test nuovo, 4 registri. Maggiori file sorgente rimasti, wc -l: Designer resources.ts 3640 (dati), risorse IT resources.ts 3399 (dati), styles.css 1642 (CSS), designer.ts 1473 (classe API), names-generated.ts 1465 (dati), insert-shape-aspect.ts 194, context-menu-registry-data.ts 144 (catalogo), designer-registry.ts 134 (solo JSDoc aggiunti; eccezione B11.5). File di test nuovo 100 righe.
- Neutralità testi: grep case-insensitive dei tre nomi/marchi vietati su README modificato e registri docs3: zero risultati; campi testuali dei tre manifest nel perimetro: zero. Nei due README delle risorse rimangono riferimenti preesistenti, da trattare nelle rispettive tranche. Scansione dei README, CHANGELOG, docs e SKILL tracciati dell'intero clone (escluse guide operative): 55 file con occorrenze (2 nel perimetro, 53 fuori); 217 file di codice/test/script/guide locali nel perimetro contengono riferimenti tecnici preesistenti ammessi. Pulizia globale di competenza del supervisore, come da risposta; nessun file fuori perimetro modificato.
- Prossima tranche: 02 — istanza, namespace, lifecycle ed eventi.

### Tranche 02 — esito

- [x] JSDoc originale per Designer (costruzione, lifecycle, dati, eventi, lookup), installDesigner, Events e re-export GC/Spread/Data/Pivot; esempi README su namespace, ownership e lifecycle, test aggiuntivi dal barrel. Nessuna modifica al runtime o alle firme. Config, comandi e tipi relativi restano alla tranche 03; tema/provider e risorse alla 04.
- Baseline test della tranche precedente: 203 file / 1456 test verdi, sul commit di partenza di questa sessione.

- Inventario export → test (tutti in `packages/spread-sheets-designer/test/`):

| Export            | Test                                                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GC                | public-lifecycle.test.ts (identità namespace, installazione)                                                                                             |
| Spread            | public-lifecycle.test.ts (stesso namespace, constructor Workbook)                                                                                        |
| Data              | public-lifecycle.test.ts (identità con GC.Data)                                                                                                          |
| Pivot             | public-lifecycle.test.ts (identità con GC.Pivot)                                                                                                         |
| Designer          | public-lifecycle.test.ts (constructor/host, workbook, dati, inizializzazione, file e destroy); task127-destroy.test.ts; task129-designer-cleanup.test.ts |
| findControl       | public-lifecycle.test.ts (host per id/elemento, assenza, destroy)                                                                                        |
| getActiveDesigner | public-lifecycle.test.ts (ultima istanza e clearing)                                                                                                     |
| installDesigner   | public-lifecycle.test.ts (installazione sul core e fallback)                                                                                             |
| Events            | public-lifecycle.test.ts (init, open e new, deduplicazione/unbind)                                                                                       |

- README: esempio prima/dopo per default → named import, possesso del workbook, risoluzione dell'istanza attiva, callback shared bus e teardown; API file con comportamento reale e distinzione delle operazioni interattive. Esempi di istanza e chiamate esercitati nei test.
- Verifica artefatto: JSDoc presente sulle dichiarazioni Designer, findControl, getActiveDesigner, installDesigner, Events (e classe interna dei nomi evento); per GC/Spread/Data/Pivot il bundler non trasferisce i commenti dei re-export del core. Eccezione e richiesta al supervisore registrate, nessun cambio di tipo.
- Primo gate: build/typecheck verdi, test 203 file preesistenti verdi + 3/4 casi nuovi; errore ambiente jsdom senza File.text (TypeError nel payload FileLoaded). Adattamento locale al nuovo test con FileReader reale, autorizzato B9 e già usato dai test esistenti. Retry mirato 4/4 verde, nessuna asserzione cambiata.

- Verifiche finali sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer`, `npm run typecheck -w @sheetsmith/spread-sheets-designer`, `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4` (204 file / 1460 test verdi, da 203 / 1456, +1 file e +4 test), `npm run lint`. Warning noti per direttive moduli UI in build e canvas jsdom nei test, nessun errore di gate.
- `npm run coverage:api` prima/dopo exit 0, identici conteggi: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%). Report tracciato invariato.
- File toccati: 9 (3 sorgenti solo JSDoc, 1 README, 1 nuovo test, 4 registri). Righe dei file maggiori rimasti: Designer resources.ts 3640, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1574 (classe API già eccezione, +101 righe solo commenti), names-generated.ts 1465, insert-shape-aspect.ts 194, context-menu-registry-data.ts 144, designer-registry.ts 134. Test nuovo 108 righe; barrel 97 e install.ts 77.
- Neutralità: grep dei nomi vietati su README Designer e quattro registri docs3 zero; zero nei campi testuali dei tre manifest. Scansione testi pubblici tracciati (README, CHANGELOG, docs, SKILL esclusi quelli operativi): 55 file con occorrenze, 2 nel perimetro (README risorse EN/IT da trattare nelle tranche 05/06) e 53 fuori. Nei file tecnici esclusi del perimetro (TS/TSX/JS/MJS/CJS/JSON e AGENTS locali, esclusi dist/cache/moduli): 223 file con occorrenze. Nessuna modifica fuori perimetro.
- Prossima tranche: 03 — ribbon, configurazione, comandi, tipi delle liste e formati.

### Tranche 03 — esito

- [x] Documentati ribbon, configurazione, comandi, tipi delle liste e formati; coperti gli export dal barrel e aggiunto esempio di personalizzazione al README. Nuovi testi in italiano, patch documentale senza modifiche al contratto; ripasso dei testi pregressi programmato prima della chiusura di STD-11.
- Baseline: commit e18edfd0, 204 file / 1460 test verdi nella tranche precedente.

- JSDoc in italiano per 23 export, tutti corredati di esempio; completate anche le descrizioni delle chiamate d'istanza di config e dispatch. Verifica delle entry dei tipi ESM/CJS generate: 23/23 commenti con esempio presenti, build ripetuta dopo la rimozione del commento inglese duplicato su activeRibbonTab. Su 11 sorgenti modificati, il confronto AST TypeScript stampato senza commenti prima/dopo è identico.
- README: titolo secondo l'ultima risposta del supervisore, esempio di configurazione ribbon e callback che scrive nel workbook, regole di merge e caso SBAGLIATO/CORRETTO, tabella delle API di questa tranche. Il riordino e la traduzione integrale del README sono previsti nel completamento/ripasso.
- Inventario export → test (tutti in `packages/spread-sheets-designer/test/`):

| Export                  | Test                                                              |
| ----------------------- | ----------------------------------------------------------------- |
| DefaultConfig           | public-config.test.ts (default invariati); config.test.ts         |
| ToolBarModeConfig       | public-config.test.ts (setConfig e scheda attiva); config.test.ts |
| CommandNames            | public-config.test.ts (lookup e riferimento al comando standard)  |
| CommandType             | public-config.test.ts (tipo button nella mappa)                   |
| IActivationKey          | public-config.test.ts (configurazione della scorciatoia)          |
| ICommand                | public-config.test.ts (callback di esecuzione e stato)            |
| CommandState            | public-config.test.ts (stato del comando custom)                  |
| CommandMap              | public-config.test.ts (mappa personalizzata e fallback)           |
| ICommandGroup           | public-config.test.ts (riferimenti ai comandi standard e custom)  |
| IButtonGroup            | public-config.test.ts (gruppo della scheda custom)                |
| IRibbonPanel            | public-config.test.ts (id e struttura scheda)                     |
| IRibbonPanelConfig      | public-config.test.ts (pannelli e altezza)                        |
| ISidePanel              | public-config.test.ts (configurazione pannello per template)      |
| IDesignerConfig         | public-config.test.ts (costruttore, merge e sostituzione)         |
| IListItemData           | public-config.test.ts (voce e valore numerico)                    |
| IListSubItemData        | public-config.test.ts (voci annidate items)                       |
| IListGroupItemData      | public-config.test.ts (children del dropdown)                     |
| IColorGroup             | public-config.test.ts (expectTypeOf + typecheck)                  |
| IconType                | public-config.test.ts (expectTypeOf + typecheck)                  |
| RuleType                | public-config.test.ts (expectTypeOf + typecheck)                  |
| FileType                | public-config.test.ts (mapping e namespace)                       |
| IRegistry               | public-config.test.ts (expectTypeOf + typecheck)                  |
| IDesignerCommandContext | public-config.test.ts (callback che scrive nel workbook)          |

- Neutralità: zero occorrenze dei nomi vietati nel README Designer e nei 4 registri; zero nei campi testuali dei 3 manifest. Scansione dei testi pubblici tracciati: 55 file con occorrenze, 2 nel perimetro (README risorse EN/IT, tranche 05/06) e 53 fuori. File tecnici esclusi con occorrenze nel perimetro: 223. Nessun intervento fuori perimetro.

- Verifiche sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer`, `npm run typecheck -w @sheetsmith/spread-sheets-designer`, `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4 test/public-config.test.ts` (1 file, 4 test), `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4` (204 file / 1460 test baseline → 205 file / 1464 test, durata 260 s), `npm run lint`. Avvisi preesistenti sulle direttive dei moduli in build e canvas jsdom nei test, nessun fallimento.
- `npm run coverage:api` prima/dopo exit 0 e conteggi identici: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%); report tracciato immutato.
- File: 17 (11 sorgenti solo documentazione, 1 README, 1 test nuovo, 4 registri). Righe dei file maggiori rimasti (wc -l): Designer resources.ts 3640; risorse IT resources.ts 3399; styles.css 1642; designer.ts 1610; names-generated.ts 1471; insert-shape-aspect.ts 194; context-menu-registry-data.ts 144; designer-registry.ts 134; types/command.ts 124 (solo commenti oltre soglia, eccezione B11.5); NumberTab.tsx 123; CommandControl.tsx 119. Test nuovo 96 righe.
- Prossima tranche: 04 — tema, risorse, provider/context/hook e completamento README.

### Tranche 04 — esito

- Documentazione originale italiana dei 12 export residui (tema, risorse, context/provider/hook), con esempi; anche i metodi d'istanza per il tema sono documentati in italiano. JSDoc con esempio 12/12 verificati nelle dichiarazioni ESM e CJS generate. Il confronto AST TypeScript stampato senza commenti è identico per tutti i 9 sorgenti modificati; nessuna modifica a firme, runtime o dipendenze.
- README del Designer integralmente in italiano, secondo la struttura e il tono dei tre riferimenti aziendali: caratteristiche, installazione e peer, quick start, contratti non ovvi, esempi, catalogo dei 59 export, migrazione, sviluppo e agenti AI. Documentati alias core, script tag autosufficiente, precedenza ConfigProvider del consumer → tema imperativo → default Ant Design, ruolo distinto di ITheme, merge/localizzazione e assenza di aggiornamento automatico degli editor esistenti, responsabilità sul lifecycle del provider. Prima/dopo per gli allineamenti già integrati (named import, peer, tema/UI, wrapper FC con accesso tramite callback/hook); nessun nuovo breaking.
- Inventario export → test (tutti in `packages/spread-sheets-designer/test/`):

| Export                      | Test                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| DesignerConfigProviderTheme | public-resources-types.test.ts (compatibilità strutturale e firma); designer-config-provider-theme.test.ts (tema, precedenza, reset) |
| ITheme                      | public-resources-types.test.ts (firme e chiavi); designer-config-provider-theme.test.ts (merge, copia e reset)                       |
| ThemeTokens                 | designer-config-provider-theme.test.ts (override CSS e reset di tutte le chiavi); public-resources-types.test.ts                     |
| englishResources            | public-resources-types.test.ts (catalogo inglese invariato); resources.test.ts                                                       |
| getResources                | public-resources-types.test.ts (risorse condivise e override); resources.test.ts                                                     |
| setResources                | public-resources-types.test.ts (merge ricorsivo, array sostituiti, chiavi omesse conservate); resources.test.ts                      |
| DesignerContext             | designer-provider.test.ts (scope annidato)                                                                                           |
| DesignerProvider            | designer-provider.test.ts (montaggio, nesting e ownership in StrictMode)                                                             |
| DesignerProviderProps       | public-resources-types.test.ts (contratto props via expectTypeOf e typecheck); designer-provider.test.ts                             |
| useDesignerControls         | designer-provider.test.ts (scope, scrittura reale sul workbook, nessuna sottoscrizione, throw); public-resources-types.test.ts       |
| DesignerControls            | public-resources-types.test.ts (tipo restituito, accesso workbook senza destroy); designer-provider.test.ts                          |
| useDesignerVersion          | designer-provider.test.ts (revisione UI, sottoscrizione e cleanup, throw); public-resources-types.test.ts                            |

- Totale cumulativo inventario Designer: 59/59 export (15 + 9 + 23 + 12). Restano il ripasso JSDoc pregressi della tranche 07 e i due pacchetti di lingua.
- Neutralità: zero occorrenze dei nomi vietati nel README Designer e nei quattro registri, zero nei campi testuali dei tre manifest. Scansione dei testi pubblici tracciati: 55 file con occorrenze, 2 nel perimetro (README risorse EN/IT da trattare nelle tranche 05/06), 53 fuori; 223 file tecnici esclusi con occorrenze nel perimetro. Nessun intervento fuori perimetro.
- Baseline 205 file / 1464 test (commit 39932ab2). Test mirati 1 file / 2 test verdi; suite Designer completa 206 file / 1466 test verdi (+1 file, +2 test; 271,10 s). Nessun test precedente modificato.
- Verifiche sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer`, `npm run typecheck -w @sheetsmith/spread-sheets-designer`, `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4 test/public-resources-types.test.ts`, `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`, `npm run lint`. Avvisi preesistenti sulle direttive dei moduli UI in build e canvas jsdom nei test.
- `npm run coverage:api` prima/dopo exit 0 e conteggi invariati: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%); report tracciato invariato.
- File toccati: 15 (9 sorgenti solo JSDoc, 1 README, 1 test nuovo, 4 registri). Maggiori file sorgente rimasti (wc -l): Designer resources.ts 3642, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1618, names-generated.ts 1471, insert-shape-aspect.ts 194, context-menu-registry-data.ts 144, designer-registry.ts 134, types/command.ts 124, NumberTab.tsx 123, CommandControl.tsx 119, category-functions.ts 112, localize-format-input.ts 111, resolve.ts 110 (sopra soglia per i soli commenti aggiunti, eccezione B11.5).
- Prossima tranche: 05 — Risorse Designer EN.

### Tranche 05 — esito

- JSDoc originale in italiano, con esempio, per l'unico export pubblico `resources`. Presente in entrambe le entry dei tipi ESM/CJS generate. Solo 8 righe di commento aggiunte al barrel: nessuna modifica di firma, runtime, manifest o dipendenze.
- README italiano nello stile dei tre riferimenti aziendali: setup con alias dei peer, esempio minimo, registrazione condivisa, identità del catalogo, ordine di caricamento e comportamento dello script tag, distinzione tra merge e sostituzione. Prima/dopo: il named export e il side effect restano uguali; nessun breaking.
- Inventario export → test (in `packages/spread-sheets-designer-resources-en/test/`):

| Export    | Test                                                                                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| resources | resources.test.ts (etichette Home e store condiviso); public-resources.test.ts (identità, ripristino etichetta al primo import e conservazione risorsa custom) |

- Baseline (commit 71de5a80) 1 file / 2 test verdi → finale 2 file / 3 test verdi (+1 file, +1 caso). Nessun test precedente modificato.
- Verifiche sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer-resources-en`, `npm run typecheck -w @sheetsmith/spread-sheets-designer-resources-en`, `npm test -w @sheetsmith/spread-sheets-designer-resources-en -- --maxWorkers=4`, `npm run lint`.
- `npm run coverage:api` prima/dopo exit 0, identici conteggi: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%). Report tracciato invariato.
- Neutralità: zero occorrenze dei nomi vietati nei README EN e Designer, nei registri docs3 e nei campi testuali dei tre manifest. Scansione dei testi pubblici tracciati: 54 file con occorrenze, 1 nel perimetro (README risorse IT, tranche 06), 53 fuori. File tecnici esclusi con occorrenze nel perimetro: 224 (incluso il nuovo test). Nessun intervento fuori perimetro.
- File toccati: 6 (1 sorgente solo JSDoc, 1 README, 1 nuovo test, 3 registri). Righe dei sorgenti EN: browser.ts 25, main.ts 23; nessuna nuova eccezione B11.5. Maggiori file rimasti nel perimetro (wc -l): Designer resources.ts 3642; risorse IT resources.ts 3399; styles.css 1642; designer.ts 1618; names-generated.ts 1471; insert-shape-aspect.ts 194.
- Prossima tranche: 06 — Risorse Designer IT.

### Tranche 06 — esito

- JSDoc originale italiano con esempio per entrambi gli export pubblici, verificato nelle entry dei tipi ESM e CJS generate (2/2). Confronto AST TypeScript senza commenti identico prima/dopo per i due sorgenti modificati: nessuna modifica al catalogo, firme, runtime, manifest o dipendenze.
- README italiano nello stile dei tre riferimenti aziendali: setup con alias del Designer e del core, nessun alias per il pacchetto IT, esempio minimo, identità dei due named export, ordine di caricamento (ESM, CommonJS, script tag), registrazione e personalizzazione. Prima/dopo invariato, nessun breaking.
- Inventario export → test (in `packages/spread-sheets-designer-resources-it/test/`):

| Export           | Test                                                                                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| resources        | resources.test.ts (identità e registrazione); public-resources.test.ts (primo import, fusione nel catalogo condiviso)                                                                  |
| italianResources | resources.test.ts (identità, chiavi, traduzioni e segnaposto); task122-coverage.test.ts; task149-it-keys.test.ts; public-resources.test.ts (identità ed etichette mostrate nel README) |

- Baseline (commit 4baf0e8e) 3 file / 125 test verdi → finale 4 file / 126 test verdi (+1 file, +1 test). Nessun caso preesistente modificato.
- Verifiche sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer-resources-it`, `npm run typecheck -w @sheetsmith/spread-sheets-designer-resources-it`, `npm test -w @sheetsmith/spread-sheets-designer-resources-it -- --maxWorkers=4`, `npm run lint`.
- `npm run coverage:api` prima/dopo exit 0, conteggi invariati: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%). Report tracciato invariato.
- Neutralità: zero occorrenze dei nomi vietati nei tre README, nei registri docs3 e nei campi testuali dei tre manifest. Scansione dei testi pubblici tracciati: 53 file con occorrenze, tutti fuori perimetro; 225 file tecnici esclusi con occorrenze nel perimetro (incluso il nuovo test). Nessuna modifica fuori perimetro.
- File toccati: 7 (2 sorgenti solo JSDoc, 1 README, 1 nuovo test, 3 registri). Righe dei sorgenti IT: resources.ts 3399, browser.ts 29, main.ts 25; nessuna nuova eccezione B11.5. Maggiori file nel perimetro (wc -l): Designer resources.ts 3642, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1618, names-generated.ts 1471, insert-shape-aspect.ts 194.
- Inventario cumulativo: 59 export Designer, 1 EN, 2 IT, tutti coperti; ripasso JSDoc pregressi ancora da eseguire.
- Prossima tranche: 07 — ripasso JSDoc e README già in inglese, prima di chiudere STD-11.

### Tranche 07 — esito (2026-12-05)

- Applicate le decisioni del supervisore 23:00, 23:20, 23:40 e 23:50: ripassati i JSDoc inglesi delle tranche 01/02 in italiano, con tag tipizzati sui parametri, ritorni e condizioni di errore e con esempi anche per tipi, enum e funzioni del registro. Le due firme di ciascun overload riportano i rispettivi tipi delle callback.
- Riletti i tre README aziendali di riferimento e confrontati i tre README del perimetro, già in italiano e conformi per titolo, struttura, esempi e catalogo dalla tranche 04–06. Nessun ulteriore intervento necessario.
- Verifica AST TypeScript senza commenti: identica prima/dopo in tutti i 7 sorgenti modificati. Nessuna firma o istruzione runtime modificata, nessun test toccato. Inventario verificato: 59/59 export Designer con descrizione ed esempio (4 commentati sul barrel), 1/1 EN e 2/2 IT già verificati. Nelle dichiarazioni ESM/CJS del Designer tutti i 20 simboli ripassati di competenza locale riportano JSDoc con esempio; resta l'eccezione già registrata per i 4 re-export esterni del core.
- Baseline (commit 0d65497b): Designer 206 file / 1466 test verdi dalla tranche 04; finale 206 file / 1466 test verdi (298,40 s). I pacchetti risorse non sono stati modificati (EN 2 file / 3 test; IT 4 file / 126 test, suite verificate nelle tranche 05/06).
- Verifiche sequenziali tutte exit 0: `npm run build -w @sheetsmith/spread-sheets-designer`, `npm run typecheck -w @sheetsmith/spread-sheets-designer`, `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`, `npm run lint`. Avvisi preesistenti sulle direttive moduli UI in build e canvas jsdom nei test. `npm run coverage:api` prima/dopo exit 0 e conteggi identici: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%); report tracciato invariato.
- Neutralità: zero occorrenze dei nomi vietati nei tre README, registri docs3 e campi testuali dei tre manifest; 53 file di testo pubblico con occorrenze, tutti fuori perimetro; 225 file tecnici esclusi con occorrenze nel perimetro. Nessuna modifica fuori perimetro.
- File: 10 (7 sorgenti solo documentazione, 3 registri). Maggiori file nel perimetro (wc -l): Designer resources.ts 3642, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1620, names-generated.ts 1475, insert-shape-aspect.ts 194, designer-registry.ts 154, context-menu-registry-data.ts 144, types/command.ts 124, NumberTab.tsx 123, CommandControl.tsx 119, category-functions.ts 112, types/dialog.ts 111 (nuova eccezione B11.5), localize-format-input.ts 111, resolve.ts 110.
- **STD-11 concluso [x]** sui tre pacchetti: 62/62 export inventariati, documentati e coperti, README completi, nessun nuovo breaking. Semver della tranche: patch documentale.
- Prossima sessione: AGT-02 — skill dei consumatori del Designer.

## AGT-02

- [x] Designer — tranche 08: skill consumer (2026-12-05).
- [x] Risorse EN — tranche 09: skill consumer (2026-12-05).
- [x] Risorse IT — tranche 10: skill consumer (2026-12-05).
      Baseline 23aa9311: 4 file / 126 test dalla tranche 06, pack 8 file / 1.235.972 byte.
      Perimetro: skill italiana, riferimento nel README e sola aggiunta di `skills` a `files`; esempi verificati con TypeScript, nessuna modifica a sorgenti o test.

### Tranche 08 — esito

- Pubblicata la skill `skills/spread-sheets-designer/SKILL.md` (frontmatter inglese, corpo italiano, cinque Failure Mode con Wrong/Correct nello stile di tofu). Copre installazione e peer, istanza e ownership, tema e precedenza dei token, config/ribbon/comandi, dialoghi, file JSON e add-on I/O, provider/hook e localizzazione. README aggiornato con il percorso effettivo. Unica modifica al manifest: aggiunta di `skills` a `files`. Nessun export, sorgente, dipendenza, configurazione o test modificato; semver patch documentale, nessuna migrazione.
- Verifica esempi: estratti i 7 blocchi TS/TSX corretti in un file temporaneo del workspace, compilati contro il barrel npm e le dichiarazioni generate, con `tsc --ignoreConfig --noEmit --strict --skipLibCheck --esModuleInterop --target ES2022 --module ESNext --moduleResolution Bundler --jsx react-jsx` (exit 0; fixture rimossa). I contratti illustrati sono inoltre esercitati dai test preesistenti `public-lifecycle.test.ts`, `public-config.test.ts`, `public-dialogs.test.ts`, `designer-provider.test.ts`, `designer-config-provider-theme.test.ts`, `public-resources-types.test.ts`, `task108-backstage-file.test.ts`. Nessuna modifica al ledger dei test.
- Pack prima/dopo (`npm pack --dry-run --json -w @sheetsmith/spread-sheets-designer`, entrambi exit 0): 11 → 12 file; 10.859.187 → 10.868.114 byte non compressi. Unica aggiunta `skills/spread-sheets-designer/SKILL.md` (8.802 byte); nessuna rimozione. Uniche altre differenze nei metadati dei file pubblicati: README +111 byte e manifest +14 byte; liste, dimensioni e mode di tutti gli altri file identici (bundle ESM/CJS/IIFE, tipi, CSS, licenza).
- Gate sequenziali: `npm run build -w @sheetsmith/spread-sheets-designer` e `npm run typecheck -w @sheetsmith/spread-sheets-designer` exit 0; primo `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4` exit 1 (205/206 file, 1465/1466 test; timeout di 5000 ms per `ribbon-theme-controls-antd.test.ts`, «retains the custom style actions and footer command payloads»; nessuna asserzione fallita). Ripetizione integrale senza modifiche: exit 0, 206 file / 1466 test (266,82 s), identici alla baseline d590f448. `npm run lint` exit 0. Warning preesistenti sulle direttive dei moduli UI e canvas jsdom.
- Neutralità: zero occorrenze dei nomi vietati nella nuova skill, nei tre README, nei registri e nei campi testuali dei tre manifest; 53 file di testo pubblico con occorrenze nel clone, tutti fuori perimetro (supervisore). File tecnici esclusi invariati (225 con occorrenze nella rilevazione precedente).
- File toccati: 5 (skill, README, manifest, 2 registri). Skill 244 righe (documentazione, non sorgente); maggiori sorgenti rimasti invariati (wc -l): Designer resources.ts 3642, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1620, names-generated.ts 1475, insert-shape-aspect.ts 194, designer-registry.ts 154.
- Prossima sessione: AGT-02 — skill Risorse EN.

### Tranche 09 — esito

- Pubblicata la skill `skills/spread-sheets-designer-resources-en/SKILL.md` (frontmatter inglese, corpo italiano, tre Failure Mode con Wrong/Correct nello stile di tofu). Copre installazione e peer condivisi, named export e side effect, ordine di caricamento prima del mount anche in React, nuova registrazione esplicita, merge e precedenza delle risorse nel namespace in inizializzazione, personalizzazioni senza mutare il catalogo e script tag. README aggiornato con il percorso effettivo della skill. Unica modifica del manifest: aggiunta di `skills` a `files`. Nessuna modifica a sorgenti, export, dipendenze, configurazioni o test; semver patch documentale, nessuna migrazione.
- Esempi verificati: estratti i quattro blocchi TS corretti in file temporanei del workspace, compilati contro i barrel npm del Designer e delle risorse EN con `tsc --ignoreConfig --noEmit --strict --skipLibCheck --esModuleInterop --target ES2022 --module ESNext --moduleResolution Bundler` (exit 0, fixture rimosse). I test preesistenti `resources.test.ts` e `public-resources.test.ts` del pacchetto EN esercitano etichette, identità del catalogo e registrazione con conservazione delle risorse aggiuntive; `public-resources-types.test.ts` del Designer copre il contratto di merge. Nessuna modifica al ledger dei test.
- Pack prima/dopo (`npm pack --dry-run --json -w @sheetsmith/spread-sheets-designer-resources-en`, entrambi exit 0): 8 → 9 file; 385.160 → 389.851 byte non compressi. Unica aggiunta `skills/spread-sheets-designer-resources-en/SKILL.md` (4.550 byte), nessuna rimozione; README +127 byte, manifest +14 byte. Tutti gli altri percorsi, dimensioni e mode identici (bundle ESM/CJS/script-tag, tipi e licenza).
- Gate sequenziali tutti exit 0: `npm run build -w @sheetsmith/spread-sheets-designer-resources-en`, `npm run typecheck -w @sheetsmith/spread-sheets-designer-resources-en`, `npm test -w @sheetsmith/spread-sheets-designer-resources-en -- --maxWorkers=4` (baseline 11fa1438, 2 file / 3 test → finale 2 file / 3 test, 7,31 s), `npm run lint`.
- Neutralità: zero occorrenze dei nomi vietati nei testi pubblici e nei campi testuali dei manifest del perimetro; nel clone 53 file di testo pubblico e 16 manifest con occorrenze, tutti fuori perimetro (supervisore). File tecnici esclusi nel perimetro invariati: 225 con occorrenze.
- File toccati: 5 (skill, README, manifest, 2 registri). Skill 128 righe (documentazione, non sorgente); maggiori sorgenti del perimetro invariati (wc -l): Designer resources.ts 3642, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1620, names-generated.ts 1475, insert-shape-aspect.ts 194, designer-registry.ts 154.
- Prossima sessione: AGT-02 — skill Risorse IT.

### Tranche 10 — esito

- Pubblicata la skill `skills/spread-sheets-designer-resources-it/SKILL.md` (frontmatter inglese, corpo italiano, tre Failure Mode con Wrong/Correct nello stile di tofu). Copre setup e peer condivisi, identità dei due named export, registrazione prima del mount anche con React, nuova registrazione esplicita, merge e precedenza delle risorse del namespace, personalizzazioni con conservazione dei segnaposto e ordine degli script tag. README aggiornato con il percorso effettivo. Unica modifica del manifest: aggiunta di `skills` a `files`; nessuna modifica a sorgenti, export, dipendenze, configurazioni o test. Semver patch documentale, nessuna migrazione.
- Esempi verificati: estratti i quattro blocchi TS corretti in file temporanei del workspace e compilati contro i barrel npm del Designer e delle risorse IT con `tsc --ignoreConfig --noEmit --strict --skipLibCheck --esModuleInterop --target ES2022 --module ESNext --moduleResolution Bundler` (exit 0, fixture rimosse). I test preesistenti `resources.test.ts`, `public-resources.test.ts`, `task122-coverage.test.ts`, `task149-it-keys.test.ts` verificano gli export, le etichette, la registrazione, i segnaposto e le chiavi; `public-resources-types.test.ts` del Designer verifica il merge. Nessuna modifica al ledger dei test.
- Pack prima/dopo (`npm pack --dry-run --json -w @sheetsmith/spread-sheets-designer-resources-it`, entrambi exit 0): 8 → 9 file; 1.235.972 → 1.241.226 byte non compressi. Unica aggiunta `skills/spread-sheets-designer-resources-it/SKILL.md` (5.113 byte), nessuna rimozione; README +127 byte, manifest +14 byte. Tutti gli altri percorsi, dimensioni e mode identici (bundle ESM/CJS/script-tag, tipi e licenza).
- Gate sequenziali tutti exit 0: `npm run build -w @sheetsmith/spread-sheets-designer-resources-it`, `npm run typecheck -w @sheetsmith/spread-sheets-designer-resources-it`, `npm test -w @sheetsmith/spread-sheets-designer-resources-it -- --maxWorkers=4` (baseline 23aa9311: 4 file / 126 test → finale 4 file / 126 test, 8,79 s), `npm run lint`.
- Neutralità: zero occorrenze dei nomi vietati nei testi pubblici e nei campi testuali dei tre manifest del perimetro. Nel clone 53 file di testo pubblico e 16 manifest con occorrenze, tutti fuori perimetro (supervisore); 225 file tecnici esclusi nel perimetro (222 file non manifest e 3 manifest con riferimenti tecnici autorizzati).
- File toccati: 5 (skill, README, manifest, 2 registri). Skill 135 righe (documentazione, non sorgente). Maggiori sorgenti del perimetro invariati (wc -l): Designer resources.ts 3642, risorse IT resources.ts 3399, styles.css 1642, designer.ts 1620, names-generated.ts 1475, insert-shape-aspect.ts 194, designer-registry.ts 154.
- **AGT-02 concluso [x]**: tutte e tre le skill consumer presenti nei rispettivi tarball, esempi compilati e suite dei workspace verdi. STD-11 già concluso con 62/62 export inventariati, documentati e coperti. Restano al supervisore soltanto le verifiche di integrazione e le richieste fuori perimetro già registrate.

## Richieste al supervisore

- Nessuna nuova richiesta bloccante. Verifica globale di neutralità da completare sul ramo di integrazione a cura del supervisore.
- Core (fuori perimetro): verificare che le dichiarazioni canoniche di GC, Spread, Data e Pivot portino il JSDoc originale nell’artefatto del core; l’aggregazione Designer non conserva i commenti sui re-export esterni. Nessuna modifica al contratto richiesto.

STATO: TRACCIA COMPLETATA
