# Registro allineamento — traccia altri

Branch: `align/altri` (base `ec36e81`); working tree iniziale pulito.

## STD-07 — Suddividere file monolitici

- [x] Tranche 1 — I/O: separare lettura/scrittura XLSX e SJS, scanner XML, disegni, feature e stili, installazione. 1.558 righe iniziali nei sette file sopra soglia; API e test immutati. Baseline storica e locale: 10 file, 55 test.


  - Separati per responsabilità: parser XML generico/scanner/righe; disegni, chart e anchor/base64; validazioni, formattazione condizionale, tabelle, commenti e hyperlink; colori/formati e lettori/scrittori stili; conversione SJS nodi/stili; import metadata e partial values; lettura XLSX, opzioni vista, serializzazione righe e metadata del pacchetto.
  - 7 sorgenti esistenti divisi, 33 moduli interni aggiunti. Entry point invariato; gli export dei vecchi moduli restano accessibili. Nessuna modifica a test, gate o API pubblica, nessun formatter; nessuna nuova allocazione per cella. Le verifiche sono state eseguite in sequenza.
  - `npm run build -w @opensheets/spread-sheets-io` — OK (ESM, CJS, UMD e tipi).
  - `npm run typecheck -w @opensheets/spread-sheets-io` — OK.
  - `npm test -w @opensheets/spread-sheets-io -- --maxWorkers=4` — OK: 10 file / 55 test prima e dopo.
  - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts` — OK: 4 file, 39 test.
  - `npm run lint` — OK.
  - File I/O più grandi dopo la tranche (`wc -l`): `xlsx-write-rows.ts` 95, `xlsx-read.ts` 91, `install.ts` 89, `drawing-write.ts` 87, `xlsx-write.ts` 86. Nessun sorgente I/O sopra 100.
  - Prossima tranche STD-07: `packages/compat/scripts/coverage.ts` (257 righe), unico sorgente ancora da fare; attenzione a non cambiare la misura di coverage. Tranche ridotta perché il resto del perimetro è già sotto soglia.

### Inventario STD-07 (wc -l, iniziale → attuale)

| File | Righe (prima → dopo) | Stato |
|---|---:|---|
| `packages/compat/scripts/coverage.ts` | 257 | da fare |
| `packages/spread-sheets-io/lib/drawings.ts` | 386 → 12 | diviso |
| `packages/spread-sheets-io/lib/features.ts` | 179 → 5 | diviso |
| `packages/spread-sheets-io/lib/install.ts` | 129 → 89 | diviso |
| `packages/spread-sheets-io/lib/sjs.ts` | 113 → 78 | diviso |
| `packages/spread-sheets-io/lib/styles.ts` | 170 → 4 | diviso |
| `packages/spread-sheets-io/lib/xlsx.ts` | 356 → 3 | diviso |
| `packages/spread-sheets-io/lib/xml.ts` | 225 → 37 | diviso |

I file di test non sono oggetto di suddivisione (B7: solo percorsi import modificabili); inventario separato per trasparenza.

| Test | Righe | Stato |
|---|---:|---|
| `packages/spread-sheets-barcode/test/addon.test.ts` | 111 | eccezione motivata (B7) |
| `packages/spread-sheets-charts/test/addon.test.ts` | 112 | eccezione motivata (B7) |
| `packages/spread-sheets-io/test/task115-drawings.test.ts` | 216 | eccezione motivata (B7) |
| `packages/spread-sheets-io/test/task115-xlsx.test.ts` | 235 | eccezione motivata (B7) |
| `packages/spread-sheets-io/test/task128-csv-import.test.ts` | 108 | eccezione motivata (B7) |
| `packages/spread-sheets-languagepackages/test/addon.test.ts` | 133 | eccezione motivata (B7) |
| `packages/spread-sheets-pdf/test/addon.test.ts` | 106 | eccezione motivata (B7) |
| `packages/spread-sheets-pivot-addon/test/addon.test.ts` | 118 | eccezione motivata (B7) |
| `packages/spread-sheets-print/test/addon.test.ts` | 116 | eccezione motivata (B7) |
| `packages/spread-sheets-resources-it/test/resources-it.test.ts` | 120 | eccezione motivata (B7) |
| `packages/spread-sheets-shapes/test/addon.test.ts` | 110 | eccezione motivata (B7) |
| `packages/spread-sheets-slicers/test/addon.test.ts` | 116 | eccezione motivata (B7) |

### Dati generati >100 righe (wc -l)

| File | Righe | Stato |
|---|---:|---|
| `packages/compat/api-inventory.json` | 71132 | eccezione motivata (soli dati) |
| `packages/compat/test/enum-facts.json` | 3163 | eccezione motivata (soli dati) |

## STD-09 — Stile TypeScript

- [ ] Da iniziare dopo STD-07.

## Richieste al supervisore

Nessuna.
