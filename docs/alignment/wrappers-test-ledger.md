# Ledger test — wrappers

- STD-08 — rollback integrale di 7f8369a dopo il fallimento del gate NodeNext in compat, senza modifiche al gate. `packages/spread-sheets-react/test/lifecycle.test.tsx`, «uses one default sheet and has declarative marker components»: ripristinate le asserzioni originali `new Worksheet({}).render()` e `new Column({}).render()` con atteso null; stessa verifica precedente alla tranche.
- STD-08 — ritirati i due nuovi `test/provider.test.tsx` introdotti esclusivamente per i provider/hook di STD-08 (anch'essi ritirati). Nessun test o asserzione della baseline rimosso; i nuovi test restano recuperabili insieme alla tranche nel commit 7f8369a.
