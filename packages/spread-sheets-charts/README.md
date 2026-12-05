# spread-sheets-charts

Un add-on opzionale per integrare i grafici nei fogli. La collezione, il modello e il rendering dei
grafici sono già nel core; il modulo mantiene disponibile il percorso di installazione separato e
verifica che il core sia presente.

## Caratteristiche principali

- **Grafici da intervalli di celle**: scegli il tipo e l’intervallo A1 dei dati.
- **Gestione per nome**: aggiungi, ricerca o rimuovi i grafici dalla collezione del foglio.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-charts@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-charts esistente>@npm:@sheetsmith/spread-sheets-charts@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-charts`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

Il modulo verifica soltanto la presenza del costruttore `Workbook`: non registra nuovi grafici e non
modifica il workbook, anche se importato più volte.

## Quick start

Popola un foglio e aggiungi un grafico a colonne. L’esempio non richiede un elemento DOM; per
visualizzare foglio e grafico passa un host al costruttore. Nel codice sostituisci il segnaposto
dell’import del core con
l’alias installato (e il nome dell’add-on se hai installato anche il suo alias).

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

## Comportamento da conoscere

- I nomi dei grafici devono essere non vuoti e univoci all’interno del foglio. Usa la collezione per
  aggiungere e rimuovere oggetti, non l’array restituito da `all()`.
- Gli indici di riga e colonna di `setArray` partono da zero; l’intervallo dei dati è espresso in
  notazione A1 e le posizioni e dimensioni del grafico in pixel.
- L’oggetto restituito da `add` espone metodi come `name()`, `chartType()`, `x()` e `width()`.
  Scegli un tipo concreto: non puoi passare direttamente il membro `combo` a `add`.
- Per altri tipi di grafico e opzioni di stile verifica il supporto nel core prima di utilizzarli.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Crea o aggiorna i grafici sul workbook già esistente, non
a ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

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

## Migrazione dagli import precedenti

L’API del workbook e l’import laterale dell’add-on non cambiano. Se usavi
l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-charts';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-charts';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file sono quelli del componente di riferimento.

| Percorso                                           | Formato                               |
| -------------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.sheets.charts.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.charts.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.charts.min.js`          | Script tag (compatibile AMD/CommonJS) |
| `dist/<file-prefix>.sheets.charts.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |

Per gli script tag, carica prima il core, poi l’add-on (adatta i percorsi
agli alias installati):

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-charts/dist/<file-prefix>.sheets.charts.min.js"></script>
```

Se manca il globale `GC` l’entry browser lancia un errore di ordine di
caricamento; se manca il costruttore Workbook emette un avviso.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-charts
npm run typecheck -w @sheetsmith/spread-sheets-charts
npm test -w @sheetsmith/spread-sheets-charts -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel per la registrazione o verifica del core;
  `lib/install.ts` contiene il controllo interno, `lib/browser.ts` l’entry
  per gli script tag.
- I test Vitest in `test/` verificano il comportamento dell’add-on.
- Ogni modifica visibile al consumer va in `[Unreleased]` di
  [CHANGELOG.md](../../CHANGELOG.md), con eventuale migrazione prima/dopo.

### Per agenti AI

- Contratto d’uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-charts/SKILL.md](skills/spread-sheets-charts/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
