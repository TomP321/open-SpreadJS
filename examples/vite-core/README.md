# vite-core

Un'applicazione Vite + TypeScript minimale che utilizza il core senza React.
Il codice importa il pacchetto con il nome di riferimento: l'alias npm permette di
utilizzare Sheetsmith senza modificare i percorsi degli import.

## Installazione

Per usare la stessa configurazione nella tua app, sostituisci i segnaposto con
i nomi completi dei pacchetti che importi già (stesso suffisso).
Vedi la [guida alla migrazione](../../docs/MIGRATION.md).

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "npm:@sheetsmith/spread-sheets@^0.1.0"
  }
}
```

```bash
npm install
```

## Peer dependencies

Il core non richiede React o altri framework. Nel tuo progetto mantieni una sola
istanza del core, installata sotto il nome dell'alias.

## Quick start

Crea un elemento `<div id="sheet" style="height: 400px"></div>` e usa il seguente
codice (sostituisci il segnaposto con il nome dell'alias):

```ts
import { GC } from '<spread-sheets esistente>';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';

const workbook = new GC.Spread.Sheets.Workbook(
  document.getElementById('sheet')!,
);
workbook.getActiveSheet().setFormula(0, 0, '=SUM(1,2)');
```

In [`src/main.ts`](src/main.ts) trovi un esempio di inizializzazione di
`new GC.Spread.Sheets.Workbook(host)`, con CSS di base e tema excel2013white.
L'applicazione mostra valori e formule (`SUM`, `SUMPRODUCT`), formattazione numerica,
stili, selezione e gestione dell'evento `SelectionChanged`.

## Comportamento da conoscere

Nel workspace la dipendenza usa `file:../../packages/spread-sheets` al posto
dell'alias npm: il nome della dipendenza e gli import non cambiano.

## Sviluppo e manutenzione

Dalla radice del repository:

```bash
npm ci
npm run build
npm run build -w sheetsmith-example-vite-core
npm run typecheck -w sheetsmith-example-vite-core
npm run dev -w sheetsmith-example-vite-core
```

Nella tua app Vite puoi usare `npm run dev` per lo sviluppo e `npm run build`
per ottenere il bundle di produzione in `dist/`.

### Per agenti AI

Per il contratto d'uso consulta i README dei pacchetti in [`packages/`](../../packages)
e le rispettive skill, dove disponibili. Per modificare il repository, segui
[`AGENTS.md`](../../AGENTS.md) e le convenzioni in `.claude/skills/riskapp-*`.
