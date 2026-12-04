# Allineamento – eccezioni traccia core

| File | Regola | Motivo |
| --- | --- | --- |
| `packages/spread-sheets/lib/calc/functions/engineering-unit-data.ts` | STD-07 / B7 (171 righe) | Solo dati: cataloghi statici dei prefissi e dei fattori delle unità di misura (con tipo locale UnitDef); nessuna logica eseguibile di conversione, separata in `engineering-unit-functions.ts`. Il catalogo rimane unitario per conservare chiavi, valori e struttura. |
| `packages/spread-sheets/lib/calc/function-catalog.ts` | STD-07 / B7 (613 righe) | Catalogo statico unitario di metadati dei suggerimenti formula (descrizioni, parametri e indice dei gruppi ripetuti), con relativo tipo; nessuna logica eseguibile. |
| `packages/spread-sheets/lib/calc/functions/common-number-modes.ts` | STD-07 / B7 (120 righe) | Solo tabella statica delle modalità di coercizione delle funzioni; separata da raccolta numeri e opzioni, resta unitaria per mantenere struttura e chiavi. |
| `packages/spread-sheets/lib/calc/italian-language-data.ts` | STD-07 / B7 (451 righe) | Solo dati statici di localizzazione (separatori, letterali e tabella dei nomi di funzione); registrazione idempotente separata nel modulo originario. |
| `packages/spread-sheets/lib/generated/enums.ts` | STD-07 / B7 (3678 righe) | Dichiarazioni enum generate, dati del contratto; il supervisore (2026-12-04 01:05) dispone di non dividere `lib/generated/`. |
| `packages/spread-sheets/lib/event-names.ts` | STD-07 / B7 (173 righe) | Solo dati statici: catalogo dei nomi evento esposto dalla classe Events (campi statici); mantenere unitario conserva identità della classe, ordine e descrittori dei campi. Dispatch e binding sono separati in `event-hub.ts`. |
| `packages/spread-sheets/lib/pivot/pivot-table.ts` | STD-07 / B7 (167 righe) | Rimane il guscio della classe nominale: 35 campi originali nell’ordine di inizializzazione, 52 dichiarazioni private senza codice eseguibile, costruttore e installazione dei metodi. Tutti i 131 metodi e l’accessor sono estratti (moduli ≤100 righe). Dividere ancora le dichiarazioni private richiederebbe cambiare la gerarchia o la visibilità dei membri e quindi il contratto TypeScript o le istanze. |
