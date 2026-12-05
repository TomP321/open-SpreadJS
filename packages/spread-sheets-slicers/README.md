# spread-sheets-slicers

Add-on opzionale per slicer di tabelle e pivot, con timeline per i campi data delle pivot. Il core implementa già gli oggetti e i modelli di filtro.

## Caratteristiche principali

- **Slicer di tabella e pivot**: filtra i record per valori distinti.
- **Timeline**: seleziona date di una pivot.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-slicers@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-slicers esistente>@npm:@sheetsmith/spread-sheets-slicers@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-slicers`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

L’add-on non espone export nominati né di default: importalo per il suo effetto
di inizializzazione. Verifica soltanto la presenza del costruttore `Workbook`,
senza registrare un motore separato o modificare il workbook. Puoi caricarlo più volte.

## Quick start

Crea uno slicer per la colonna Region di una tabella. Imposta didascalia e larghezza, filtra tramite il modello condiviso, poi azzera il filtro e rimuovi lo slicer.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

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
  console.log(sheet.getRowVisible(2)); // false (West)
  data.doUnfilter('Region');
  sheet.slicers.remove('Regions');
} finally {
  workbook.destroy();
}
```

## Comportamento da conoscere

- Crea la tabella o pivot prima di collegare lo slicer. Il nome della sorgente è quello della tabella o pivot, non del foglio; una sorgente sconosciuta lancia un errore.
- La prima riga della tabella contiene le intestazioni. Gli slicer della stessa tabella condividono il modello di filtro, che mantiene visibili tutte le righe con i valori selezionati. Rimuovi esplicitamente il filtro quando hai finito.
- Gli indici del filtro sono quelli dei valori distinti nella lista corrente, non le coordinate delle righe del foglio.
- Una timeline richiede un campo data di una pivot; una tabella ordinaria può essere la sorgente dati della pivot, non della timeline.
- Il modello funziona senza host DOM; per controlli interattivi passa un elemento HTML montato e dimensionato al costruttore del workbook e distruggilo allo smontaggio.

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Inizializza tabelle e slicer sul workbook esistente durante l’inizializzazione o da un evento, non ad ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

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

## Migrazione dagli import precedenti

L’API e l’import del pacchetto non cambiano. Se usavi l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-slicers';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-slicers';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Se manca il costruttore Workbook emette un avviso.

| Percorso                                            | Formato                               |
| --------------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.sheets.slicers.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.slicers.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.slicers.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |
| `dist/<file-prefix>.sheets.slicers.min.js`          | Script tag (compatibile AMD/CommonJS) |

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-slicers/dist/<file-prefix>.sheets.slicers.min.js"></script>
```

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-slicers
npm run typecheck -w @sheetsmith/spread-sheets-slicers
npm test -w @sheetsmith/spread-sheets-slicers -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel; `lib/install.ts` contiene
  il controllo del core, `lib/browser.ts` l’entry per gli script tag.
- I test Vitest in `test/` verificano il comportamento del pacchetto.
- Ogni modifica visibile al consumer va in `[Unreleased]` di
  [CHANGELOG.md](../../CHANGELOG.md), con eventuale migrazione prima/dopo.

### Per agenti AI

- Contratto d’uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-slicers/SKILL.md](skills/spread-sheets-slicers/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
