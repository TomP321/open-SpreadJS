# script-tag-umd

Esempio HTML e JavaScript senza bundler. Il core espone `window.GC` e il plugin IO aggiunge i metodi di importazione ed esportazione XLSX.

## Installazione

Per usare i bundle direttamente:

```bash
npm install --legacy-peer-deps @sheetsmith/spread-sheets @sheetsmith/spread-sheets-io
```
Per riprodurre l’esempio in un’app che usa il componente di riferimento, sostituisci i segnaposto con i nomi dei pacchetti già importati e mantieni gli import originali:

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@sheetsmith/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-io>": "npm:@sheetsmith/spread-sheets-io@^0.1.1"
  }
}
```

## Quick start

In una pagina HTML servita dalla root del progetto:

```html
<link rel="stylesheet" href="./node_modules/@sheetsmith/spread-sheets/styles/gc.spread.sheets.css" />
<link rel="stylesheet" href="./node_modules/@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css" />
<div id="sheet" style="width: 100%; height: 400px"></div>
<script src="./node_modules/@sheetsmith/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-io/dist/gc.spread.sheets.io.min.js"></script>
<script>
  const workbook = new GC.Spread.Sheets.Workbook(document.getElementById('sheet'));
  workbook.getActiveSheet().setFormula(0, 0, '=1+2');
</script>
```

### Nel workspace

Dalla root:

```bash
pnpm install
pnpm -r build
pnpm --filter sheetsmith-example-script-tag-umd build
```

La build copia `index.html`, `app.js`, bundle e stili in `dist/`: puoi servire quella cartella senza bundler o rete (ad esempio con `npx serve dist` dalla cartella dell'esempio).
Il typecheck dell'esempio verifica l'esistenza dei file referenziati.

## Comportamento da conoscere

- Carica il core prima del plugin IO. L'esempio usa `workbook.export(success, error, { fileType: GC.Spread.Sheets.FileType.excel })` e un input file per reimportare il documento, oltre a un grafico del core.
- I wrapper React supportano anche gli script tag: carica React e ReactDOM, poi il core e il bundle del wrapper. Per il foglio, `GC.Spread.Sheets.React` è disponibile dopo il caricamento del wrapper; vedi [il README del wrapper](../../packages/spread-sheets-react).
- Il ramo globale del wrapper di riferimento 19.2.5 non funziona direttamente; la libreria supporta questa modalità (STATUS.md, GAP-52-3).

### Per agenti AI

Segui [AGENTS.md](../../AGENTS.md) e verifica che l’esempio compili dopo eventuali modifiche.
