# Eccezioni — traccia docsit

- `packages/spread-sheets-react/lib/props.ts` (182 righe, prima 166): B7/B11,
  file di sole firme generate. Le quattro annotazioni JSDoc aggiungono 16 righe;
  non si spezza il contratto dei tipi.
- Rigenerazione delle prop limitata alle quattro interfacce già versionate:
  `packages/compat/scripts/generate.ts` rigenera anche enum, stubs e contratto
  del core (fuori perimetro). Il generatore completo contiene inoltre un import
  del core differente da quello versionato in `props.ts`, residuo preesistente:
  non lo si modifica in un intervento limitato ai commenti. La parte del
  generatore che applica i JSDoc è stata eseguita separatamente sulle firme
  versionate, preservando gli import. Output verificato identico al file
  aggiornato; AST senza commenti invariato.
- `packages/spread-sheets-io/lib/install.ts` (106 → 106 righe): confermata
  l'eccezione B11.5 già registrata in `docs2-exceptions.md`. La traduzione del
  JSDoc e dei commenti non aumenta le righe; nessuna nuova suddivisione.
