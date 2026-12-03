# Allineamento – eccezioni traccia core

| File | Regola | Motivo |
| --- | --- | --- |
| `packages/spread-sheets/lib/calc/functions/engineering-unit-data.ts` | STD-07 / B7 (171 righe) | Solo dati: cataloghi statici dei prefissi e dei fattori delle unità di misura (con tipo locale UnitDef); nessuna logica eseguibile di conversione, separata in `engineering-unit-functions.ts`. Il catalogo rimane unitario per conservare chiavi, valori e struttura. |
