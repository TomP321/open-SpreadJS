# Eccezioni motivate agli standard Sensei

| File / ambito | Regola | Motivazione |
| --- | --- | --- |
| `packages/spread-sheets*`, `apps/playground` | Playground in `src/` per libreria | Il monorepo condivide un unico playground; replicarlo nei 19 pacchetti pubblicabili duplicherebbe codice e scenari (decisione B2). |
