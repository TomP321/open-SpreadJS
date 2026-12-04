# Traccia docsit — ripasso documentazione italiana

Ramo `align/docsit`, base `ff18c3dd`. Ripresa del 2026-12-04: STD-11 / AGT-02
già integrati per i pacchetti assegnati; solo forma e lingua, API e test invariati.
Decisioni vincolanti: piano B11 e risposte del supervisore del 04/12, ore 23:30,
23:40 e 23:50 (lette prima delle modifiche). Riferimenti di stile: README di tofu,
bento e guacamole; JSDoc, skill e AGENTS locali di tofu.

## Tranche

- [x] STD-11 docsit root, app ed esempi — unificare README di root in italiano
  (titolo Sheetsmith, nessuna copia inglese, nessuna GIF); tradurre e riallineare
  i cinque README di app/esempi già presenti. Aggiornare gli esempi d'uso e le
  note obsolete alla realtà degli script e delle API integrate; nessun cambio al codice.
  - Esito: README principale in italiano, titolo Sheetsmith, eliminato README.it.md,
    nessuna copia inglese o GIF; preservate le informazioni storiche e distinte
    dalle misure attuali. Catalogo aggiornato a 19 pacchetti; peer/alias coerenti,
    migrazione import nominati e wrapper funzionali, Designer Ant Design e limiti
    I/O già integrati. Quattro README degli esempi e README del gate drop-in
    tradotti e confrontati con i riferimenti aziendali; corretti i gap storici
    ormai risolti e gli scenari documentati, senza cambiare il gate.
  - Build/typecheck (exit 0, seriali) per `opensheets-example-{script-tag-umd,vite-core,vite-react,vite-designer}`:
    `npm run build -w <ws> --if-present`, `npm run typecheck -w <ws> --if-present`.
    Warning non bloccanti relativi alle direttive `use client` di Ant Design nella build Vite.
    `@opensheets/dropin-check` non ha script build/typecheck; nessuno dei cinque
    workspace privati ha uno script test (`npm test -w <ws> --if-present -- --maxWorkers=4`, exit 0, non applicabile).
  - `npm test -w @opensheets/compat -- --maxWorkers=4`: prima e dopo 4 file / 255 test
    passati, exit 0. `npm run lint`: exit 0. Nessun test toccato; nessun server avviato.
  - `npm pack --dry-run --json -w <ws>`: stessi identici insiemi di percorsi prima/dopo
    per i cinque workspace privati (script-tag 5/5, core 6/6, React 7/7, Designer 6/6,
    drop-in 55/55); nessun pacchetto pubblicabile modificato. `git diff --check`: pulito.
  - File di codice più grandi, invariati (wc -l): `apps/dropin-check/scripts/dropin-check.mjs`
    860, fixture `templates/{h-vite-addons,z-official-addons}/src/main.ts` 118 ciascuna.
    README più grandi: root 432 righe, drop-in 159. La tranche è solo documentale;
    nessuna divisione di sorgenti richiesta.
- [ ] STD-11 / AGT-02 docsit wrapper React e compat (inclusi commenti generati).
- [ ] STD-11 / AGT-02 docsit I/O.
- [ ] STD-11 / AGT-02 docsit add-on (eventualmente due gruppi).

## Richieste al supervisore

Nessuna aperta.
