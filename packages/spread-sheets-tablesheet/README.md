# spread-sheets-tablesheet

Add-on opzionale per TableSheet, un tab che visualizza una vista del data manager come griglia con ordinamento, filtri, raggruppamento e modifica dei record. Il core implementa già modello, foglio e pannello.

## Caratteristiche principali

- **Data manager e viste**: scegli i campi dei dati da visualizzare.
- **Operazioni sui record**: ordina, filtra, raggruppa e modifica le righe.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-tablesheet@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-tablesheet esistente>@npm:@sheetsmith/spread-sheets-tablesheet@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-tablesheet`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

L’add-on non espone export nominati né di default: importalo per il suo effetto
di inizializzazione. Verifica soltanto la presenza del costruttore `Workbook`,
senza registrare un motore separato o modificare il workbook. Puoi caricarlo più volte.

## Quick start

Crea una tabella dati locale, carica una vista e collegala a un tab TableSheet. Ordina e filtra i record per nome del campo. L’esempio funziona senza host DOM; per mostrare la griglia passa un elemento HTML montato e dimensionato al costruttore e mantieni il workbook attivo finché serve.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-tablesheet';

const { Workbook, SheetType, TableSheet } = GC.Spread.Sheets;

async function showPeople() {
  const workbook = new Workbook(undefined, { sheetCount: 0 });
  try {
    const table = workbook.dataManager().addTable('people', {
      data: [
        { id: 1, name: 'Ada' },
        { id: 2, name: 'Ben' },
      ],
      schema: {
        columns: {
          id: { dataType: 'number' },
          name: { dataType: 'string' },
        },
      },
    });
    const view = table.addView('directory', ['id', 'name']);
    await view.fetch();

    const sheet: unknown = workbook.addSheetTab(
      0,
      'People',
      SheetType.tableSheet,
    );
    if (!(sheet instanceof TableSheet.TableSheet)) {
      throw new Error('Expected a table sheet');
    }
    sheet.setDataView(view);
    sheet.sort([{ field: 'id', ascending: false }]);
    console.log(sheet.sort()[0]?.ascending); // false (decrescente)
    sheet.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
    console.log(view.visibleLength()); // 1
    sheet.removeFilter();
    sheet.removeSort();
  } finally {
    workbook.destroy();
  }
}

await showPeople();
```

## Comportamento da conoscere

- Carica la vista con `fetch()` prima di accedere alle righe o collegarla al foglio.
- Un TableSheet è un tab collegato a una vista; non è una tabella di un foglio ordinario creata con `sheet.tables.add(...)`. La vista fornisce record e colonne. Verifica il tipo del tab prima di invocare i metodi specifici.
- I descrittori di ordinamento e filtro usano i nomi dei campi dello schema/vista, non gli indici delle colonne. Gli indici di riga della vista partono da zero e seguono l’ordine corrente (che cambia con ordinamento e filtri).
- La griglia include una riga di inserimento: per contare i record visibili usa `view.visibleLength()`, non il numero di righe della griglia né il totale dei record della sorgente.

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Carica e collega la vista durante l’inizializzazione o da un evento, non ad ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                               | Che cosa fa                                   | Note                         |
| ---------------------------------------------------------- | --------------------------------------------- | ---------------------------- |
| `workbook.dataManager().addTable(name, options)`           | Definisce i record sorgente e lo schema       |                              |
| `table.addView(name, columns)`                             | Seleziona campi o definizioni di colonna      |                              |
| `await view.fetch()`                                       | Carica i record                               | Asincrono, prima del binding |
| `workbook.addSheetTab(index, name, SheetType.tableSheet)`  | Crea un TableSheet                            | Indice tab da zero           |
| `sheet.setDataView(view)`, `getDataView()`                 | Collega o legge la vista                      |                              |
| `sheet.sort(sorts?)`, `removeSort()`                       | Legge/imposta ordinamento o lo azzera         | Per nome del campo           |
| `sheet.filter(filters?)`, `removeFilter()`                 | Legge/imposta filtri o li azzera              | Per nome del campo           |
| `view.visibleLength()`                                     | Conta i record visibili                       |                              |
| `sheet.groupBy(groups)`                                    | Raggruppa i record                            | Per campo                    |
| `sheet.addRow(data)`, `removeRow(row)`                     | Aggiunge o rimuove record                     | Tramite la vista             |
| `sheet.getChanges()`, `submitChanges()`, `cancelChanges()` | Ispeziona, invia o annulla modifiche pendenti |                              |
| `workbook.getSheetTab(name)`, `removeSheetTab(name)`       | Cerca o rimuove il tab                        | Per nome                     |

## Migrazione dagli import precedenti

L’API e l’import del pacchetto non cambiano. Se usavi l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-tablesheet';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-tablesheet';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Se manca il costruttore Workbook emette un avviso.

| Percorso                                               | Formato                               |
| ------------------------------------------------------ | ------------------------------------- |
| `dist/<file-prefix>.sheets.tablesheet.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.tablesheet.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.tablesheet.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |
| `dist/<file-prefix>.sheets.tablesheet.min.js`          | Script tag (compatibile AMD/CommonJS) |

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-tablesheet/dist/<file-prefix>.sheets.tablesheet.min.js"></script>
```

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-tablesheet
npm run typecheck -w @sheetsmith/spread-sheets-tablesheet
npm test -w @sheetsmith/spread-sheets-tablesheet -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel; `lib/install.ts` contiene
  il controllo del core, `lib/browser.ts` l’entry per gli script tag.
- I test Vitest in `test/` verificano il comportamento del pacchetto.
- Ogni modifica visibile al consumer va in `[Unreleased]` di
  [CHANGELOG.md](../../CHANGELOG.md), con eventuale migrazione prima/dopo.

### Per agenti AI

- Contratto d’uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-tablesheet/SKILL.md](skills/spread-sheets-tablesheet/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
