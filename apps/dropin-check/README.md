# @opensheets/dropin-check

App di verifica della distribuzione dei pacchetti: installa tarball locali con i nomi attesi da piccole applicazioni, le compila con TypeScript ed esegue verifiche di comportamento e rendering in Chromium.

## Installazione

Dalla root del workspace:

```bash
pnpm install
pnpm -r build
pnpm setup:compare
```

## Quick start

```bash
pnpm dropin:check -- --pack
pnpm dropin:check
```

Il primo comando produce i tarball e avvia la verifica; il secondo riusa quelli in `.probe/t52/tarballs`.
Se vuoi eseguire solo alcuni casi:

```bash
node apps/dropin-check/scripts/dropin-check.mjs --pack --only a-vite-core,e-umd-script
```

## Comportamento da conoscere

- È un controllo opzionale, non fa parte di `pnpm -r test`. Al primo avvio serve la rete per installare le dipendenze delle app di prova (cache in `.probe/t52/npm-cache`). Non pubblica pacchetti.
- Gli alias per il registry hanno questa forma:

```json
{ "dependencies": { "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1" } }
```

  npm non permette alias `npm:` verso tarball locali. Per il test il valore diventa una specifica `file:` verso il tarball: chiavi, import e contenuto restano invariati.
- I risultati sono salvati in `.probe/t52/dropin-report.json` e le schermate in `.probe/t52/screenshots/`.
- Il Designer ora risolve lo stesso core dell'app senza bridge (GAP-52-1/2 chiusi); i wrapper React hanno bundle per script tag (GAP-52-3 chiuso per la libreria). Il ramo globale dei bundle di riferimento presenta ancora problemi; il confronto è informativo e non blocca il controllo.
- I run di riferimento usano un'origine localhost reale, intercettata da Playwright senza server in ascolto: senza origine il core di riferimento può creare zero fogli. Il core della libreria include già i grafici.
- Nel run di riferimento con tutti gli add-on, il paginator può lanciare un errore, gli slicer possono non registrarsi e le formule barcode possono non produrre un record (interop del bundler); `GC.Pivot` non è disponibile come namespace radice nei moduli del riferimento. Vedi STATUS.md, TASK 76.

## Casi principali

| Caso | Che cosa verifica |
| --- | --- |
| a-vite-core | TypeScript, core e CSS |
| b-vite-react | Wrapper React |
| c-vite-designer | Designer e risorse inglesi |
| d-cjs-node | CommonJS in Node e bundle browser |
| e-umd-script | Script tag, globale GC e IO |
| f-umd-react | Wrapper React senza bundler |
| c-umd-ours | Designer senza bundler |
| g-vite-barcode | Registrazione delle formule barcode |
| h-vite-addons | Caricamento di tutti gli add-on, grafico, forma, slicer, pivot e anteprima |
| Varianti di riferimento | Confronto informativo sullo stesso codice applicativo |

## Criteri di verifica

- Le asserzioni sui dati (formulaValue, chartCount, sheetName, getText, ioMethods) sono esatte; verifica anche l'identità del workbook tramite findControl e instanceof.
- Il canvas deve contenere almeno 2.000 pixel diversi dallo sfondo; le esecuzioni storiche valide avevano 155.022–167.931 pixel.
- Il Designer deve avere almeno un contenitore e un canvas, almeno otto delle nove schede ribbon previste, almeno 100 comandi e l'etichetta Bold nelle risorse. I conteggi DOM e il numero di comandi sono registrati per confronto, non soglie.
- I run del componente di riferimento non determinano il superamento del controllo. La parità visiva è verificata separatamente dalle app di confronto.

## Sviluppo e manutenzione

Il runner è `scripts/dropin-check.mjs`, le app di prova sono in `templates/`.
Consulta [STATUS.md](../../docs/STATUS.md) per lo storico delle differenze.

### Per agenti AI

Segui [AGENTS.md](../../AGENTS.md): non modificare le soglie per far passare le verifiche.
