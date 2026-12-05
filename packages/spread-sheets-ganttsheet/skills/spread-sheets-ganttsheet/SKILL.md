---
name: spread-sheets-ganttsheet
description: Use when integrating Sheetsmith Gantt tabs, installing the Gantt add-in with its core peer, binding task data to a project, working with scheduling and task rows, or troubleshooting an empty Gantt grid.
---

# Fogli di Gantt

Un add-on per le applicazioni di pianificazione che caricano separatamente i fogli di Gantt. Il tipo
di foglio, il modello dei progetti, la schedulazione e il rendering su canvas sono già implementati
nel core.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-ganttsheet@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-ganttsheet esistente>@npm:@sheetsmith/spread-sheets-ganttsheet@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-ganttsheet`, sostituendo il relativo segnaposto.

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

Il modulo verifica il costruttore `Workbook` senza attivare o sostituire funzionalità. Import
ripetuti non creano attività e non modificano il namespace.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import con l’alias installato
(e il nome dell’add-on se hai installato anche il suo alias).

Per gli script tag, carica il core (`dist/<file-prefix>.sheets.all.min.js`)
prima dell’add-on (`dist/<file-prefix>.sheets.ganttsheet.min.js`) dai rispettivi
pacchetti installati. Sostituisci `<file-prefix>` con il prefisso effettivo.
Se manca il globale `GC` l’entry browser lancia un errore; se manca
il costruttore Workbook emette un avviso.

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

## Esempio TypeScript

Crea una scheda Gantt e associa una vista dei dati con nomi e durate delle attività. L’esempio non
richiede un host DOM; per visualizzare il Gantt passa al costruttore un elemento montato e
dimensionato.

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

Per visualizzare il workbook, mantienilo vivo finché è in uso e distruggilo
quando smonti la vista.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Crea la scheda Gantt e associa la vista una volta per
workbook, non a ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## Failure Mode: importare l’API Gantt dall’add-on

Il namespace `GanttSheet` appartiene al core.

**Wrong:**

```ts
import { GanttSheet } from '@sheetsmith/spread-sheets-ganttsheet';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-ganttsheet';
const { GanttSheet } = GC.Spread.Sheets;
```

## Failure Mode: aggiungere attività senza associare la griglia

Assumendo la scheda `sheet` e la vista `view` dell’esempio prima dell’associazione, `addTasks`
aggiunge un’attività al progetto ma non crea una griglia visibile. L’associazione sostituisce le
attività non di riepilogo.

**Wrong:**

```ts
sheet.project.addTasks([{ name: 'Design', duration: '2d' }]);
```

**Correct:**

```ts
await view.fetch();
sheet.bindGanttView(view);
```

## Failure Mode: considerare la riga zero come prima attività

Dopo l’associazione, la riga 0 è il riepilogo. Nell’ordine iniziale la prima attività è alla riga 1;
verifica l’ordine corrente prima di modificare i dati.

**Wrong:**

```ts
const firstTask = sheet.getTaskByRow(0);
```

**Correct:**

```ts
const firstTask = sheet.getTaskByRow(1);
console.log(firstTask.name); // Design
```

## Altri contratti e limiti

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

Per i formati distribuiti, gli script tag e la migrazione degli import,
vedi il `README.md` del pacchetto.
