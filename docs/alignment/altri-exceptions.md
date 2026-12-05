# Eccezioni — traccia altri

## STD-07

| File                                                            | Righe | Regola / motivazione                                                                                      |
| --------------------------------------------------------------- | ----: | --------------------------------------------------------------------------------------------------------- |
| `packages/spread-sheets-barcode/test/addon.test.ts`             |   111 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-charts/test/addon.test.ts`              |   112 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-io/test/task115-drawings.test.ts`       |   216 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-io/test/task115-xlsx.test.ts`           |   235 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-io/test/task128-csv-import.test.ts`     |   108 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-languagepackages/test/addon.test.ts`    |   133 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-pdf/test/addon.test.ts`                 |   106 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-pivot-addon/test/addon.test.ts`         |   118 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-print/test/addon.test.ts`               |   116 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-resources-it/test/resources-it.test.ts` |   120 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-shapes/test/addon.test.ts`              |   110 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/spread-sheets-slicers/test/addon.test.ts`             |   116 | Soglia ~100: B7 consente esclusivamente modifiche ai percorsi di import nei test; suite lasciata intatta. |
| `packages/compat/api-inventory.json`                            | 71132 | Soglia ~100: Inventario API generato: soli dati, nessuna logica eseguibile.                               |
| `packages/compat/test/enum-facts.json`                          |  3163 | Soglia ~100: Fixture generata: soli dati contrattuali, nessuna logica eseguibile.                         |

## STD-09

| File                                   | Regola / motivazione                                                                                                                                                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/compat/scripts/inventory.ts` | Catena di type guard `ts.is…Declaration`: mantenere i predicati AST di TypeScript anziché introdurre uno switch su discriminanti numerici con duplicazione delle guardie/cast; l'inventario resta identico. |
| `packages/compat/scripts/coverage.ts`  | JSDOM, host esclusivamente di sviluppo: mantiene il preesistente `@ts-expect-error` per dichiarazioni mancanti; aggiungere dipendenze/configurazioni è fuori tranche. Il report di riflessione è identico.  |
