---
name: spread-sheets-io
description: Use when adding XLSX, SSJSON, CSV or SJS file import and export to a Sheetsmith workbook, choosing format options, or handling file I/O callbacks and format limitations.
---

# Integrare l'I/O dei file

## Setup

Installa l'add-on e il core peer sotto l'alias usato dall'add-on. Sostituisci
`<spread-sheets esistente>` con il nome completo del pacchetto di riferimento
avente lo stesso suffisso.

```sh
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets" @sheetsmith/spread-sheets-io
```

Se usi già un alias per I/O, puoi installare
`"<spread-sheets-io esistente>@npm:@sheetsmith/spread-sheets-io"` invece del nome
diretto. Sostituisci i segnaposto e usa gli alias installati in tutti i tuoi import.

Usa la stessa istanza del core in tutta l'applicazione. L'add-on I/O non ha
export propri: importalo per i suoi effetti collaterali prima di usare i metodi
per i file. Registra i metodi sul prototipo di Workbook del peer. Non importare
l'installer interno né usare una seconda copia del core. Con script tag nel
browser, carica prima il core, poi `<file-prefix>.sheets.io.umd.js`. Sostituisci
`<file-prefix>` con il prefisso effettivo del file installato in `dist/` o
`styles/`: i nomi dei file corrispondono a quelli di riferimento.

## API e scelta del formato

Tutti e quattro i metodi appartengono al Workbook in `GC.Spread.Sheets` e
restituiscono void, non un file o una Promise.

| Metodo                                  | Uso                                                                                                                |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `import(file, success, error, options)` | Carica XLSX (default), SSJSON o CSV; passa il `FileType` corrispondente. CSV sostituisce i dati del foglio attivo. |
| `export(success, error, options)`       | Genera un Blob XLSX, SSJSON o CSV.                                                                                 |
| `open(file, success, error, options)`   | Carica SJS o delega all'import Excel per file .xlsx/.xltx/.xlsm/.xltm.                                             |
| `save(success, error, options)`         | Genera il Blob di un archivio SJS.                                                                                 |

Usa `FileType.excel`, `FileType.ssjson` o `FileType.csv` per import/export.
La callback di successo di import riceve un oggetto vuoto per XLSX e la
stringa `'file loaded'` per CSV e SSJSON. Quella di open riceve un oggetto vuoto.
Export/save ricevono il Blob generato. La callback di errore può ricevere un
oggetto con `errorCode` ed `errorMessage`, non necessariamente un'istanza di Error.
L'export CSV e SSJSON può completarsi in modo sincrono. Attendi la callback,
anche se non ti serve il risultato; mantieni il workbook attivo fino al termine.

## Esempio TypeScript: round trip XLSX

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-io';

const { Workbook, FileType } = GC.Spread.Sheets;

export async function roundTrip(): Promise<unknown> {
  const source = new Workbook();
  const target = new Workbook();
  try {
    source.getActiveSheet().setValue(0, 0, 'Relazione trimestrale');
    const blob = await new Promise<Blob>((resolve, reject) =>
      source.export(resolve, reject, { fileType: FileType.excel }),
    );
    const file = new File([blob], 'report.xlsx');
    await new Promise<void>((resolve, reject) =>
      target.import(file, () => resolve(), reject, {
        fileType: FileType.excel,
      }),
    );
    return target.getActiveSheet().getValue(0, 0); // Relazione trimestrale
  } finally {
    source.destroy();
    target.destroy();
  }
}
```

L'esempio usa workbook headless. In React importa I/O una sola volta all'avvio
dell'applicazione e usalo sul workbook attivo ottenuto dall'inizializzatore del
wrapper oppure da `useSpreadSheets` all'interno del provider (controlla che
non sia null). Non distruggere un workbook gestito dal wrapper. L'importazione
di un workbook sostituisce i dati del modello: se devi conservare i dati
correnti, importa in un workbook separato.

## Failure Mode: trattare export come un valore di ritorno asincrono

**Wrong:**

```ts
// Il risultato è void, anche usando await.
const blob = await workbook.export();
```

**Correct:**

```ts
function exportExcel(workbook: GC.Spread.Sheets.Workbook): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) =>
    workbook.export(resolve, reject, { fileType: FileType.excel }),
  );
}
```

Attendi questa Promise prima di usare il Blob. Nella UI gestisci il rifiuto
della Promise e aggiorna l'interfaccia solo per un workbook ancora montato.

## Failure Mode: passare un CSV all'importatore XLSX predefinito

**Wrong:**

```ts
workbook.import(csvFile, onSuccess, onError);
```

**Correct:**

```ts
function importCsv(
  workbook: GC.Spread.Sheets.Workbook,
  csvFile: File,
): Promise<void> {
  return new Promise<void>((resolve, reject) =>
    workbook.import(csvFile, () => resolve(), reject, {
      fileType: FileType.csv,
    }),
  );
}
```

L'import CSV usa il foglio attivo. Selezionalo prima di importare; specifica i
delimitatori o la codifica se necessario. CSV esporta il testo visualizzato,
non gli stili, le formule o più fogli del workbook.

## Failure Mode: usare export/import per SJS

**Wrong:**

```ts
// Un nome file con estensione .sjs non cambia il formato XLSX di default di export.
workbook.export((blob) => download(blob, 'report.sjs'), onError);
```

**Correct:**

```ts
async function copySjs(
  source: GC.Spread.Sheets.Workbook,
  target: GC.Spread.Sheets.Workbook,
): Promise<void> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    source.save(resolve, reject),
  );
  await new Promise<void>((resolve, reject) =>
    target.open(new File([blob], 'report.sjs'), () => resolve(), reject),
  );
}
```

Per SJS usa save/open. Per Excel usa import/export con `FileType.excel`, oppure
open con un nome file Excel.

## Limiti noti

- XLSX supporta valori, formule, stili e funzionalità comuni dei fogli, con
  copertura parziale per funzionalità avanzate e varianti protette da password.
  I content type con macro e template non implicano il supporto per
  l'esecuzione di macro.
- SSJSON usa la serializzazione del workbook del core: scegli consapevolmente
  `includeStyles` e `includeFormulas`. SJS supporta gli archivi di base, non
  garantisce la fedeltà completa del round trip.
- La conversione delle intestazioni bloccate in importazione,
  `saveR1C1Formula`, `incrementalLoad` e `convertSheetTableToDataTable` non
  sono implementati se abilitati. Altre funzionalità XLSX non supportate
  possono generare warning senza interrompere l'operazione.
- Verifica i dati importanti e il layout dopo import/export: una callback di
  successo da sola non garantisce la fedeltà completa al formato.

Consulta il README del pacchetto per i dettagli dei formati e la migrazione
dal default import del core all'import del namespace.
