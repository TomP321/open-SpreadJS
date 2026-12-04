# Traccia designer2 — Fase 5

Ramo `align/designer2`, base `bdcaef4`, working tree iniziale pulito.
Perimetro: risposta del supervisore del 2026-12-04 03:10 (commands e 22 file radice indicati); nessuna modifica a UI o barrel pubblico. Applico B7: refactor meccanico, moduli originali aggregatori, nessuna modifica di contratto, test invariati. Registro separato dalle altre tracce.

## STD-07 — [~] suddivisione
- [x] Tranche 1: comandi foglio, stili, clipboard, data tools e gallery cell styles (`style-actions.ts`, `sheet-actions.ts`, `clipboard-actions.ts`, `data-actions.ts`, `cell-styles.ts`: 1.848 righe). Estratti 47 moduli (max 98 righe) per responsabilità; i cinque file originali sono ora aggregatori espliciti. Separati font, formati, bordi, merge, tab del Format Cells, azioni foglio, paste e stili, data tools, template e gallery stili. Ordine delle operazioni invariato; 82 nomi di export dei cinque aggregatori confrontati prima/dopo, nessuna differenza. Nessuna modifica UI, API, test o gate; nessuna voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [ ] Tranche successive: restanti commands, poi file radice del perimetro.

### Inventario STD-07 (wc -l, >100 righe)
Percorsi relativi a `packages/spread-sheets-designer/lib/`.

| File | Righe iniziali | Righe attuali (wc -l) | Stato |
| --- | ---: | ---: | --- |
| `commands/actions.ts` | 953 | 953 | da fare |
| `commands/cell-styles.ts` | 234 | 6 | diviso |
| `commands/clipboard-actions.ts` | 264 | 6 | diviso |
| `commands/data-actions.ts` | 240 | 6 | diviso |
| `commands/index.ts` | 2169 | 2169 | da fare |
| `commands/insert-shape-aspect.ts` | 194 | 194 | da fare |
| `commands/insert.ts` | 801 | 801 | da fare |
| `commands/sheet-actions.ts` | 454 | 12 | diviso |
| `commands/style-actions.ts` | 656 | 13 | diviso |
| `context-menu-items.ts` | 494 | 494 | da fare |
| `context-menu-registry.ts` | 178 | 178 | da fare |
| `contextual-actions.ts` | 992 | 992 | da fare |
| `contextual-ribbon.ts` | 430 | 430 | da fare |
| `core-internals.ts` | 706 | 706 | da fare |
| `data-engine.ts` | 653 | 653 | da fare |
| `defined-names.ts` | 161 | 161 | da fare |
| `designer-api.ts` | 513 | 513 | da fare |
| `designer-commands.ts` | 909 | 909 | da fare |
| `designer-conditional-formatting.ts` | 557 | 557 | da fare |
| `designer-custom-styles.ts` | 386 | 386 | da fare |
| `designer-events.ts` | 256 | 256 | da fare |
| `designer-file.ts` | 388 | 388 | da fare |
| `designer-shapes.ts` | 662 | 662 | da fare |
| `designer-state.ts` | 673 | 673 | da fare |
| `designer-undo.ts` | 237 | 237 | da fare |
| `find.ts` | 247 | 247 | da fare |
| `function-library.ts` | 575 | 575 | da fare |
| `page-setup.ts` | 326 | 326 | da fare |
| `pivot-designer.ts` | 1266 | 1266 | da fare |
| `pivot-ribbon.ts` | 562 | 562 | da fare |
| `settings-model.ts` | 579 | 579 | da fare |

Riepilogo: 5 divisi, 26 da fare; nessuna eccezione necessaria nella tranche 1. I nuovi moduli non superano le 100 righe.

## STD-09 — [ ] stile TypeScript
Dopo STD-07 sugli stessi file.

## Richieste al supervisore
Nessuna.
