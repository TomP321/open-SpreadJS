# @opensheets/spread-sheets-resources-it

Risorse italiane per il core: separatori decimali e delle migliaia, date, euro, nomi di mesi e giorni, stringhe di menu, filtri, commenti, pannelli, barra di stato e lista dei fogli. Attiva anche le formule in italiano.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-resources-it
```

Non esiste un pacchetto italiano equivalente nel componente di riferimento. Con un bundler usa l’alias del core descritto nel [README del core](../spread-sheets/README.md) e installa direttamente questo pacchetto. Se preferisci, puoi dargli un nome di risorse italiane a tua scelta:

```json
{ "<nome scelto per le risorse italiane>": "npm:@opensheets/spread-sheets-resources-it@^0.1.1" }
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-resources-it';

GC.Spread.Common.CultureManager.culture('it-it');
import '@opensheets/spread-sheets/styles/gc.spread.sheets.css';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);

const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 'Totale');
sheet.setFormula(0, 1, '=SOMMA(1;2)');
```

## Comportamento da conoscere

- La cultura `it-it` usa virgola decimale, punto per le migliaia, date `dd/MM/yyyy` e formati in euro.
- Puoi cambiare cultura durante l'esecuzione: menu, filtri e barra di stato leggono quella corrente. I pannelli già costruiti possono mantenere le etichette precedenti.
- Con la lingua di calcolo italiana attiva, puoi usare `=SOMMA(A1;A2)`, `=SE(A1>0;"sì";"no")` e `=1,5*2`. `getFormula()` mostra la versione localizzata, mentre `toJSON()` e XLSX conservano la forma canonica inglese.
- L'inglese resta predefinito se non carichi il pacchetto. Usa `GC.Spread.CalcEngine.LanguagePackages.languagePackages('')` per disattivare la lingua di calcolo italiana.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `culture`, `cultureName`, `cultureDisplayName` | Descrivono la cultura | it-it, id 1040 |
| `resources` (anche default) | Stringhe dell'interfaccia | contextMenu, filter, comments, pivotPanel, pivotMenu, tablePanel, scenarios, controls, status, sheets, slicer, dataChart |
| `registerItalian(gc)` | Registra la cultura e le risorse | Idempotente; restituisce false con avviso se manca il core |
| `GC.Spread.Common.CultureManager.getCultureInfo('it-it')` | Legge i formati | NumberFormat, DateTimeFormat, predefinedFormats |
| `GC.Spread.Common.CultureManager.getResources('it-it')` | Legge le stringhe registrate | API del core |

### Con script tag

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-resources-it/dist/gc.spread.sheets.resources.it.min.js"></script>
<script>GC.Spread.Common.CultureManager.culture("it-it");</script>
```

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-resources-it build
pnpm --filter @opensheets/spread-sheets-resources-it typecheck
pnpm --filter @opensheets/spread-sheets-resources-it test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
