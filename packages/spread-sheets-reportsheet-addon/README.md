# spread-sheets-reportsheet-addon

Add-on opzionale per i fogli report. Il core implementa già i tab report, i template, il collegamento ai dati e le anteprime paginate.

## Caratteristiche principali

- **Template con binding ai dati**: espandi record di una tabella caricata.
- **Anteprime paginate**: genera fogli statici a partire dalle singole pagine.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-reportsheet-addon@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-reportsheet-addon esistente>@npm:@sheetsmith/spread-sheets-reportsheet-addon@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-reportsheet-addon`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

L’add-on non espone export nominati né di default: importalo per il suo effetto
di inizializzazione. Verifica soltanto la presenza del costruttore `Workbook`,
senza registrare un motore separato o modificare il workbook. Puoi caricarlo più volte.

## Quick start

Carica tre record, espandi un elenco da un template in colonna A e suddividilo in pagine da due record. Genera fogli indipendenti per le pagine. Per visualizzare il report passa un host HTML al costruttore del workbook.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-reportsheet-addon';

const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });
try {
  await workbook
    .dataManager()
    .addTable('Orders', {
      data: [{ item: 'Pen' }, { item: 'Pen' }, { item: 'Pad' }],
    })
    .fetch();
  const report = workbook.addSheetTab(
    0,
    'Orders',
    GC.Spread.Sheets.SheetType.reportSheet,
  );
  if (!(report instanceof GC.Spread.Report.ReportSheet)) {
    throw new Error('Report tab was not created');
  }

  const template = report.getTemplate();
  template.setTemplateCell(0, 0, { type: 'List', binding: 'Orders[item]' });
  report.refresh();
  console.log(report.getValue(2, 0)); // Pad

  template.setPaginationSetting({
    rowPagination: { paginationDataCell: 'A1', rowCountPerPage: 2 },
  });
  report.renderMode('PaginatedPreview');
  console.log(report.getPagesCount()); // 2
  report.currentPage(1);
  console.log(report.getValue(0, 0)); // Pad

  const pages = report.generatePageSheets(false);
  console.log(pages.map((page) => page.name())); // ['Orders-1', 'Orders-2']
  console.log(pages.map((page) => page.getRowCount())); // [2, 1]
} finally {
  workbook.destroy();
}
```

## Comportamento da conoscere

- Carica i dati prima di espandere il template. Modifica le celle del template, non l’anteprima generata, e chiama `refresh()` per rigenerare il report.
- Configura la paginazione e passa a `PaginatedPreview` prima di generare i fogli: negli altri modi `generatePageSheets` restituisce un array vuoto.
- Gli indici di tab, cella e pagina partono da zero; `paginationDataCell` usa invece la notazione A1. Nell’anteprima paginata i valori si riferiscono alla pagina selezionata.
- `generatePageSheets(false)` lascia invariato il numero di fogli e di tab e ripristina la pagina selezionata. Passa `true` per aggiungere i fogli al workbook. Il conteggio iniziale dei fogli comprende anche i report.

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Carica i dati in modo asincrono e crea il report durante l’inizializzazione o da un evento, non durante il render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                               | Che cosa fa                                               | Note                                    |
| ---------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------- |
| `workbook.dataManager().addTable(name, options).fetch()`   | Carica i record                                           | Prima di espandere il template          |
| `workbook.addSheetTab(index, name, SheetType.reportSheet)` | Crea un tab report                                        | Usa il data manager del workbook        |
| `GC.Spread.Report.ReportSheet`, `TemplateSheet`            | Anteprima e template sorgente                             | Classi del core                         |
| `report.getTemplate()`                                     | Accede al template modificabile                           |                                         |
| `template.setTemplateCell(row, col, settings)`             | Definisce binding ed espansione della cella               | Coordinate da zero                      |
| `template.setPaginationSetting(settings)`                  | Configura la paginazione                                  | Cella da espandere in notazione A1      |
| `report.refresh()`, `renderMode(mode)`                     | Rigenera il report o cambia modalità                      | `Design`, `Preview`, `PaginatedPreview` |
| `report.getRange()`, `getValue(row, col)`                  | Legge area e valori visualizzati                          |                                         |
| `report.getPagesCount()`, `currentPage(index?)`            | Legge il numero di pagine e legge/imposta quella corrente | Indice da zero                          |
| `report.generatePageSheets(addToSpread, nameGenerator?)`   | Genera fogli statici dall’anteprima paginata              | Con false restano fuori dal workbook    |

## Migrazione dagli import precedenti

L’API e l’import del pacchetto non cambiano. Se usavi l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-reportsheet-addon';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-reportsheet-addon';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Se manca il costruttore Workbook emette un avviso.

| Percorso                                                | Formato                               |
| ------------------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.report.reportsheet.esm.js`          | ESM                                   |
| `dist/<file-prefix>.report.reportsheet.cjs`             | CommonJS                              |
| `dist/<file-prefix>.report.reportsheet.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |
| `dist/<file-prefix>.report.reportsheet.min.js`          | Script tag (compatibile AMD/CommonJS) |

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-reportsheet-addon/dist/<file-prefix>.report.reportsheet.min.js"></script>
```

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-reportsheet-addon
npm run typecheck -w @sheetsmith/spread-sheets-reportsheet-addon
npm test -w @sheetsmith/spread-sheets-reportsheet-addon -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel; `lib/install.ts` contiene
  il controllo del core, `lib/browser.ts` l’entry per gli script tag.
- I test Vitest in `test/` verificano il comportamento del pacchetto.
- Ogni modifica visibile al consumer va in `[Unreleased]` di
  [CHANGELOG.md](../../CHANGELOG.md), con eventuale migrazione prima/dopo.

### Per agenti AI

- Contratto d’uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-reportsheet-addon/SKILL.md](skills/spread-sheets-reportsheet-addon/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
