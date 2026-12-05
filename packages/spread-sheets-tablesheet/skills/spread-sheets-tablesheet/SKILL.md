---
name: spread-sheets-tablesheet
description: Use when integrating Sheetsmith data-bound table sheets, installing the TableSheet add-in with its core peer, creating a tab from a fetched data manager view, sorting or filtering records, or troubleshooting tab types and row counts.
---

# Fogli associati ai dati

Add-on opzionale per TableSheet, un tab che visualizza una vista del data manager come griglia con ordinamento, filtri, raggruppamento e modifica dei record. Il core implementa già modello, foglio e pannello.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-tablesheet@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-tablesheet esistente>@npm:@sheetsmith/spread-sheets-tablesheet@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-tablesheet`, sostituendo il relativo segnaposto.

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
`dist/<file-prefix>.sheets.tablesheet.min.js`.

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

## Esempio TypeScript

Crea una tabella dati locale, carica una vista e collegala a un tab TableSheet. Ordina e filtra i record per nome del campo. L’esempio funziona senza host DOM; per mostrare la griglia passa un elemento HTML montato e dimensionato al costruttore e mantieni il workbook attivo finché serve.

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

    const tab: unknown = workbook.addSheetTab(
      0,
      'People',
      SheetType.tableSheet,
    );
    if (!(tab instanceof TableSheet.TableSheet)) {
      throw new Error('Expected a table sheet');
    }
    tab.setDataView(view);
    tab.sort([{ field: 'id', ascending: false }]);
    console.log(tab.sort()[0]?.ascending); // false
    tab.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
    console.log(view.visibleLength()); // 1
    tab.removeFilter();
    tab.removeSort();
    console.log(view.visibleLength()); // 2
    workbook.removeSheetTab('People');
  } finally {
    workbook.destroy();
  }
}

await showPeople();
```

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Carica e collega la vista durante l’inizializzazione o da un evento, non ad ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## Failure Mode: importare TableSheet dall’add-on

La classe e SheetType appartengono al core.

**Wrong:**

```ts
import { TableSheet } from '@sheetsmith/spread-sheets-tablesheet';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-tablesheet';
const { TableSheet, SheetType } = GC.Spread.Sheets;
```

## Failure Mode: creare un foglio ordinario per una vista dati

Supponendo workbook e view caricata come nell’esempio, prima della creazione del tab People:

**Wrong:**

```ts
workbook.addSheet(0, new GC.Spread.Sheets.Worksheet('People'));
```

**Correct:**

```ts
const tab: unknown = workbook.addSheetTab(0, 'People', SheetType.tableSheet);
if (!(tab instanceof TableSheet.TableSheet)) {
  throw new Error('Expected a table sheet');
}
tab.setDataView(view);
```

Il foglio ordinario non implementa il binding di TableSheet. Seleziona esplicitamente il tipo e verifica l’istanza prima di usare i metodi specifici.

## Failure Mode: contare tutti i record dopo il filtro

Supponendo che tab sia il TableSheet associato alla vista di due record dell’esempio:

**Wrong:**

```ts
tab.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
console.log(view.length()); // totale dei record sorgente, non quelli visibili
```

**Correct:**

```ts
tab.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
console.log(view.visibleLength()); // 1
tab.removeFilter();
console.log(view.visibleLength()); // 2
```

Conta i record visibili; rimuovendo il filtro torna visibile anche l’altro record.

## Altri contratti e limiti

- Carica la vista con `fetch()` prima di accedere alle righe o collegarla al foglio.
- Un TableSheet è un tab collegato a una vista; non è una tabella di un foglio ordinario creata con `sheet.tables.add(...)`. La vista fornisce record e colonne. Verifica il tipo del tab prima di invocare i metodi specifici.
- I descrittori di ordinamento e filtro usano i nomi dei campi dello schema/vista, non gli indici delle colonne. Gli indici di riga della vista partono da zero e seguono l’ordine corrente (che cambia con ordinamento e filtri).
- La griglia include una riga di inserimento: per contare i record visibili usa `view.visibleLength()`, non il numero di righe della griglia né il totale dei record della sorgente.

Per i formati distribuiti e la migrazione degli import, vedi il `README.md`.
