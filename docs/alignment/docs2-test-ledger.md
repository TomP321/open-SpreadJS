# Registro test — docs2

## STD-11 — spread-sheets-react

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-react/test/public-exports.test.tsx` (B11.4):
  - `accepts exported prop types and delivers the model event through the typed callback`: verifica prop esplicite dal barrel su workbook/sheet/column effettivi e nome/valore dell'evento dopo il comando editCell.
  - `distinguishes an absent provider, an empty provider and a live host in the exported context`: verifica undefined fuori dal provider, null senza host, identità workbook condivisa tra hook e context, null e distruzione dopo unmount.

## STD-11 — spread-sheets-designer-react

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-designer-react/test/public-exports.test.tsx` (B11.4):
  - `exposes the typed host and distinguishes absent, empty and live Designer contexts`: usa esplicitamente DesignerProp e DesignerProviderProps dal barrel, verifica inoltro del config e delle opzioni al costruttore, dimensioni e classe CSS, identità del control ricevuto da callback, hook e context, undefined fuori dal provider, null senza host e dopo unmount, distruzione dell'istanza. Come nelle suite preesistenti, il controllo sottostante è simulato per isolare il contratto React.

## STD-11 — spread-sheets-io

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-io/test/public-entry.test.ts` (B11.4): importa il package ESM pubblicato nel workspace e il peer tipizzato, senza cast né installazione manuale.
  - `round trips $extension through the published ESM side-effect entry` (3 casi: XLSX, SSJSON, CSV): namespace privo di export, Blob con MIME atteso, tipo di payload della callback e round-trip di stringa e numero.
  - `opens a named %s file using the public workbook methods` (2 casi: SJS da save, XLSX da export): Blob SJS ZIP, routing tramite estensione del File, payload callback e valore ricaricato.
  - `reports an unsupported import option through the error callback`: codice e messaggio NotImplemented per `frozenColumnsAsRowHeaders`.

## STD-11 — spread-sheets-charts

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-charts/test/public-entry.test.ts` (B11.4):
  - `creates and removes a chart through the typed core after importing the public add-in`: importa le entry ESM pubbliche, verifica il namespace vuoto, il grafico creato sui dati dell'esempio (nome, tipo, posizione, larghezza), recupero e lista della collection, rifiuto del nome duplicato e rimozione effettiva.

## STD-11 — spread-sheets-ganttsheet

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-ganttsheet/test/public-entry.test.ts` (B11.4):
  - `binds project tasks to a Gantt tab through the public package entry`: importa le entry ESM pubbliche, verifica il namespace vuoto, creazione del Gantt tab e assenza di righe/colonne prima del binding, caricamento di una vista tipizzata con due task, riepilogo alla riga 0, nomi e durate nel progetto e nella griglia. Le dimensioni della griglia esistono a runtime ma non sono dichiarate sul tipo GanttSheet; il nuovo test usa narrowing esplicito senza cast e conserva tutte le asserzioni.

## STD-11 — spread-sheets-barcode (ripresa autorizzata)

- Nessun test preesistente modificato. In conformità alla risposta 2026-12-04 14:25, il difetto dei riferimenti a cella è documentato nel README e in docs2-status.md, senza asserire il comportamento errato come atteso.
- Aggiunto `packages/spread-sheets-barcode/test/public-entry.test.ts` (B11.4):
  - `exposes only a side-effect entry and evaluates the README literal formulas`: importa il package ESM pubblico e il peer tipizzato, verifica namespace vuoto, payload, tipo e record di QRCode e Code128, testo visualizzato vuoto.
  - `evaluates %s with a literal payload through the public entry` (9 casi): EAN13, EAN8, Codabar, Code39, Code93, GS1_128, Code49, PDF417, DataMatrix; verifica nome, tipo del record, stringa, symbology e flag barcode. Per Code49 verifica il record, non una codifica conforme.
  - `rejects an unsupported Codabar literal payload`: `#VALUE!` per il letterale HELLO.

## STD-11 — spread-sheets-languagepackages

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-languagepackages/test/public-entry.test.ts` (B11.4):
  - `exposes a side-effect-only entry and localizes formulas through the typed core`: importa le entry ESM pubbliche, verifica namespace vuoto e nessuna attivazione automatica, seleziona l'italiano e valuta la formula dell'esempio README (SOMMA, punto e virgola, virgola decimale), controlla il valore 2.5 e la visualizzazione localizzata, verifica che il nome non registrato non cambi la lingua attiva e che il reset con stringa vuota ripristini la formula in inglese preservando il valore.

## STD-11 — spread-sheets-pdf

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-pdf/test/public-entry.test.ts` (B11.4):
  - `exports a populated sheet to a PDF Blob through the public package entry`: entry ESM pubblica senza export, esempio README con dati, Blob effettivo, MIME, header PDF 1.7, titolo, numero di pagine e EOF.
  - `reports an invalid sheet index to the error callback`: indice fuori intervallo con codice 2 e messaggio, rifiuto di un'eventuale callback di successo.
  - `configures a shared PDF font fallback and rejects missing font faces`: impostazione fallback, rifiuto di registrazione senza facce e reset. Nella prima esecuzione, il solo nuovo caso falliva per un refuso nella regex del messaggio (virgolette intorno a "font"); renderla esatta e più specifica (nomi delle quattro facce) conserva e rafforza l'asserzione, senza alcun cambio di comportamento atteso o dei test preesistenti.

## STD-11 — spread-sheets-print

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-print/test/public-entry.test.ts` (B11.4):
  - `configures and paginates the README sheet through the public package entry`: entry ESM pubblica senza export, esempio README con dati effettivi, applicazione delle impostazioni PrintInfo, verifica del break e dei due rettangoli di pagina esatti; rimozione del break e ricalcolo a una pagina.
  - `rejects an invalid sheet index before starting the print pipeline`: verifica che la stampa di un indice fuori intervallo lanci sincronicamente il diagnostico previsto.

## STD-11 — spread-sheets-resources-it

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-resources-it/test/public-entry.test.ts` (B11.4):
  - `registers Italian resources on import and exposes the five public exports`: entry ESM pubblica, cinque export esatti, chiavi e dati, conservazione della cultura registrata, attivazione automatica della lingua calc ma non della cultura UI, esempio README con valore e formula localizzata, reset della lingua con formula canonica e UI invariata, registrazione esplicita ripetibile. Test verde alla prima esecuzione.

## STD-11 — spread-sheets-shapes

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-shapes/test/public-entry.test.ts` (B11.4):
  - `creates, edits and removes the README shape through the typed public package entry`: entry ESM pubblica senza export, nome, tipo, posizione e dimensioni della forma, testo aggiornato, nuova larghezza, lookup per nome e rimozione.
  - `requires unique names and maintains worksheet stacking order`: errore per nome duplicato, lista iniziale e successivo spostamento con `zIndex(name, index)`, svuotamento della collection e assenza di lookup.

## STD-11 — spread-sheets-slicers

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-slicers/test/public-entry.test.ts` (B11.4):
  - `creates a table slicer and filters worksheet rows through the typed public entry`: entry ESM pubblica senza export, esempio README con tabella dati, caption e larghezza aggiornate, lookup per nome e filtro per sorgente/colonna; valori distinti, filtro e reset con verifica delle righe effettivamente visibili, rimozione.
  - `binds pivot item and timeline slicers to an existing pivot and rejects missing sources`: costruttori effettivi, campi associati, filtro della collection per nome del pivot, diagnostici per sorgente tabella/pivot assente, svuotamento della collection.

## STD-11 — spread-sheets-tablesheet

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-tablesheet/test/public-entry.test.ts` (B11.4):
  - `binds, sorts and filters a TableSheet through the typed public entry`: entry ESM senza export, creazione tab e binding della vista dell'esempio README, lookup e conteggio tab, record iniziali, ordinamento discendente con query, filtro e reset con valori e conteggi effettivi, rimozione del tab. `View.getRowData` esiste nel runtime ma non è nel tipo pubblico: narrowing esplicito dopo il primo typecheck, nessuna asserzione rimossa.

## STD-11 — spread-sheets-pivot-addon (ripresa autorizzata)

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-pivot-addon/test/public-entry.test.ts` (B11.4, risposta supervisore 16:00):
  - `summarizes and refreshes sales using the actual pivot content range`: entry ESM pubblica senza export, creazione pivot su tabella Sales, campo riga e aggregazione somma; verifica range page null e content (1,4,4,2) con ancora (0,4), riga vuota riservata, griglia aggregata prima/dopo refresh e rimozione. Comportamento verificato manualmente prima della scrittura del test nuovo; nessun adattamento dei test preesistenti.

## STD-11 — spread-sheets-reportsheet-addon (ripresa autorizzata)

- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-reportsheet-addon/test/public-entry.test.ts` (B11.4, risposta supervisore 16:00):
  - `expands a fetched table and generates report pages through the public package entry`: entry ESM pubblica senza export, creazione report e template con dati caricati, range e valori espansi, generazione fuori modalità paginata vuota, due pagine con range e valori effettivi, nomi/dimensioni/contenuti dei fogli generati. Confronto dei conteggi fogli e tab con quelli pre-generazione, ripristino della pagina selezionata. Comportamento verificato manualmente prima della scrittura del test nuovo; nessun adattamento dei test preesistenti.
