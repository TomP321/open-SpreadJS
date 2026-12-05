# Import/export — istruzioni per chi modifica I/O

Leggi [AGENTS.md](../../../AGENTS.md), [CLAUDE.md](../../../CLAUDE.md)
e le decisioni in [ALIGNMENT-PLAN.md](../../../docs/ALIGNMENT-PLAN.md).
I contratti dei formati si ricavano da specifiche pubbliche e API pubbliche,
mai dall'implementazione ufficiale.

## Mappa del codice

- `main.ts`, `install.ts`, `browser.ts`: installazione sul Workbook host,
  opzioni, callback, import/export e open/save. Lo stato del file importato
  è associato al workbook via WeakMap.
- `xlsx-read.ts`, `xlsx-write.ts`, `xlsx-write-rows.ts`,
  `xlsx-write-package.ts`, `xlsx-view.ts`: conversione tra JSON modello
  e parti OOXML. `styles.ts`, `style-*.ts`, `features.ts`,
  `feature-*.ts`, `drawings.ts`, `drawing-*.ts`, `chart-*.ts`:
  conversioni specializzate.
- `sjs.ts`, `sjs-nodes.ts`, `sjs-styles.ts`, `csv.ts`: altri formati.
- `xml.ts`, `xml-*.ts`, `zip.ts`, `common.ts`: parser, coordinate,
  relazioni e struttura del pacchetto.
- `encryption.ts`, `compound.ts`: gestione dei file OOXML protetti.

## Playbook per una feature di formato

1. Identifica JSON del modello, parte del formato, opzioni e percorso
   import/export. Estendi entrambi i versi quando pertinenti; riusa il
   layer esistente senza includere una seconda copia del core.
2. Preserva parti sconosciute conservate nell'archivio, relazioni, stili,
   formule e metadati non modificati. Evita perdita silenziosa di dati;
   mantieni il protocollo di errore/warning e delle callback.
3. Rispetta coordinate, date seriali Excel, rappresentazione dei valori e
   gestione sparsa delle celle; non convertire il motore dei formati a dayjs.
4. Tratta ogni file in ingresso come non fidato: mantieni controlli su
   dimensioni, percorsi, relazioni e pacchetti protetti; non dereferenziare
   link esterni né aggirare la validazione.
5. Aggiungi round-trip e casi limite in `../test/` (es. `xlsx.test.ts`,
   `sjs.test.ts`, `plugin.test.ts`, `xml.test.ts`, `encryption.test.ts`,
   test specifici di formule, disegni o CSV). Verifica anche l'esito sul
   workbook host, non solo la struttura del file prodotto.

Dalla radice: `npm test -w @sheetsmith/spread-sheets-io -- --maxWorkers=4`
e gate comuni sequenziali. Nessun cambiamento delle soglie o degli oracle.
