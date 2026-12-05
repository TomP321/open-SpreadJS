---
name: spread-sheets-print
description: Use when integrating Sheetsmith browser printing, installing the print add-in with its core peer, configuring worksheet print settings, inspecting page geometry, inserting page breaks or troubleshooting print selection and workbook lifecycle.
---

# Stampa dei fogli

Add-on per la stampa dei fogli nel browser. Il core gestisce già le impostazioni, la suddivisione in pagine e il rendering di stampa.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-print@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-print esistente>@npm:@sheetsmith/spread-sheets-print@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-print`, sostituendo il relativo segnaposto.

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

L’add-on non espone export nominati né di default: importalo per il suo effetto
di inizializzazione. Verifica soltanto la presenza del costruttore `Workbook`,
senza registrare un motore separato o modificare il workbook. Puoi caricarlo più volte.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Se manca il costruttore Workbook emette un avviso.
Carica `dist/<file-prefix>.sheets.all.min.js` prima di
`dist/<file-prefix>.sheets.print.min.js`.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                                                  | Che cosa fa                                                                                                                | Note                                                                                                 |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `new GC.Spread.Sheets.Print.PrintInfo()`                                      | Crea impostazioni di carta, orientamento, margini, griglia, intestazione/piè di pagina, zoom, adattamento e area di stampa | I metodi senza argomenti leggono; i setter restituiscono l’istanza                                   |
| `sheet.printInfo(settings)` / `sheet.printInfo()`                             | Applica una copia delle impostazioni o legge quelle correnti                                                               | Del foglio                                                                                           |
| `sheet.setRowPageBreak(row, enabled)` / `setColumnPageBreak(column, enabled)` | Inserisce o rimuove un’interruzione manuale                                                                                | Prima della riga o colonna, indice da zero                                                           |
| `workbook.pageInfo(sheetIndex?)`                                              | Ispeziona i rettangoli delle pagine                                                                                        | Ometti l’indice per i risultati di tutti i fogli; non filtra le pagine per la stampa                 |
| `workbook.print(sheetIndex?)`                                                 | Avvia la stampa nel browser                                                                                                | Restituisce void; indice da zero, omesso = tutti i fogli visibili; indice invalido = errore sincrono |

## Esempio TypeScript

Popola un foglio, mostra la griglia e inserisci un’interruzione prima della terza riga. Puoi ispezionare i rettangoli delle pagine senza aprire la finestra di stampa.

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-print';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Item', 'Qty'],
    ['Pen', 3],
    ['Pad', 2],
    ['Ruler', 1],
  ]);
  const settings = new GC.Spread.Sheets.Print.PrintInfo();
  settings.showGridLine(true);
  sheet.printInfo(settings);
  sheet.setRowPageBreak(2, true);

  console.log(workbook.pageInfo(0));
  // { pages: [
  //   { row: 0, column: 0, rowCount: 2, columnCount: 2 },
  //   { row: 2, column: 0, rowCount: 2, columnCount: 2 },
  // ] }

  sheet.setRowPageBreak(2, false);
  console.log(workbook.pageInfo(0));
  // { pages: [
  //   { row: 0, column: 0, rowCount: 4, columnCount: 2 },
  // ] }
} finally {
  workbook.destroy();
}
```

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Avvia la stampa da un evento utente,
non durante il render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## Failure Mode: importare le classi di stampa dall’add-on

Il costruttore appartiene al core, non all’add-on.

**Wrong:**

```ts
import { PrintInfo } from '@sheetsmith/spread-sheets-print';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-print';
const settings = new GC.Spread.Sheets.Print.PrintInfo();
```

## Failure Mode: confondere numero di riga e indice

Supponendo che il foglio dell’esempio sia ancora attivo, usa indici da zero per le interruzioni, a differenza dei numeri di pagina.

**Wrong:**

```ts
sheet.setRowPageBreak(3, true); // interruzione prima della riga 4 visualizzata
```

**Correct:**

```ts
sheet.setRowPageBreak(2, true); // interruzione prima della riga 3 visualizzata
console.log(workbook.pageInfo(0));
```

## Failure Mode: usare il numero di fogli come indice di stampa

Per stampare l’ultimo foglio di un workbook attivo nel browser, usa un indice valido da zero al numero di fogli meno uno.

**Wrong:**

```ts
workbook.print(workbook.getSheetCount());
```

**Correct:**

```ts
const sheetCount = workbook.getSheetCount();
if (sheetCount > 0) {
  workbook.print(sheetCount - 1);
}
```

Non usare print() solo per ispezionare la geometria in un test senza browser.

## Altri contratti e limiti

- Margini e dimensioni personalizzate della carta sono in centesimi di pollice. Gli estremi dell’area di stampa sono inclusi, con indici a partire da zero.
- `PrintInfo.pageRange('1,3-4')` seleziona le pagine da stampare (numerazione da uno); non modifica i rettangoli restituiti da `pageInfo()`.
- Per stampare dal browser chiama `workbook.print(0)` su un workbook attivo, ad esempio da un pulsante. Il renderer disegna le pagine su canvas in un iframe nascosto e apre la finestra di stampa nativa in modo asincrono: non distruggere subito il workbook.
- Senza browser e supporto alla stampa usa `pageInfo()`. Il core espone a runtime anche `Print.WorksheetPaginator` e `Print.WorkbookPaginator`, ma non sono dichiarati nel contratto TypeScript pubblico.

Per i formati distribuiti e la migrazione degli import, vedi il `README.md`.
