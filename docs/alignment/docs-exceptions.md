# Eccezioni — traccia docs

## STD-11, tranche 1

- `lib/workbook.ts` (879 righe), `lib/worksheet.ts` (1.457), `lib/range.ts` (278): erano già eccezioni STD-07 (facciate pubbliche con deleghe); crescita esclusivamente per JSDoc. Nessun nuovo file supera la soglia di circa 100 righe.
- `designerSerializationMode`, `userColor`, `blocksToText`: presenti nel barrel runtime, ma non nelle dichiarazioni pubblicate preesistenti, che sono intenzionalmente generate dal contratto di compatibilità. Documentati e testati in sorgente; aggiungere nuove dichiarazioni modificherebbe i tipi, vietato da B11 per l'iniezione di JSDoc. Non introdotte firme ulteriori.
- I JSDoc dei membri delle classi modello rimangono nel sorgente; le dichiarazioni ESM/CJS ricevono i JSDoc a livello di classe (B11), senza cambiare il contratto. Gli esempi sono nostri, non derivati dal prodotto di riferimento.
