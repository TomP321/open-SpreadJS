---
name: spread-sheets-charts
description: Use when integrating Sheetsmith worksheet charts, installing the charts add-in with its core peer, creating charts from cell data, managing named chart objects, or troubleshooting chart creation and browser load order.
---

# Grafici nei fogli

Un add-on opzionale per integrare i grafici nei fogli. La collezione, il modello e il rendering dei
grafici sono già nel core; il modulo mantiene disponibile il percorso di installazione separato e
verifica che il core sia presente.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-charts@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-charts esistente>@npm:@sheetsmith/spread-sheets-charts@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-charts`, sostituendo il relativo segnaposto.

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

Il modulo verifica soltanto la presenza del costruttore `Workbook`: non registra nuovi grafici e non
modifica il workbook, anche se importato più volte.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import con l’alias installato
(e il nome dell’add-on se hai installato anche il suo alias).

Per gli script tag, carica il core (`dist/<file-prefix>.sheets.all.min.js`)
prima dell’add-on (`dist/<file-prefix>.sheets.charts.min.js`) dai rispettivi
pacchetti installati. Sostituisci `<file-prefix>` con il prefisso effettivo.
Se manca il globale `GC` l’entry browser lancia un errore; se manca
il costruttore Workbook emette un avviso.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                                   | Che cosa fa                 | Note                                            |
| -------------------------------------------------------------- | --------------------------- | ----------------------------------------------- |
| `Charts.ChartType`                                             | Sceglie il tipo di grafico  | Es. `columnClustered`, `line`                   |
| `sheet.charts.add(name, type, x, y, width, height, dataRange)` | Crea un grafico             | Coordinate e dimensioni in pixel, intervallo A1 |
| `sheet.charts.get(name)`                                       | Cerca per nome              | `null` se assente                               |
| `sheet.charts.all()`                                           | Elenca i grafici del foglio | Restituisce un array                            |
| `sheet.charts.remove(name)`                                    | Rimuove il grafico          | Nessun effetto se assente                       |
| `sheet.charts.clear()`                                         | Rimuove tutti i grafici     | Del foglio corrente                             |

## Esempio TypeScript

Popola un foglio e aggiungi un grafico a colonne. L’esempio non richiede un elemento DOM; per
visualizzare foglio e grafico passa un host al costruttore.

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-charts';

const { Workbook, Charts } = GC.Spread.Sheets;
const workbook = new Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Region', 'Units'],
    ['North', 1200],
    ['South', 900],
  ]);
  const chart = sheet.charts.add(
    'Sales',
    Charts.ChartType.columnClustered,
    140,
    10,
    260,
    140,
    'A1:B3',
  );
  console.log(chart.name()); // Sales
  console.log(sheet.charts.get('Sales') === chart); // true
  sheet.charts.remove('Sales');
} finally {
  workbook.destroy();
}
```

Per visualizzare il workbook, mantienilo vivo finché è in uso e distruggilo
quando smonti la vista.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Crea o aggiorna i grafici sul workbook già esistente, non
a ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## Failure Mode: importare i simboli dei grafici dall’add-on

Il namespace `Charts` appartiene a `GC.Spread.Sheets`.

**Wrong:**

```ts
import { Charts } from '@sheetsmith/spread-sheets-charts';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-charts';
const { Charts } = GC.Spread.Sheets;
```

## Failure Mode: aggiungere di nuovo un grafico con lo stesso nome

Con `sheet` popolato come nell’esempio, la seconda chiamata lancia un errore invece di restituire o
sostituire il grafico. Cercalo prima; se vuoi sostituirlo, rimuovilo esplicitamente.

**Wrong:**

```ts
sheet.charts.add(
  'Sales',
  Charts.ChartType.columnClustered,
  140,
  10,
  260,
  140,
  'A1:B3',
);
sheet.charts.add(
  'Sales',
  Charts.ChartType.columnClustered,
  140,
  10,
  260,
  140,
  'A1:B3',
);
```

**Correct:**

```ts
const salesChart =
  sheet.charts.get('Sales') ??
  sheet.charts.add(
    'Sales',
    Charts.ChartType.columnClustered,
    140,
    10,
    260,
    140,
    'A1:B3',
  );
console.log(salesChart.name());
```

## Failure Mode: passare direttamente il tipo combo ad add

Scegli un tipo concreto: per confrontare le quantità per regione puoi usare un grafico a colonne
raggruppate.

**Wrong:**

```ts
sheet.charts.add('Units', Charts.ChartType.combo, 140, 10, 260, 140, 'A1:B3');
```

**Correct:**

```ts
sheet.charts.add(
  'Units',
  Charts.ChartType.columnClustered,
  140,
  10,
  260,
  140,
  'A1:B3',
);
```

## Altri contratti e limiti

- I nomi dei grafici devono essere non vuoti e univoci all’interno del foglio. Usa la collezione per
  aggiungere e rimuovere oggetti, non l’array restituito da `all()`.
- Gli indici di riga e colonna di `setArray` partono da zero; l’intervallo dei dati è espresso in
  notazione A1 e include la riga di intestazione e le posizioni e dimensioni del grafico in pixel.
- L’oggetto restituito da `add` espone metodi come `name()`, `chartType()`, `x()` e `width()`.
  Scegli un tipo concreto: non puoi passare direttamente il membro `combo` a `add`.
- Per altri tipi di grafico e opzioni di stile verifica il supporto nel core prima di utilizzarli.

Per i formati distribuiti, gli script tag e la migrazione degli import,
vedi il `README.md` del pacchetto.
