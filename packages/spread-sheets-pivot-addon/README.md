# spread-sheets-pivot-addon

Un add-on opzionale per riepilogare i dati di un foglio con tabelle pivot. Le tabelle, i campi, i
filtri e il motore di aggregazione sono già implementati nel core.

## Caratteristiche principali

- **Riepiloghi**: raggruppa i valori in base ai campi della sorgente.
- **Aggiornamento**: ricostruisci la tabella quando modifichi la sorgente.
- **Gestione**: crea, ricerca, elenca e rimuovi le pivot del foglio.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-pivot-addon@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-pivot-addon esistente>@npm:@sheetsmith/spread-sheets-pivot-addon@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-pivot-addon`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

L’import verifica il costruttore `Workbook` ma non installa un motore separato e non modifica le
pivot già esistenti. Puoi ripeterlo senza effetti aggiuntivi.

## Quick start

Riepiloga le vendite per regione, modifica un valore della sorgente e aggiorna il riepilogo.
L’esempio non richiede un host DOM; per visualizzare il foglio passa un elemento HTML al
costruttore. Nel codice sostituisci il segnaposto dell’import del core con
l’alias installato (e il nome dell’add-on se hai installato anche il suo alias).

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

## Comportamento da conoscere

- Usa le intestazioni delle colonne della sorgente come identificativi dei campi, non i numeri di
  colonna o le nuove etichette. Mantieni separati sorgente e area del riepilogo per non
  sovrascrivere i dati. I nomi delle pivot devono essere distinti nello stesso foglio.
- L’ancora richiesta non coincide necessariamente con l’angolo in alto a sinistra del riepilogo: con
  ancora E1 (riga 0, colonna 4) e senza campi pagina, viene riservata una riga sopra il contenuto.
  L’esempio scrive le intestazioni in E2:F2, il contenuto in E2:F5 e `getRange().page` vale `null`.
- Usa `pivot.getRange().content` per leggere il contenuto (controlla che non sia nullo). Dopo aver
  modificato la sorgente chiama `refresh()` per ricostruire cache e riepilogo; rileggi l’intervallo
  se l’operazione può averne cambiato la forma.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Crea la pivot quando la sorgente è popolata; modifica o
aggiorna il riepilogo in risposta a un’azione dell’utente anziché durante il render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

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

## Migrazione dagli import precedenti

L’API del workbook e l’import laterale dell’add-on non cambiano. Se usavi
l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pivot-addon';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pivot-addon';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file sono quelli del componente di riferimento.

| Percorso                                               | Formato                               |
| ------------------------------------------------------ | ------------------------------------- |
| `dist/<file-prefix>.pivot.pivottables.esm.js`          | ESM                                   |
| `dist/<file-prefix>.pivot.pivottables.cjs`             | CommonJS                              |
| `dist/<file-prefix>.pivot.pivottables.min.js`          | Script tag (compatibile AMD/CommonJS) |
| `dist/<file-prefix>.pivot.pivottables.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |

Per gli script tag, carica prima il core, poi l’add-on (adatta i percorsi
agli alias installati):

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-pivot-addon/dist/<file-prefix>.pivot.pivottables.min.js"></script>
```

Se manca il globale `GC` l’entry browser lancia un errore di ordine di
caricamento; se manca il costruttore Workbook emette un avviso.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-pivot-addon
npm run typecheck -w @sheetsmith/spread-sheets-pivot-addon
npm test -w @sheetsmith/spread-sheets-pivot-addon -- --maxWorkers=4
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
  [skills/spread-sheets-pivot-addon/SKILL.md](skills/spread-sheets-pivot-addon/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
