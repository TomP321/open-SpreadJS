# Eccezioni — traccia designer2

| File (relativo a `packages/spread-sheets-designer/lib/`) | Regola | Motivo |
| --- | --- | --- |
| `commands/insert-shape-aspect.ts` (194 righe) | STD-07, soglia ~100 righe | B7: catalogo di soli dati (mappa delle dimensioni relative delle miniature per preset di forma), senza logica; dividerlo non separerebbe responsabilità. Lasciato invariato. |
| `context-menu-registry/entries.ts` (144 righe) | STD-07, soglia ~100 righe | B7: catalogo di soli dati (127 voci del registro menu e tipo della voce), separato dalla logica di registrazione; dividerlo non separerebbe responsabilità. |
| `function-library/category-functions.ts` (112 righe) | STD-07, soglia ~100 righe | B7: catalogo di soli dati, elenco ordinato delle funzioni per categoria del dialog; isolato dalla logica di ricerca e localizzazione. |
| `function-library/ribbon-category-functions.ts` (107 righe) | STD-07, soglia ~100 righe | B7: catalogo di soli dati, elenco ordinato delle funzioni per categoria delle gallery ribbon; isolato dalla logica di accesso. |
