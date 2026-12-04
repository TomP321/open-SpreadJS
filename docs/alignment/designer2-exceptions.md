# Eccezioni — traccia designer2

| File (relativo a `packages/spread-sheets-designer/lib/`) | Regola | Motivo |
| --- | --- | --- |
| `commands/insert-shape-aspect.ts` (194 righe) | STD-07, soglia ~100 righe | B7: catalogo di soli dati (mappa delle dimensioni relative delle miniature per preset di forma), senza logica; dividerlo non separerebbe responsabilità. Lasciato invariato. |
