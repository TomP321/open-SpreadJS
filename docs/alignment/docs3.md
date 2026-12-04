# Traccia docs3 — Designer e risorse

Branch `align/docs3`, fase 5 autorizzata; baseline working tree pulito. Criteri B11/B12 e risposta del supervisore del 2026-12-04 22:50 applicati progressivamente. Nessun cambio di contratto né di comportamento; testi nuovi neutrali.

## STD-11

- [x] 01 — Designer: registro e API dei dialoghi, template e message box (2026-12-04).
- [ ] 02 — Designer: istanza, namespace, lifecycle ed eventi.
- [ ] 03 — Designer: ribbon, configurazione, comandi, tipi delle liste e formati.
- [ ] 04 — Designer: tema, risorse, provider/context/hook e completamento README.
- [ ] 05 — Risorse Designer EN.
- [ ] 06 — Risorse Designer IT.

### Tranche 01 — esito

- Documentati 15 export alle dichiarazioni, inclusi entrambi gli overload delle funzioni di apertura; verificata la presenza di tutti e 15 i JSDoc nell'entry dei tipi prodotta dalla build. Nessuna firma, valore o istruzione di runtime modificata.
- README: setup condiviso con il core e peer UI, esempio di registrazione/apertura di un dialogo con validazione e scrittura nel workbook, esempio di message box con distinzione tra No e Cancel, bundle browser autosufficiente per la UI. Nessun breaking proprio di questa tranche; migrazione generale, config e provider saranno completati nelle tranche successive.
- Inventario export → test (tutti in `packages/spread-sheets-designer/test/`):

| Export | Test |
| --- | --- |
| TemplateNames | public-dialogs.test.ts (lookup Format Cells) |
| registerTemplate | public-dialogs.test.ts (registrazione custom) |
| getTemplate | public-dialogs.test.ts (clone indipendente e assenza) |
| showDialog | public-dialogs.test.ts (binding, validazione, errore) |
| closeDialog | public-dialogs.test.ts (submit, cancel) |
| showMessageBox | public-dialogs.test.ts (config e risposta) |
| IComponentBaseOption | public-dialogs.test.ts (className del controllo) |
| IBindingComponentBaseOption | public-dialogs.test.ts (bindingPath e modifica draft) |
| IComponentDialogButtonOption | public-dialogs.test.ts (footer tipizzato); dialog-host-lifecycle.test.ts (stato footer e tab) |
| IDialogTemplate | public-dialogs.test.ts (template registrato e montato) |
| IComponentRenderType | public-dialogs.test.ts (TextEditor e binding live) |
| ITemplateConfig | public-dialogs.test.ts (expectTypeOf; tipo descrittivo, verificato con typecheck) |
| MessageBoxButtons | public-dialogs.test.ts (yesNoCancel) |
| MessageBoxIcon | public-dialogs.test.ts (warning) |
| MessageBoxResult | public-dialogs.test.ts (no/cancel); task160-alert-cancel.test.ts |

- Verifiche sequenziali tutte exit 0: `npm run build -w @opensheets/spread-sheets-designer` (warning noti sulle direttive dei moduli UI), `npm run typecheck -w @opensheets/spread-sheets-designer`, `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4 test/public-dialogs.test.ts` (1 file, 5 test), `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` (baseline 202 file / 1451 test → finale 203 file / 1456 test, entrambi verdi; messaggi canvas jsdom noti), `npm run lint`.
- `npm run coverage:api` prima e dopo exit 0: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (tutti 100%); report tracciato identico.
- File: 4 sorgenti (solo JSDoc), 1 README, 1 test nuovo, 4 registri. Maggiori file sorgente rimasti, wc -l: Designer resources.ts 3640 (dati), risorse IT resources.ts 3399 (dati), styles.css 1642 (CSS), designer.ts 1473 (classe API), names-generated.ts 1465 (dati), insert-shape-aspect.ts 194, context-menu-registry-data.ts 144 (catalogo), designer-registry.ts 134 (solo JSDoc aggiunti; eccezione B11.5). File di test nuovo 100 righe.
- Neutralità testi: grep case-insensitive dei tre nomi/marchi vietati su README modificato e registri docs3: zero risultati; campi testuali dei tre manifest nel perimetro: zero. Nei due README delle risorse rimangono riferimenti preesistenti, da trattare nelle rispettive tranche. Scansione dei README, CHANGELOG, docs e SKILL tracciati dell'intero clone (escluse guide operative): 55 file con occorrenze (2 nel perimetro, 53 fuori); 217 file di codice/test/script/guide locali nel perimetro contengono riferimenti tecnici preesistenti ammessi. Pulizia globale di competenza del supervisore, come da risposta; nessun file fuori perimetro modificato.
- Prossima tranche: 02 — istanza, namespace, lifecycle ed eventi.

## AGT-02

- [ ] Designer.
- [ ] Risorse EN.
- [ ] Risorse IT.

## Richieste al supervisore

- Nessuna nuova richiesta bloccante. Verifica globale di neutralità da completare sul ramo di integrazione a cura del supervisore.
