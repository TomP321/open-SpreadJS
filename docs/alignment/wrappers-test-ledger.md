# Ledger test — wrappers

- STD-08 — `packages/spread-sheets-react/test/lifecycle.test.tsx`, «uses one default sheet and has declarative marker components»: prima `new Worksheet({}).render()` e `new Column({}).render()` con atteso null; dopo mount React separato di ciascun marker con atteso DOM vuoto. Motivo: i marker non sono più classi; stesso contratto di non-rendering DOM. Tutte le asserzioni sul workbook restano invariate.

- STD-08 — nuovi `test/provider.test.tsx` nei due wrapper: copertura dei nuovi hook (istanza live, null a smontaggio, throw fuori provider, cleanup StrictMode; core: nessun render per edit di cella). Nessuna asserzione preesistente modificata.
