---
name: spread-sheets-pivot-addon
description: Use when integrating Sheetsmith pivot tables, installing the pivot add-in with its core peer, summarizing data by source fields, reading pivot output ranges, refreshing source data or troubleshooting pivot layout and browser load order.
---

# Tabelle pivot

Un add-on opzionale per riepilogare i dati di un foglio con tabelle pivot. Le tabelle, i campi, i
filtri e il motore di aggregazione sono già implementati nel core.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-pivot-addon@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-pivot-addon esistente>@npm:@sheetsmith/spread-sheets-pivot-addon@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-pivot-addon`, sostituendo il relativo segnaposto.

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

L’import verifica il costruttore `Workbook` ma non installa un motore separato e non modifica le
pivot già esistenti. Puoi ripeterlo senza effetti aggiuntivi.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import con l’alias installato
(e il nome dell’add-on se hai installato anche il suo alias).

Per gli script tag, carica il core (`dist/<file-prefix>.sheets.all.min.js`)
prima dell’add-on (`dist/<file-prefix>.pivot.pivottables.min.js`) dai rispettivi
pacchetti installati. Sostituisci `<file-prefix>` con il prefisso effettivo.
Se manca il globale `GC` l’entry browser lancia un errore; se manca
il costruttore Workbook emette un avviso.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                                   | Che cosa fa                    | Note                                                               |
| -------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------ |
| `sheet.pivotTables.add(name, source, row, col, layout, style)` | Crea una pivot                 | Sorgente: tabella per nome o intervallo; ancora con indici da zero |
| `pivot.add(sourceField, caption, fieldType, subtotalType?)`    | Aggiunge un campo              | Intestazione, etichetta, ruolo e aggregazione opzionale            |
| `GC.Spread.Pivot.PivotTableLayoutType` / `PivotTableFieldType` | Configura layout e ruolo       | Es. `compact`, `rowField`, `valueField`                            |
| `GC.Pivot.SubtotalType`                                        | Sceglie l’aggregazione         | Es. `sum`                                                          |
| `pivot.getRange()`                                             | Legge gli intervalli effettivi | Filtri pagina e contenuto; controlla `null`                        |
| `pivot.refresh()`                                              | Ricostruisce il riepilogo      | A partire dalla sorgente                                           |
| `sheet.pivotTables.get(name)`, `all()`, `remove(name)`         | Cerca, elenca o rimuove pivot  | Collezione del foglio                                              |

## Esempio TypeScript

Riepiloga le vendite per regione, modifica un valore della sorgente e aggiorna il riepilogo.
L’esempio non richiede un host DOM; per visualizzare il foglio passa un elemento HTML al
costruttore.

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pivot-addon';

const { Pivot } = GC.Spread;
const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Region', 'Amount'],
    ['East', 10],
    ['West', 20],
    ['East', 5],
  ]);
  sheet.tables.add('Sales', 0, 0, 4, 2);
  const pivot = sheet.pivotTables.add(
    'RegionalTotals',
    'Sales',
    0,
    4,
    Pivot.PivotTableLayoutType.compact,
    'Medium2',
  );
  pivot.add('Region', 'Region', Pivot.PivotTableFieldType.rowField);
  pivot.add(
    'Amount',
    'Sum of Amount',
    Pivot.PivotTableFieldType.valueField,
    GC.Pivot.SubtotalType.sum,
  );

  const content = pivot.getRange().content;
  if (!content) throw new Error('Pivot content is unavailable');
  console.log(sheet.getValue(content.row + 1, content.col + 1)); // 15 (East)
  sheet.setValue(1, 1, 40);
  pivot.refresh();
  const refreshed = pivot.getRange().content;
  if (!refreshed) throw new Error('Pivot content is unavailable');
  console.log(sheet.getValue(refreshed.row + 1, refreshed.col + 1)); // 45 (East)
  sheet.pivotTables.remove('RegionalTotals');
} finally {
  workbook.destroy();
}
```

Per visualizzare il workbook, mantienilo vivo finché è in uso e distruggilo
quando smonti la vista.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Crea la pivot quando la sorgente è popolata; modifica o
aggiorna il riepilogo in risposta a un’azione dell’utente anziché durante il render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## Failure Mode: importare le classi pivot dall’add-on

I tipi di campo e layout sono nel namespace del core.

**Wrong:**

```ts
import { Pivot } from '@sheetsmith/spread-sheets-pivot-addon';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pivot-addon';
const { Pivot } = GC.Spread;
```

## Failure Mode: supporre che il contenuto inizi all’ancora

Nei frammenti seguenti usa `sheet` e `pivot` dell’esempio prima della rimozione. Leggi le coordinate
effettive del contenuto per ottenere le intestazioni o il riepilogo.

**Wrong:**

```ts
const header = sheet.getValue(0, 4); // Non è l’intestazione in E2
```

**Correct:**

```ts
const content = pivot.getRange().content;
if (content) {
  const header = sheet.getValue(content.row, content.col);
  console.log(header);
}
```

## Failure Mode: leggere i totali in cache dopo aver modificato la sorgente

Aggiorna esplicitamente la pivot prima di leggere i totali e usa l’intervallo corrente.

**Wrong:**

```ts
sheet.setValue(1, 1, 40);
// Si presume erroneamente che i totali includano già la modifica.
```

**Correct:**

```ts
sheet.setValue(1, 1, 40);
pivot.refresh();
const content = pivot.getRange().content;
if (content) {
  console.log(sheet.getValue(content.row + 1, content.col + 1)); // 45 (East)
}
```

## Altri contratti e limiti

- Usa le intestazioni delle colonne della sorgente come identificativi dei campi, non i numeri di
  colonna o le nuove etichette. Mantieni separati sorgente e area del riepilogo per non
  sovrascrivere i dati. I nomi delle pivot devono essere distinti nello stesso foglio.
- L’ancora richiesta non coincide necessariamente con l’angolo in alto a sinistra del riepilogo: con
  ancora E1 (riga 0, colonna 4) e senza campi pagina, viene riservata una riga sopra il contenuto.
  L’esempio scrive le intestazioni in E2:F2, il contenuto in E2:F5 e `getRange().page` vale `null`.
- Usa `pivot.getRange().content` per leggere il contenuto (controlla che non sia nullo). Dopo aver
  modificato la sorgente chiama `refresh()` per ricostruire cache e riepilogo; rileggi l’intervallo
  se l’operazione può averne cambiato la forma.

Per i formati distribuiti, gli script tag e la migrazione degli import,
vedi il `README.md` del pacchetto.
