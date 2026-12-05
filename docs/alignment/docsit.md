# Traccia docsit — ripasso documentazione italiana

Ramo `align/docsit`, base `ff18c3dd`. Ripresa del 2026-12-04: STD-11 / AGT-02
già integrati per i pacchetti assegnati; solo forma e lingua, API e test invariati.
Decisioni vincolanti: piano B11 e risposte del supervisore del 04/12, ore 23:30,
23:40 e 23:50 (lette prima delle modifiche). Riferimenti di stile: README di tofu,
bento e guacamole; JSDoc, skill e AGENTS locali di tofu.

## Tranche

- [x] STD-11 docsit root, app ed esempi — unificare README di root in italiano
      (titolo Sheetsmith, nessuna copia inglese, nessuna GIF); tradurre e riallineare
      i cinque README di app/esempi già presenti. Aggiornare gli esempi d'uso e le
      note obsolete alla realtà degli script e delle API integrate; nessun cambio al codice.
  - Esito: README principale in italiano, titolo Sheetsmith, eliminato README.it.md,
    nessuna copia inglese o GIF; preservate le informazioni storiche e distinte
    dalle misure attuali. Catalogo aggiornato a 19 pacchetti; peer/alias coerenti,
    migrazione import nominati e wrapper funzionali, Designer Ant Design e limiti
    I/O già integrati. Quattro README degli esempi e README del gate drop-in
    tradotti e confrontati con i riferimenti aziendali; corretti i gap storici
    ormai risolti e gli scenari documentati, senza cambiare il gate.
  - Build/typecheck (exit 0, seriali) per `sheetsmith-example-{script-tag-umd,vite-core,vite-react,vite-designer}`:
    `npm run build -w <ws> --if-present`, `npm run typecheck -w <ws> --if-present`.
    Warning non bloccanti relativi alle direttive `use client` di Ant Design nella build Vite.
    `@sheetsmith/dropin-check` non ha script build/typecheck; nessuno dei cinque
    workspace privati ha uno script test (`npm test -w <ws> --if-present -- --maxWorkers=4`, exit 0, non applicabile).
  - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: prima e dopo 4 file / 255 test
    passati, exit 0. `npm run lint`: exit 0. Nessun test toccato; nessun server avviato.
  - `npm pack --dry-run --json -w <ws>`: stessi identici insiemi di percorsi prima/dopo
    per i cinque workspace privati (script-tag 5/5, core 6/6, React 7/7, Designer 6/6,
    drop-in 55/55); nessun pacchetto pubblicabile modificato. `git diff --check`: pulito.
  - File di codice più grandi, invariati (wc -l): `apps/dropin-check/scripts/dropin-check.mjs`
    860, fixture `templates/{h-vite-addons,z-official-addons}/src/main.ts` 118 ciascuna.
    README più grandi: root 432 righe, drop-in 159. La tranche è solo documentale;
    nessuna divisione di sorgenti richiesta.
- [x] STD-11 / AGT-02 docsit wrapper React e compat — README, skill, JSDoc e commenti dei generatori.
  - Esito: i tre README seguono lo stile di tofu/bento/guacamole, in italiano;
    titoli con suffisso del pacchetto, installazione e peer, quick start, contratti,
    catalogo API, migrazione prima/dopo, sviluppo e indicazioni per agenti AI.
    Le due skill mantengono il frontmatter in inglese e le sezioni Failure Mode
    con Wrong/Correct; corpo e commenti dei wrapper in italiano. Alias e percorsi CSS
    coerenti con gli esempi integrati. Nessun cambio di API, comportamento o test.
  - Le quattro definizioni JSDoc delle prop erano nel barrel, non nel generatore.
    Tradotte nel barrel e rese riproducibili nel generatore; rigenerata isolatamente
    la sola documentazione sulle firme già versionate (il comando completo rigenera
    anche il core, fuori perimetro). Output della rigenerazione isolata identico al
    file aggiornato; AST senza commenti identico alla base in tutti i 30 file lib
    modificati. Dettaglio e motivazione in `docsit-exceptions.md`.
  - Verifiche seriali: `npm run build -w <ws>`, `npm run typecheck -w <ws>`,
    `npm test -w <ws> -- --maxWorkers=4` per i tre workspace (exit 0);
    `npm run lint` (exit 0). Conteggi prima/dopo: `@sheetsmith/spread-sheets-react`
    4 file / 14 test, `@sheetsmith/spread-sheets-designer-react` 5 file / 11 test,
    `@sheetsmith/compat` 4 file / 255 test, tutti passati e invariati
    (totale 13 file / 280 test). Nessun test toccato; nessun server avviato.
  - Compilati anche 7 esempi TSX completi di README/skill (3 React, 4 Designer React)
    con le opzioni TypeScript dei rispettivi workspace, risolvendo gli alias e
    includendo i tipi CSS di Vite (exit 0, senza file di test aggiunti).
  - `npm pack --dry-run --json -w <ws>`: identici insiemi di percorsi prima/dopo
    (React 9/9, Designer React 10/10, compat privato 19/19), skill incluse;
    `git diff --check` pulito.
  - File più grandi (wc -l): dati generati `compat/api-inventory.json` 71132,
    `compat/test/enum-facts.json` 3163, `spread-sheets-react/lib/props.ts` 182
    (firme generate, eccezione); test invariati `consumer-theme.test.tsx` 129 e
    `lifecycle.test.tsx` 118. Codice non generato: `compat/scripts/inventory.ts`
    96, `spread-sheets-react/lib/WorkbookController.tsx` 87.
    README più grandi: Designer React 202, React 180.
- [x] STD-11 / AGT-02 docsit I/O — README, skill e commenti originali del modulo
      (2077 righe di sorgente lib); solo forma e lingua.
  - Esito: README italiano con struttura aziendale (installazione, peer, quick
    start, contratti, limiti, catalogo dei metodi, migrazione prima/dopo, sviluppo
    e agenti AI). Un solo alias del core per applicazione, sia per l'import del
    workbook sia per la registrazione I/O; skill con frontmatter inglese e corpo
    italiano, Failure Mode Wrong/Correct. JSDoc e commenti originali tradotti,
    inclusi quelli di bench e finalize; nessun cambiamento al codice/API/test.
    AST senza commenti identico per tutti i 39 file TypeScript modificati.
  - Verifiche seriali (exit 0): `npm run build -w @sheetsmith/spread-sheets-io`,
    `npm run typecheck -w @sheetsmith/spread-sheets-io`,
    `npm test -w @sheetsmith/spread-sheets-io -- --maxWorkers=4`,
    `npm test -w @sheetsmith/compat -- --maxWorkers=4`, `npm run lint`.
    Conteggi prima/dopo identici: I/O 11 file / 61 test e compat 4 file / 255 test
    (totale 15 file / 316 test), tutti passati. Nessun test toccato.
  - Compilati 7 esempi corretti di README/skill con i tipi e le opzioni del
    workspace, sostituendo il segnaposto dell'alias con il peer reale e fornendo
    il contesto dei frammenti (exit 0, nessun file aggiunto).
    `npm pack --dry-run --json -w @sheetsmith/spread-sheets-io`: identici
    insiemi di percorsi (11/11), README e skill inclusi; `git diff --check` pulito.
  - File di codice più grandi (wc -l), invariati: `lib/install.ts` 106
    (eccezione B11.5 preesistente, confermata in `docsit-exceptions.md`),
    `lib/xlsx-write.ts` 98, `lib/xlsx-write-rows.ts` 97, `lib/xlsx-read.ts` 93.
    I test più grandi, intatti, sono `task115-xlsx.test.ts` 235 e
    `task115-drawings.test.ts` 216. README 205 righe, skill 174.
- [x] STD-11 / AGT-02 docsit add-on (gruppo 1/2): barcode, charts, ganttsheet,
      languagepackages, pdf, pivot-addon.
  - Esito: sei README in italiano con titoli per suffisso, caratteristiche,
    installazione, peer, quick start, contratti e limiti, catalogo API,
    migrazione prima/dopo, formati distribuiti, sviluppo e agenti AI. Sei skill
    con frontmatter inglese, corpo italiano e tre Failure Mode Wrong/Correct
    ciascuna. Chiarito l'uso coerente dell'unico alias del core e la distinzione
    fra la registrazione delle formule barcode e gli add-on di sola verifica
    del core. Tradotti JSDoc e commenti originali, anche dei finalize.
    AST senza commenti identico in tutti i 24 file TypeScript modificati;
    nessun cambio di API, comportamento, configurazioni o test.
  - Verifiche seriali: `npm run build -w <ws>`, `npm run typecheck -w <ws>`,
    `npm test -w <ws> -- --maxWorkers=4` per i sei workspace (exit 0);
    `npm test -w @sheetsmith/compat -- --maxWorkers=4` e `npm run lint`
    (exit 0). Conteggi prima/dopo invariati: barcode 3 file / 17 test,
    charts 2 / 5, ganttsheet 2 / 5, languagepackages 2 / 5, pdf 2 / 7,
    pivot-addon 2 / 5, compat 4 / 255 (totale 17 file / 299 test passati).
  - Compilati 36 frammenti TypeScript corretti (quick start, migrazione,
    Failure Mode) di README e skill con le opzioni dei rispettivi workspace,
    sostituendo il segnaposto dell'alias con il pacchetto core locale e
    fornendo il contesto dei frammenti (exit 0, nessun file aggiunto).
    `npm pack --dry-run --json -w <ws>`: stessi insiemi di percorsi per
    tutti e sei i pacchetti (10/10 ciascuno), README e skill inclusi.
    `git diff --check` pulito. Nessun test toccato e nessun server avviato.
  - File più grandi (wc -l): tra i sorgenti, `lib/install.ts` 28 righe per
    barcode, charts, ganttsheet, languagepackages e pdf; `lib/browser.ts`
    23 righe per tutti e sei. Test invariati: `languagepackages/test/addon.test.ts`
    133, `pivot-addon/test/addon.test.ts` 118, `charts/test/addon.test.ts`
    112, `barcode/test/addon.test.ts` 111, `pdf/test/addon.test.ts` 106.
    Documentazione più estesa: Gantt README 187 righe, skill 185.
    Nessuna nuova eccezione STD-07/B11.5.
- [x] STD-11 / AGT-02 docsit add-on (gruppo 2/2): print, reportsheet-addon,
      resources-it, shapes, slicers, tablesheet.
  - Esito: sei README in italiano, con titoli per suffisso, caratteristiche,
    installazione e peer, quick start, contratti e limiti, catalogo API,
    migrazione prima/dopo, formati distribuiti, sviluppo e agenti AI.
    Sei skill con frontmatter inglese, corpo italiano e tre Failure Mode
    Wrong/Correct ciascuna. Chiariti l'uso dell'unico alias del core,
    gli indici di pagina/riga, le sorgenti dati e la distinzione fra
    registrazione delle risorse italiane, cultura UI e lingua delle formule.
    JSDoc e commenti originali tradotti, anche nei finalize; il generatore
    delle dichiarazioni di resources-it emette gli stessi tipi con JSDoc
    italiani. AST senza commenti identico per tutti i 24 file TypeScript
    modificati, incluse le dichiarazioni del template. Nessun cambiamento
    a codice eseguibile, API, configurazioni o test.
  - Verifiche seriali: `npm run build -w <ws>`, `npm run typecheck -w <ws>`,
    `npm test -w <ws> -- --maxWorkers=4` per i sei workspace (exit 0);
    `npm test -w @sheetsmith/compat -- --maxWorkers=4` e `npm run lint`
    (exit 0). Conteggi prima/dopo identici: print 2 file / 6 test,
    reportsheet-addon 2 / 5, resources-it 2 / 7, shapes 2 / 6, slicers 2 / 6,
    tablesheet 2 / 5, compat 4 / 255 (totale 16 file / 290 test passati).
  - Compilati 36 frammenti TypeScript corretti di README e skill (quick start,
    migrazioni e Failure Mode) con le opzioni dei rispettivi workspace,
    usando il peer locale al posto del segnaposto e il contesto dei
    frammenti (exit 0, nessun file aggiunto).
    `npm pack --dry-run --json -w <ws>`: stessi insiemi di percorsi prima/dopo
    per ciascun pacchetto (resources-it 9/9, gli altri 10/10), README e skill
    inclusi. `git diff --check` pulito. Nessun test toccato, nessun server
    avviato.
  - File più grandi (wc -l): codice `resources-it/lib/register.ts` 89,
    `reportsheet-addon/lib/install.ts` 30, `print/lib/install.ts` 29.
    Test invariati: `resources-it/test/resources-it.test.ts` 120,
    `slicers/test/addon.test.ts` e `print/test/addon.test.ts` 116 ciascuno,
    `shapes/test/addon.test.ts` 110. Documentazione più estesa: skill
    TableSheet 181 righe, README TableSheet 172.
    Nessuna nuova eccezione STD-07/B11.5.

## Richieste al supervisore

Nessuna aperta.

STATO: TRACCIA COMPLETATA
