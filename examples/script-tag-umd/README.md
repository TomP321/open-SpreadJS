# script-tag-umd

Un esempio di utilizzo in una pagina HTML senza bundler: i bundle script-tag espongono
`window.GC` e il plugin I/O aggiunge i metodi al workbook esistente.
Gli alias mantengono i nomi dei pacchetti già utilizzati dall'applicazione.

## Installazione

Per usare la stessa configurazione nella tua app, sostituisci i segnaposto con
i nomi completi dei pacchetti che importi già (stesso suffisso).
Vedi la [guida alla migrazione](../../docs/MIGRATION.md).

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "npm:@sheetsmith/spread-sheets@^0.1.0",
    "<spread-sheets-io esistente>": "npm:@sheetsmith/spread-sheets-io@^0.1.0"
  }
}
```

```bash
npm install
```

## Peer dependencies

Il core non richiede React. Carica il plugin I/O dopo il core: deve estendere il
medesimo `window.GC`.

## Quick start

L'esempio mostra un grafico, esporta un file XLSX con
`workbook.export(cb, cb, { fileType: GC.Spread.Sheets.FileType.excel })`
e lo reimporta con un campo HTML `<input type="file">`.

Se ti serve anche React senza bundler, carica React e ReactDOM 18.3.1 e il core
prima di `dist/gc.spread.sheets.react.min.js`: il wrapper si registra in
`GC.Spread.Sheets.React`. Il confronto storico con la versione di riferimento
19.2.5 ha mostrato un errore nel ramo globale del relativo wrapper (GAP-52-3,
[docs/STATUS.md](../../docs/STATUS.md)).

In una tua pagina HTML, sostituisci i segnaposto nei percorsi con i nomi degli
alias installati e carica i file in questo ordine:

```html
<link
  rel="stylesheet"
  href="./node_modules/<spread-sheets esistente>/styles/gc.spread.sheets.css"
/>
<link
  rel="stylesheet"
  href="./node_modules/<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css"
/>
<div id="sheet" style="width: 900px; height: 400px"></div>
<script src="./node_modules/<spread-sheets esistente>/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/<spread-sheets-io esistente>/dist/gc.spread.sheets.io.min.js"></script>
<script>
  const workbook = new GC.Spread.Sheets.Workbook(
    document.getElementById('sheet'),
  );
  workbook.getActiveSheet().setValue(0, 0, 'Totale');
</script>
```

## Comportamento da conoscere

Lo script [`build.mjs`](build.mjs) copia in `dist/` i bundle e i CSS referenziati
da `index.html`, insieme a `app.js`. Il risultato è autosufficiente, senza bundler
né rete. Il typecheck verifica che tutti i file referenziati esistano.

## Sviluppo e manutenzione

Dalla radice del repository:

```bash
npm ci
npm run build
npm run build -w sheetsmith-example-script-tag-umd
npm run typecheck -w sheetsmith-example-script-tag-umd
```

Puoi servire il risultato da `examples/script-tag-umd/dist/` con un server statico
(ad esempio `npx serve dist` dalla cartella dell'esempio).

### Per agenti AI

Per il contratto d'uso consulta i README dei pacchetti in [`packages/`](../../packages)
e le rispettive skill, dove disponibili. Per modificare il repository, segui
[`AGENTS.md`](../../AGENTS.md) e le convenzioni in `.claude/skills/riskapp-*`.
