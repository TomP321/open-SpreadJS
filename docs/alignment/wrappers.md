# Traccia wrappers — align/wrappers

## Item (ordine del supervisore, risposta 2026-12-04 08:25)
- [x] STD-08 — FC, context, provider e hook dei due wrapper
  - [x] Tranche 1 (2026-12-04): lifecycle e accesso programmatico di SpreadSheets/Worksheet/Column e Designer. Prop generate e JSX dichiarativo invariati; breaking solo per accesso alla classe React. Provider opzionale per mantenere l'uso standalone; hook pubblico nullable prima del mount, throw fuori provider; un host per provider. Nessuna sottoscrizione alle celle. Lifecycle commit-phase temporaneamente con layout effect per conservare React 18/19 e StrictMode; STD-06 separato nella prossima sessione. Estrazione della logica imperativa in controller interno; STD-07/09 restano tranche separate. Test di comportamento intatti; migrata solo asserzione sulla costruzione delle classi marker, secondo risposta del supervisore.
    - Esito: quattro componenti FC; controller workbook interno; provider, context e hook pubblici con writer privato per ciascun wrapper. README e changelog con migrazione classe → JSX + callback/hook. `props.ts` invariato. Ledger test aggiornato.
    - Gate seriali: `npm run build -w @opensheets/spread-sheets-react`, `npm run typecheck -w @opensheets/spread-sheets-react`, `npm test -w @opensheets/spread-sheets-react -- --maxWorkers=4` exit 0, 2 file/10 test → 3 file/12 test; gli stessi tre comandi per `@opensheets/spread-sheets-designer-react` exit 0, 1 file/1 test → 2 file/3 test. `npm run lint` exit 0.
    - `npm test -w @opensheets/compat -- --maxWorkers=4`: prima 4 file/255 test verdi, dopo 3 file verdi + 1 fallito (254/255); unica failure consentita dalla risposta supervisor sulle firme di classe, dettagli sotto. Prima del retry risolto nel wrapper un problema di d.ts inferito (`GC` namespace usato come tipo) annotando il ritorno dell'hook; retry con sole quattro diagnostiche `new` attese. Nessun test del compat modificato. `npm run typecheck -w @opensheets/compat` exit 0 (vincoli sulle prop generati invariati).
    - File sorgente residui più grandi (`wc -l`): `lib/props.ts` 166 (generato/esente); `lib/WorkbookController.tsx` 145 (da dividere in STD-07); `test/lifecycle.test.tsx` 118 (gate, non codice pubblicato).
- [ ] STD-06 — lifecycle senza effect
- [ ] STD-07 — separazione file di codice
- [ ] STD-09 — stile TypeScript e naming

## Richieste al supervisore

- [ ] STD-08 — `packages/compat/test/resolution.test.ts`, «typechecks aliased ESM and export= CommonJS consumers with NodeNext resolution»: atteso array diagnostiche `[]`, ottenute quattro diagnostiche identiche «'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.» (tre costruzioni ESM, una CJS). Proposta minima: sostituire le quattro costruzioni con assegnazioni tipizzate su `React.ComponentProps<typeof SpreadSheets>`, `typeof Worksheet`, `typeof Column` e `typeof Components.SpreadSheets`, preservando import alias ESM/CJS, programma NodeNext e asserzione `diagnostics === []`. Adattare i test dei tipi solo secondo la risposta del supervisore del 2026-12-04 08:25; fuori perimetro, non modificati.
