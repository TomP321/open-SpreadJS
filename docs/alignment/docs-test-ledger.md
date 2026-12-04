# Test ledger — traccia docs

## STD-11 / tranche 1
Nessun test preesistente modificato, rimosso o indebolito. B11 autorizza l'aggiunta di test mancanti:
- Nuovo `packages/spread-sheets/test/public-entry.test.ts` (4 test): identità dei namespace e uso effettivo di Workbook e DataManager, stato della modalità di serializzazione, stabilità del colore utente, conversione ordinata di blocchi di commento con fallback.
- Nuovo `packages/spread-sheets/test/contract-docs.test.ts` (1 test): innesto di JSDoc originali per nome qualificato e confronto delle dichiarazioni senza commenti su una fixture autonoma (stessa sintassi).
