---
name: spread-sheets-slicers
description: Use when integrating Sheetsmith table slicers, pivot item slicers or date timelines, installing the slicers add-in with its core peer, filtering table rows by distinct values, or troubleshooting missing sources and browser load order.
---

# Filtri interattivi e timeline

Add-on opzionale per slicer di tabelle e pivot, con timeline per i campi data delle pivot. Il core implementa già gli oggetti e i modelli di filtro.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-slicers@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-slicers esistente>@npm:@sheetsmith/spread-sheets-slicers@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-slicers`, sostituendo il relativo segnaposto.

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
`dist/<file-prefix>.sheets.slicers.min.js`.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                                     | Che cosa fa                                            | Note                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| `sheet.slicers.add(name, targetName, itemName, style?, type?)`   | Crea uno slicer per una sorgente e un campo esistenti  | Default: `GC.Spread.Sheets.Slicers.SlicerType.table` |
| `Slicers.SlicerType.pivotTable`, `pivotTimeline`                 | Seleziona elementi pivot o timeline di date            | Target = nome pivot                                  |
| `slicer.sourceName()`, `captionName(value?)`                     | Legge il campo associato e legge/imposta la didascalia |                                                      |
| `slicer.width(value?)`, `height(value?)`                         | Legge o aggiorna le dimensioni                         | Pixel                                                |
| `sheet.slicers.get(name)`, `all(targetName?, itemName?)`         | Ricerca per nome o elenca per sorgente/campo           | get restituisce undefined se assente                 |
| `sheet.slicers.remove(name)`, `clear()`                          | Rimuove uno slicer o svuota la collezione              |                                                      |
| `table.getSlicerData()`                                          | Accede al modello condiviso                            | Della tabella                                        |
| `data.getExclusiveData(columnName)`                              | Legge i valori distinti                                | Indici da zero                                       |
| `data.doFilter(columnName, condition)`, `doUnfilter(columnName)` | Seleziona valori o azzera il filtro                    | Per colonna                                          |

## Esempio TypeScript

Crea uno slicer per la colonna Region di una tabella. Imposta didascalia e larghezza, filtra tramite il modello condiviso, poi azzera il filtro e rimuovi lo slicer.

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-slicers';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Region', 'Amount'],
    ['East', 10],
    ['West', 20],
    ['East', 30],
  ]);
  const table = sheet.tables.add('Sales', 0, 0, 4, 2);
  const slicer = sheet.slicers.add('Regions', 'Sales', 'Region');
  slicer.captionName('Sales regions');
  slicer.width(220);

  const data = table.getSlicerData();
  const eastIndex = data.getExclusiveData('Region').indexOf('East');
  data.doFilter('Region', { exclusiveRowIndexes: [eastIndex] });
  console.log(sheet.getRowVisible(2)); // false: West
  data.doUnfilter('Region');
  console.log(sheet.getRowVisible(2)); // true
  sheet.slicers.remove('Regions');
} finally {
  workbook.destroy();
}
```

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Inizializza tabelle e slicer sul workbook esistente durante l’inizializzazione o da un evento, non ad ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## Failure Mode: importare gli slicer dall’add-on

Il namespace Slicers appartiene al core.

**Wrong:**

```ts
import { Slicers } from '@sheetsmith/spread-sheets-slicers';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-slicers';
const { Slicers } = GC.Spread.Sheets;
```

## Failure Mode: passare al filtro gli indici delle righe del foglio

Supponendo che table sia Sales dell’esempio, East compare nelle righe 1 e 3, ma il suo indice nella lista dei valori distinti è 0.

**Wrong:**

```ts
const data = table.getSlicerData();
data.doFilter('Region', { exclusiveRowIndexes: [1, 3] });
```

**Correct:**

```ts
const data = table.getSlicerData();
const eastIndex = data.getExclusiveData('Region').indexOf('East');
if (eastIndex !== -1) {
  data.doFilter('Region', { exclusiveRowIndexes: [eastIndex] });
}
data.doUnfilter('Region');
```

Ricava l’indice dalla lista corrente, senza codificarlo a mano.

## Failure Mode: collegare una timeline a una tabella ordinaria

Su un nuovo foglio, prepara dati con un campo data:

```ts
sheet.setArray(0, 0, [
  ['Region', 'Date', 'Amount'],
  ['East', new Date(2025, 0, 1), 10],
  ['West', new Date(2025, 1, 1), 20],
]);
sheet.tables.add('Sales', 0, 0, 3, 3);
```

**Wrong:**

```ts
sheet.slicers.add(
  'Dates',
  'Sales',
  'Date',
  undefined,
  Slicers.SlicerType.pivotTimeline,
);
```

**Correct:**

```ts
sheet.pivotTables.add(
  'Summary',
  'Sales',
  5,
  5,
  GC.Spread.Pivot.PivotTableLayoutType.compact,
  'Medium2',
);
const region = sheet.slicers.add(
  'Regions',
  'Summary',
  'Region',
  undefined,
  Slicers.SlicerType.pivotTable,
);
const timeline = sheet.slicers.add(
  'Dates',
  'Summary',
  'Date',
  undefined,
  Slicers.SlicerType.pivotTimeline,
);
console.log(sheet.slicers.all('Summary').length); // 2
```

La tabella Sales alimenta la pivot. Lo slicer Regions e la timeline Dates sono due elementi distinti della stessa collezione; una pivot sconosciuta causa un errore.

## Altri contratti e limiti

- Crea la tabella o pivot prima di collegare lo slicer. Il nome della sorgente è quello della tabella o pivot, non del foglio; una sorgente sconosciuta lancia un errore.
- La prima riga della tabella contiene le intestazioni. Gli slicer della stessa tabella condividono il modello di filtro, che mantiene visibili tutte le righe con i valori selezionati. Rimuovi esplicitamente il filtro quando hai finito.
- Gli indici del filtro sono quelli dei valori distinti nella lista corrente, non le coordinate delle righe del foglio.
- Una timeline richiede un campo data di una pivot; una tabella ordinaria può essere la sorgente dati della pivot, non della timeline.
- Il modello funziona senza host DOM; per controlli interattivi passa un elemento HTML montato e dimensionato al costruttore del workbook e distruggilo allo smontaggio.

Per i formati distribuiti e la migrazione degli import, vedi il `README.md`.
