# spread-sheets

Una libreria TypeScript per integrare un foglio di calcolo nelle tue applicazioni web.
Il motore è indipendente dal framework e disegna la griglia su canvas. Espone le API
`GC.Spread.Sheets.*` del componente di riferimento (versione 19).

## Caratteristiche principali

- 📊 **Fogli di calcolo**: celle, formule, formattazione, selezioni e dimensioni.
- 🎛️ **Gestione centralizzata del workbook**: più fogli, eventi, comandi e storico undo/redo.
- 🔗 **Binding dei dati**: tabelle, viste e funzionalità pivot.
- 🚀 **Ottimizzazione delle performance**: memorizzazione sparsa delle celle, rendering del solo viewport e aggiornamenti in batch.
- 💾 **Persistenza**: salvataggio e ripristino dello stato in JSON.

## Installazione

Per installare il pacchetto nel tuo progetto:

```bash
npm install @sheetsmith/spread-sheets
```

Se la tua applicazione usa già il componente di riferimento, puoi installare la libreria
tramite un alias npm nel tuo `package.json`:

```json
{
  "dependencies": {
    "<nome del pacchetto che la tua app importa già>": "npm:@sheetsmith/spread-sheets@^0.1.0"
  }
}
```

I pacchetti corrispondono per suffisso (ad esempio `…/spread-sheets-io` ↔
`@sheetsmith/spread-sheets-io`). Sostituisci il segnaposto con il nome effettivo
e usa sempre lo stesso alias nei tuoi import. Gli import di default vanno migrati
a import per nome (vedi sotto).

## Peer dependencies

Il core non richiede peer dependencies: puoi utilizzarlo senza React o Ant Design.
Se usi anche i pacchetti aggiuntivi, assicurati che condividano la stessa istanza del core.
Per visualizzare il foglio, importa uno dei temi CSS inclusi nel pacchetto e
assegna al contenitore DOM larghezza e altezza diverse da zero.

## Quick start

Crea il contenitore nella tua pagina:

```html
<div id="sheet" style="width: 100%; height: 400px"></div>
```

In un progetto con un bundler che supporta gli import CSS (ad esempio Vite):

```ts
import { GC } from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.getElementById('sheet');
if (!host) throw new Error('Contenitore del foglio non trovato');

const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 3);
sheet.setFormula(0, 1, '=A1+2');
console.log(sheet.getValue(0, 1)); // 5

// Quando rimuovi il foglio di calcolo dalla pagina:
// workbook.destroy();
```

Se ti serve solo il motore di calcolo, crea un `new GC.Spread.Sheets.Workbook()`
senza passare il contenitore.

## Comportamento da conoscere

- **Gli indici partono da zero**: la cella A1 corrisponde a `(0, 0)`. I metodi del
  foglio usano il viewport, salvo indicazione esplicita dell'area.
- `CellRange` è collegato al foglio: `value()` legge la prima cella,
  `value(v)` scrive su tutto l'intervallo. `Range` invece descrive solo le coordinate.
- Per modifiche in batch, abbina sempre `suspendPaint()` e `resumePaint()` e,
  quando necessario, `suspendCalcService()` e `resumeCalcService()`.
  Riattivali in un blocco `finally`, anche in caso di errore.
- `getStyle()` legge lo stile memorizzato e può restituire `null`;
  `getActualStyle()` risolve anche gli stili ereditati.
- Il JSON del workbook rappresenta lo stato del foglio di calcolo, non un file Excel.
  Per usare i metodi `import`, `export`, `open` e `save` installa anche
  `@sheetsmith/spread-sheets-io` e caricalo con `import '@sheetsmith/spread-sheets-io';`
  (senza importare simboli). Il pacchetto aggiunge questi metodi al workbook del core
  condiviso; prima di caricarlo, i metodi non sono disponibili. Non tutti i formati di
  file e le opzioni avanzate sono implementati.

### Inserire una formula

#### SBAGLIATO ❌

```ts
sheet.setValue(0, 1, '=A1+2'); // Memorizza il testo, non una formula
```

#### CORRETTO ✅

```ts
sheet.setFormula(0, 1, '=A1+2');
```

### Migrazione degli import

Il pacchetto non ha più un default export.

#### Prima

```ts
import GC from '@sheetsmith/spread-sheets';
```

#### Dopo

```ts
import { GC } from '@sheetsmith/spread-sheets';
```

Puoi continuare a usare anche `import * as GC from '@sheetsmith/spread-sheets'`
oppure gli import per nome `Spread`, `Data` e `Pivot`. Se usi un alias npm,
applica lo stesso cambio al nome del pacchetto che importi.

## API principali

| Export                                                             | Che cosa fa                                                                | Note                                                |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------- |
| `GC.Spread.Sheets.Workbook`                                        | Gestisce la raccolta dei fogli, i comandi, undo/redo, gli eventi e il JSON | Chiama `destroy()` quando non ti serve più          |
| `GC.Spread.Sheets.Worksheet`                                       | Gestisce valori, formule, binding, dimensioni e selezioni                  | Indici da zero                                      |
| `sheet.getCell(row, col)` / `sheet.getRange(row, col, rows, cols)` | Restituisce un `CellRange` per leggere e scrivere celle                    | Metodi concatenabili                                |
| `GC.Spread.Sheets.Range`                                           | Descrive un rettangolo di celle                                            | Non modifica il foglio                              |
| `GC.Spread.Sheets.Style` / `LineBorder`                            | Imposta la formattazione esplicita                                         | Passa istanze di stile a `setStyle()`               |
| `GC.Data`                                                          | Gestisce tabelle dati e viste                                              | Disponibile anche come export `Data`                |
| `GC.Spread.Pivot`                                                  | API delle tabelle pivot                                                    | Disponibile anche come `GC.Pivot` ed export `Pivot` |

## Contenuto del pacchetto

| Percorso                                                           | Formato                                                           |
| ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `dist/gc.spread.sheets.esm.js`                                     | ESM (export per nome `GC`, `Spread`, `Data`, `Pivot`)             |
| `dist/gc.spread.sheets.cjs`                                        | CommonJS (oggetto con gli export per nome)                        |
| `dist/gc.spread.sheets.all.min.js`                                 | IIFE per il browser (script tag, espone `window.GC`)              |
| `dist/gc.spread.sheets.d.ts` / `.d.cts`                            | Dichiarazioni dei tipi per ESM e CommonJS                         |
| `dist/gc.spread.sheets.internals.*`                                | Helper interni per il Designer, non fanno parte dell'API pubblica |
| `styles/gc.spread.sheets.css` e i temi `excel2013*` / `excel2016*` | Temi del foglio di calcolo                                        |

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets
npm run typecheck -w @sheetsmith/spread-sheets
npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4
npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4
npm test -w @sheetsmith/compat -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel; le API del core sono raccolte nel namespace `GC`.
- `lib/AGENTS.md` contiene la mappa dei moduli e le regole per chi modifica il motore.
- I test Vitest sono in `test/`; ogni cambio visibile al consumer va documentato in
  `[Unreleased]` di [CHANGELOG.md](../../CHANGELOG.md) con prima/dopo.

### Per agenti AI

- Per chi **consuma** il pacchetto: [`skills/spread-sheets/SKILL.md`](skills/spread-sheets/SKILL.md),
  pubblicato anche in `node_modules/@sheetsmith/spread-sheets/skills/spread-sheets/SKILL.md`.
- Per chi **modifica** il motore: `lib/AGENTS.md` e le convenzioni generali in
  `AGENTS.md` e `.claude/skills/riskapp-*` della radice.

Licenza MIT (vedi [LICENSE.md](LICENSE.md)). Licenze di terze parti: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
