---
name: spread-sheets
description: Use when integrating the Sheetsmith spreadsheet core in a browser app or headless calculation workflow — workbook lifecycle, cell values and formulas, batch updates, JSON persistence, add-ons and the React wrapper.
---

# Sheetsmith — motore del foglio di calcolo

## Installazione e ciclo di vita

`npm install @sheetsmith/spread-sheets`. Il core non richiede React, Ant Design
né altre peer dependencies. Usa gli import per nome: `import { GC } from '@sheetsmith/spread-sheets'`
oppure un import del namespace. Non c'è un default export. Con ESM/CJS importa
dall'entry point del pacchetto, non dai moduli interni. La build per script tag
espone `window.GC`.

Per visualizzare il workbook, importa uno dei temi CSS inclusi (con un bundler che
supporta gli import CSS, ad esempio Vite con i tipi `vite/client`) e assegna al
contenitore larghezza e altezza diverse da zero (ad esempio 100% e 400px).
Crea un solo workbook per contenitore quando il DOM è disponibile; chiama
`destroy()` quando rimuovi il contenitore.

```ts
import { GC } from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

export function mountSheet(host: HTMLElement) {
  const workbook = new GC.Spread.Sheets.Workbook(host);
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 3);
  sheet.setFormula(0, 1, '=A1+2'); // B1 vale 5
  return () => workbook.destroy();
}
```

Se ti serve solo il motore di calcolo, usa `new GC.Spread.Sheets.Workbook()`
senza passare il contenitore: in questo caso non serve disegnare sul DOM.

## API principali

- `Workbook`: raccolta dei fogli, eventi, gestori dei comandi e di undo/redo,
  persistenza in JSON.
- `Worksheet`: accedi al foglio con `getSheet(index)` o `getActiveSheet()` del
  workbook, poi leggi e modifica celle, formule, layout, selezioni e binding dei dati.
- `getCell(row, col)` / `getRange(row, col, rowCount, colCount)`: restituiscono un
  `CellRange` collegato al foglio. `Range` descrive solo un rettangolo di coordinate.
- `Style` e `LineBorder`: usa `sheet.setStyle` per applicare la formattazione esplicita;
  leggi lo stile risolto con `getActualStyle`, senza assumere che `getStyle`
  restituisca uno stile completo e diverso da `null`.
- `GC.Data` gestisce tabelle e viste; `GC.Pivot` (anche `GC.Spread.Pivot`) raccoglie
  le API delle tabelle pivot. Usa gli enum al posto di valori numerici impliciti.
- Per gli eventi del workbook e del foglio usa `bind` e `unbind` con lo stesso
  riferimento alla funzione. Usa `workbook.commandManager().execute` per i comandi
  annullabili supportati: i setter diretti del modello non sostituiscono lo storico dei comandi.

## Failure Mode: inserire il testo di una formula come valore

`setValue` memorizza il testo, non una formula. Gli indici partono da zero e si
riferiscono al viewport, salvo che tu specifichi un'altra area del foglio:
A1 corrisponde a `(0, 0)`, non a `(1, 1)`.

**Wrong:**

```ts
sheet.setValue(0, 1, '=A1+2');
```

**Correct:**

```ts
import { GC } from '@sheetsmith/spread-sheets';

export function updateTotal(sheet: GC.Spread.Sheets.Worksheet) {
  sheet.setValue(0, 0, 3);
  sheet.setFormula(0, 1, '=A1+2');
  return sheet.getValue(0, 1); // 5, non il testo della formula
}
```

## Failure Mode: sospendere il rendering senza garantirne la ripresa

Un'eccezione durante l'aggiornamento può lasciare il rendering sospeso;
sospendere il solo rendering non raggruppa i ricalcoli delle formule.

**Wrong:**

```ts
workbook.suspendPaint();
sheet.setArray(0, 0, [[10], [20], [30]]);
workbook.resumePaint(); // eseguito solo se non ci sono errori
```

**Correct:**

Abbina ogni sospensione alla relativa ripresa, anche in caso di errore.
Leggi i risultati dopo aver riattivato il motore di calcolo. Raggruppa solo
le modifiche alle celle necessarie: non materializzare tutto il foglio virtuale.

```ts
import { GC } from '@sheetsmith/spread-sheets';

export function writeRows(workbook: GC.Spread.Sheets.Workbook) {
  const sheet = workbook.getActiveSheet();
  workbook.suspendPaint();
  try {
    workbook.suspendCalcService();
    try {
      sheet.setArray(0, 0, [[10], [20], [30]]);
      sheet.setFormula(0, 1, '=SUM(A1:A3)');
    } finally {
      workbook.resumeCalcService();
    }
  } finally {
    workbook.resumePaint();
  }
  return sheet.getValue(0, 1); // 60
}
```

## Persistenza e pacchetti aggiuntivi

Il JSON del core rappresenta lo stato del workbook, non un file XLSX.
Attendi il completamento del ripristino prima di leggere i fogli e recupera
nuovamente i riferimenti ai fogli dopo `fromJSON`.

```ts
import { GC } from '@sheetsmith/spread-sheets';

export async function restoreCopy(source: GC.Spread.Sheets.Workbook) {
  const target = new GC.Spread.Sheets.Workbook();
  try {
    await target.fromJSON(source.toJSON());
    return target.getActiveSheet().getValue(0, 0);
  } finally {
    target.destroy();
  }
}
```

## Failure Mode: caricare un'altra istanza del core o dimenticare un add-on

I metodi per importare/esportare file non sono disponibili con il solo core.
La presenza del tipo di cella per i barcode non implica che le relative formule
siano già registrate.

**Wrong:**

```ts
import { GC } from '@sheetsmith/spread-sheets';
// Manca l'import dell'add-on I/O.
workbook.import(file, () => workbook.refresh(), console.error, {
  fileType: GC.Spread.Sheets.FileType.excel,
});
```

**Correct:**

Installa e importa per side effect il relativo pacchetto
`@sheetsmith/spread-sheets-io` o `@sheetsmith/spread-sheets-barcode`.
Questi pacchetti risolvono il core tramite il nome della peer dependency
dichiarata. Se il nome è diverso da quello usato nei tuoi import del core,
soddisfa la peer con un alias npm in `dependencies` (ad esempio
`"<nome peer del core>": "npm:@sheetsmith/spread-sheets@^<versione>"`).
Assicurati che il bundler risolva entrambi i nomi allo stesso entry point
installato del core, non a due istanze separate. I pacchetti corrispondono
per suffisso: ad esempio il pacchetto I/O di riferimento con suffisso
`/spread-sheets-io` corrisponde a `@sheetsmith/spread-sheets-io`. La stessa
regola vale per gli altri add-on e per il wrapper React. Se usi gli script
tag, carica prima il core.

```ts
import { GC } from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets-io';

export function importExcel(workbook: GC.Spread.Sheets.Workbook, file: File) {
  workbook.import(file, () => workbook.refresh(), console.error, {
    fileType: GC.Spread.Sheets.FileType.excel,
  });
}
```

```ts
import { GC } from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets-barcode';

export function writeBarcode(sheet: GC.Spread.Sheets.Worksheet) {
  sheet.setFormula(0, 0, '=BC_CODE39("ABC123")');
}
```

Il supporto I/O per XLSX, CSV e SSJSON è parziale: gestisci i callback di errore
e non dare per scontato che tutti i formati, le opzioni e le API avanzate siano
implementati.

## Utilizzo con React

Il core è indipendente dal framework. Con React, usa il pacchetto separato
`@sheetsmith/spread-sheets-react` (peer: React/React DOM >=18.3.1,
Ant Design ^6.7.2, dayjs ^1.11.23 e il core condiviso). Non istanziare il
wrapper con `new SpreadSheets(props)` e non creare un secondo workbook nel
suo contenitore. Usa il callback di inizializzazione del wrapper oppure
`SpreadSheetsProvider` con un solo `SpreadSheets` e chiama `useSpreadSheets()`
nei componenti discendenti. L'hook lancia un errore fuori dal provider e
restituisce `null` prima dell'inizializzazione e dopo lo smontaggio.
Le modifiche alle celle vanno gestite nel workbook, non nello stato React.

```tsx
import {
  SpreadSheets,
  SpreadSheetsProvider,
  Worksheet,
  useSpreadSheets,
} from '@sheetsmith/spread-sheets-react';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

function RefreshButton() {
  const workbook = useSpreadSheets();
  return (
    <button disabled={!workbook} onClick={() => workbook?.refresh()}>
      Aggiorna
    </button>
  );
}

export function Spreadsheet() {
  return (
    <SpreadSheetsProvider>
      <SpreadSheets hostStyle={{ width: '100%', height: 400 }}>
        <Worksheet name="Data" />
      </SpreadSheets>
      <RefreshButton />
    </SpreadSheetsProvider>
  );
}
```
