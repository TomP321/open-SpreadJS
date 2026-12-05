# Core Sheetsmith — istruzioni per chi modifica il motore

Leggi [AGENTS.md](../../../AGENTS.md), [CLAUDE.md](../../../CLAUDE.md) e le
decisioni in [ALIGNMENT-PLAN.md](../../../docs/ALIGNMENT-PLAN.md).
Clean-room, integrità dei test e requisiti prestazionali valgono anche qui.

## Mappa del codice

- `main.ts` e `namespace.ts`: API pubblica e composizione del namespace GC.
  `internals.ts` è il subpath condiviso con gli add-on; non duplicare registri
  mutabili tra entry point. `generated/` contiene contratti generati.
- `workbook.ts`, `worksheet.ts`, `model.ts`: modello e facciata; i gruppi
  `sheet-*.ts` gestiscono celle, stili, selezioni, layout, spostamenti e JSON.
- `structures.ts`: storage sparso, layout degli assi e regioni dirty.
- `rendering.ts`, `rendering-geometry.ts`, `rendering-draw.ts`,
  `rendering-tabs.ts`, `interaction.ts`: viewport canvas e input.
- `events.ts`, `commands.ts`, `command-constants.ts`, `transactions.ts`:
  eventi, comandi e undo/redo.
- `calc/`: motore delle formule ([guida locale](calc/AGENTS.md)).
  `features/`, `data/`, `pivot/`, `tablesheet/`, `report/`, `gantt/`,
  `datacharts/`, `pdf/`: funzionalità specializzate.

## Come aggiungere o correggere una feature

1. Identifica il contratto pubblico e il modulo proprietario. Usa le regole
   clean-room della radice; non introdurre implementazioni parallele negli add-on.
2. Mantieni storage sparso e hit-testing sugli assi; non percorrere l'intera
   griglia virtuale per un cambio locale. Disegna solo il viewport, aggrega
   repaint, eventi e ricalcolo secondo le rispettive sospensioni.
3. Per scritture del modello usa i percorsi esistenti di celle/comandi:
   preserva dirty tracking, binding, dipendenze calc, eventi e undo/redo.
   Verifica anche serializzazione (`serialization.ts`, `sheet-serialization.ts`).
4. Il core non dipende da React/antd: è l'eccezione canvas approvata dal
   supervisore. Mantieni il contratto del modello indipendente dal rendering.
5. Aggiungi il test in `../test/` (es. `model.test.ts`, `commands.test.ts`,
   `serialization.test.ts`, `rendering.test.ts`). Per modifiche a percorsi
   critici controlla anche `performance.test.ts` e `calc/performance.test.ts`.

Dalla radice: `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`,
oltre ai gate comuni sequenziali. API, migrazioni e changelog seguono la radice.
