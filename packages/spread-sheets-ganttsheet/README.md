# spread-sheets-ganttsheet

Un add-on per le applicazioni di pianificazione che caricano separatamente i fogli di Gantt. Il tipo
di foglio, il modello dei progetti, la schedulazione e il rendering su canvas sono già implementati
nel core.

## Caratteristiche principali

- **Gestione delle attività**: progetto, dipendenze, calendario e scala temporale.
- **Associazione dei dati**: popola la griglia del progetto da una vista.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-ganttsheet@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-ganttsheet esistente>@npm:@sheetsmith/spread-sheets-ganttsheet@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-ganttsheet`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

Il modulo verifica il costruttore `Workbook` senza attivare o sostituire funzionalità. Import
ripetuti non creano attività e non modificano il namespace.

## Quick start

Crea una scheda Gantt e associa una vista dei dati con nomi e durate delle attività. L’esempio non
richiede un host DOM; per visualizzare il Gantt passa al costruttore un elemento montato e
dimensionato. Nel codice sostituisci il segnaposto dell’import del core con
l’alias installato (e il nome dell’add-on se hai installato anche il suo alias).

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-ganttsheet';

const { Workbook, SheetType, GanttSheet } = GC.Spread.Sheets;

async function createPlan() {
  const workbook = new Workbook(undefined, { sheetCount: 0 });
  try {
    const table = workbook.dataManager().addTable('plan', {
      data: [
        { name: 'Design', duration: '2d' },
        { name: 'Build', duration: '1w' },
      ],
      schema: {
        columns: {
          name: { dataType: 'string' },
          duration: { dataType: 'string' },
        },
      },
    });
    const view = table.addView('tasks', ['name', 'duration']);
    await view.fetch();

    const sheet: unknown = workbook.addSheetTab(
      0,
      'Plan',
      SheetType.ganttSheet,
    );
    if (!(sheet instanceof GanttSheet.GanttSheet)) {
      throw new Error('Expected a Gantt sheet');
    }
    sheet.bindGanttView(view);
    console.log(sheet.project.count); // 3: riepilogo e due attività
    console.log(sheet.getTaskByRow(1).name); // Design
    console.log(sheet.getTaskByRow(2).name); // Build
  } finally {
    workbook.destroy();
  }
}

await createPlan();
```

## Comportamento da conoscere

- Un foglio Gantt non associato a una vista può schedulare attività tramite il modello del progetto,
  ma non ha righe o colonne nella griglia. Carica la vista con `fetch()` e associala prima di
  aspettarti di vedere il piano.
- L’associazione o l’aggiornamento della vista ricostruisce l’elenco delle attività (sostituisce
  quelle diverse dal riepilogo, non le aggiunge). Non riutilizzare i riferimenti alle vecchie
  attività dopo un aggiornamento.
- Le colonne della vista, come `name` e `duration`, sono associate ai campi delle attività. Durate
  come `2d` e `1w` vengono interpretate secondo il mapping del progetto e le impostazioni del
  calendario.
- `getTaskByRow` usa l’ordine corrente di visualizzazione, non un identificativo persistente delle
  attività; la riga 0 è il riepilogo del progetto. L’ordinamento può modificare le posizioni.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Crea la scheda Gantt e associa la vista una volta per
workbook, non a ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                              | Che cosa fa                             | Note                                                |
| --------------------------------------------------------- | --------------------------------------- | --------------------------------------------------- |
| `workbook.dataManager().addTable(name, options)`          | Definisce sorgente e schema             | Dati delle attività                                 |
| `table.addView(name, columns)` / `await view.fetch()`     | Seleziona e carica i campi              | Prima dell’associazione                             |
| `workbook.addSheetTab(index, name, SheetType.ganttSheet)` | Aggiunge una scheda Gantt               | Indice a partire da zero                            |
| `GanttSheet.GanttSheet`                                   | Costruttore del foglio Gantt            | Usalo per restringere il tipo della scheda          |
| `sheet.bindGanttView(view, options?)`                     | Popola progetto e griglia               | Opzioni: `defaultMode`, `enableGanttColumn`         |
| `sheet.project`                                           | Modello del progetto                    | Riepilogo, attività, dipendenze, calendario e scala |
| `project.addTasks(data)`                                  | Aggiunge attività al modello            | Non associa la griglia                              |
| `project.suspendSchedule()` / `project.resumeSchedule()`  | Raggruppa le modifiche di schedulazione | Bilancia ogni sospensione; ricalcolo alla ripresa   |
| `sheet.getTaskByRow(rowIndex)`                            | Legge un’attività per riga              | Riga 0 = riepilogo                                  |
| `GanttSheet.Project`, `Task`, `Calendar`                  | Tipi e API del modello                  | Namespace `GC.Spread.Sheets.GanttSheet`             |

## Migrazione dagli import precedenti

L’API del workbook e l’import laterale dell’add-on non cambiano. Se usavi
l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-ganttsheet';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-ganttsheet';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file sono quelli del componente di riferimento.

| Percorso                                               | Formato                               |
| ------------------------------------------------------ | ------------------------------------- |
| `dist/<file-prefix>.sheets.ganttsheet.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.ganttsheet.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.ganttsheet.min.js`          | Script tag (compatibile AMD/CommonJS) |
| `dist/<file-prefix>.sheets.ganttsheet.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |

Per gli script tag, carica prima il core, poi l’add-on (adatta i percorsi
agli alias installati):

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-ganttsheet/dist/<file-prefix>.sheets.ganttsheet.min.js"></script>
```

Se manca il globale `GC` l’entry browser lancia un errore di ordine di
caricamento; se manca il costruttore Workbook emette un avviso.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-ganttsheet
npm run typecheck -w @sheetsmith/spread-sheets-ganttsheet
npm test -w @sheetsmith/spread-sheets-ganttsheet -- --maxWorkers=4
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
  [skills/spread-sheets-ganttsheet/SKILL.md](skills/spread-sheets-ganttsheet/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
