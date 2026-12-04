# Allineamento – eccezioni traccia core2

| File | Regola | Motivo |
| --- | --- | --- |
| `packages/spread-sheets/lib/pdf/pdf-resource-pool.ts` | STD-07 / B7 (111 righe) | Registro unitario delle risorse PDF: classe di 100 righe più import e documentazione, dopo estrazione di rasterizzazione, costruzione dei dizionari e prenotazione stream. Interning, contatori condivisi, ordine dei riferimenti e flush appartengono alla stessa responsabilità; separare ulteriormente richiederebbe frammentare lo stato o introdurre deleghe prive di significato. |
| `packages/spread-sheets/lib/features/cell-type-base.ts` | STD-07 / B7 (122 righe) | Classe pubblica estensibile: 94 righe escludendo import, commenti e vuote, dopo estrazione di parsing, paint, autofit e implementazione editor. Le firme e i callback sul prototipo appartengono allo stesso contratto; dividere ancora richiederebbe cambiare la gerarchia pubblica o frammentare in deleghe senza significato. |
