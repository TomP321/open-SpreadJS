# Allineamento – eccezioni traccia core2

| File | Regola | Motivo |
| --- | --- | --- |
| `packages/spread-sheets/lib/pdf/pdf-resource-pool.ts` | STD-07 / B7 (111 righe) | Registro unitario delle risorse PDF: classe di 100 righe più import e documentazione, dopo estrazione di rasterizzazione, costruzione dei dizionari e prenotazione stream. Interning, contatori condivisi, ordine dei riferimenti e flush appartengono alla stessa responsabilità; separare ulteriormente richiederebbe frammentare lo stato o introdurre deleghe prive di significato. |
