# Registro traccia designer — align/designer

Ripresa 2026-12-04, base ec36e81 (STD-03), working tree pulito. STD-02/03 e CFG-04/06 già integrati nella base: barrel `lib/main.ts`, wrapper named export, Vite library mode. Le decisioni B1–B7 sono vincolanti.

## Avanzamento

- [~] STD-04 — stack e controlli Ant Design
  - [x] tranche 1: fondazione peer React/ReactDOM/Ant Design/dayjs per Designer e i due wrapper, installazione dei peer nei consumer drop-in.
  - [x] tranche 2: esternalizzazione dei peer nei bundle ESM/CJS (risposta del supervisore 2026-12-04 00:20).
  - [ ] tranche successive: migrazione dei dialoghi e controlli Ant Design: shell dialoghi/message box/export, controlli generici dei template, dialoghi specializzati, ribbon/pannelli/menu/backstage/status bar.
- [ ] STD-05 — tema
- [ ] STD-06 — lifecycle
- [ ] STD-08 — context, hook, FC
- [ ] STD-10 — date UI
- [ ] STD-07 — inventario e divisioni
- [ ] STD-09 — stile TypeScript

La prima tranche prepara i peer prima di introdurre controlli Ant Design, per non aggiungere dipendenze implicite. I controlli/dialoghi restano alle tranche successive. 

### STD-04 — tranche 1, 2026-12-04

- Dichiarati i quattro peer in tutti e tre i pacchetti; React/ReactDOM >=18.3.1 (range esistente dei wrapper), antd ^6.7.2 (peer React/DOM >=18.0.0 da registry) e dayjs ^1.11.23. DevDependency di antd/dayjs in root, documentazione README dei tre pacchetti, nuovi peer nei manifest delle fixture c-vite-designer (riusata da u-umd-designer), b-vite-react e f-umd-react. Nessuno scenario, test o asserzione modificato.
- `npm install --ignore-scripts --no-audit --no-fund --fetch-retries=1` exit 0; lockfile: 69 nuove dipendenze transitive/direct, metadato dev di csstype, peer e devDependency sopra, nessun altro aggiornamento. `npm ls react react-dom antd dayjs --all --json` exit 0; nel lock/tree una sola istanza installata per ciascuna: React/ReactDOM 19.3.1, antd 6.7.2, dayjs 1.11.23. La verifica dell'assenza di React nel bundle resta da fare: i manifest da soli non esternalizzano il codice.
- Verifiche sequenziali sul clone:

  | Workspace | build | typecheck | test (--maxWorkers=4) prima → dopo |
  | --- | --- | --- | --- |
  | @opensheets/spread-sheets-designer | 0 | 0 | 125 file / 1106 test → 125 / 1106 (0) |
  | @opensheets/spread-sheets-designer-react | 0 | 0 | 1 file / 1 test → 1 / 1 (0) |
  | @opensheets/spread-sheets-react | 0 | 0 | 2 file / 10 test → 2 / 10 (0) |

  `npm run lint`: 0. `git diff --check`: 0. Core non toccato; gate drop-in completo e visuali riservati al supervisore.
- STD-04 resta in corso: prima dei controlli Ant Design occorre esternalizzare il bundle Designer (vedi sotto). I controlli potranno poi essere migrati per gruppi; nessuna modifica al comportamento in questa tranche.

### STD-04 — tranche 2, 2026-12-04 [x]

- Perimetro: configurazioni Vite dei tre workspace React/Designer e helper condiviso `vite.library.mts`, espressamente autorizzati dal supervisore; nessun cambio a source UI, API, manifest, test o gate. I peer e tutti i loro subpath saranno esterni nei formati npm; compilazione script-tag invariata (Designer standalone, wrapper con shim per la React del consumer).
- Baseline dalla tranche 1: Designer 125 file/1106 test, Designer React 1/1, React 2/10. Pack a secco prima della modifica (byte, `npm pack --dry-run --json --ignore-scripts -w <ws>`):

  | Workspace | ESM | CJS | Script-tag min | File pack | Byte unpacked |
  | --- | ---: | ---: | ---: | ---: | ---: |
  | Designer | 3485663 | 3487354 | 4486083 | 11 | 13576711 |
  | Designer React | 916 | 2055 | 2185 | 9 | 15711 |
  | React | 8541 | 9830 | 7070 | 8 | 52042 |

- Externals ESM/CJS: espressione condivisa `reactPeerExternal` per i quattro package e tutti i subpath, applicata nei tre workspace. Il flag `browserBundledReact` limita la define di React alla build browser; alias e script-tag restano invariati.
- Pack dopo la modifica (byte):

  | Workspace | ESM | CJS | Script-tag min | File pack | Byte unpacked |
  | --- | ---: | ---: | ---: | ---: | ---: |
  | Designer | 2371078 | 2503085 | 4486083 | 11 | 11477857 |
  | Designer React | 916 | 2055 | 2185 | 9 | 15711 |
  | React | 8541 | 9830 | 7070 | 8 | 52042 |

  Elenco dei file nei tre pack identico; tutti e sei i checksum SHA-256 delle dichiarazioni `.d.ts`/`.d.cts` invariati. Il Designer riduce ESM di 1114585 byte e CJS di 984269 byte. Grep mirato esclusivamente ai sei artefatti npm OpenSheets: Designer importa/richiede `react`, `react-dom/client`, `react/jsx-runtime`; wrapper Designer `react`, wrapper React `react` e `react/jsx-runtime`. Nessun marker dei sorgenti React/ReactDOM inclusi nel bundle. Ant Design e dayjs non sono ancora importati dalla UI, ma sono esterni per configurazione (anche subpath). Dimensioni script-tag invariate; nessuna lettura dei minificati.
- Verifiche sequenziali:

  | Workspace | build | typecheck | test (--maxWorkers=4) prima → dopo |
  | --- | --- | --- | --- |
  | @opensheets/spread-sheets-designer | 0 | 0 | 125 file / 1106 test → 125 / 1106 (0) |
  | @opensheets/spread-sheets-designer-react | 0 | 0 | 1 file / 1 test → 1 / 1 (0) |
  | @opensheets/spread-sheets-react | 0 | 0 | 2 file / 10 test → 2 / 10 (0) |

  `npm run lint`: 0; `git diff --check`: 0. Totale 128 file / 1117 test prima e dopo; nessun test toccato (nessuna voce nel test ledger). Core non toccato. Gate drop-in/visuali riservati al supervisore.
- Eccezione script-tag e migrazione peer registrate rispettivamente in `designer-exceptions.md` e `designer-changelog.md`. STD-04 resta [~]; prossima tranche: shell dei dialoghi/message box/export, senza anticipare STD-05.

## Richieste al supervisore

- STD-04 (risolta — risposta 2026-12-04 00:20, applicata nella tranche 2): autorizzare l'adeguamento dei `vite.config.ts` dei wrapper e del Designer (AGENTS.md esclude il tooling). Il Designer passa oggi `bundledReact: true` a `vite.library.mts`; occorre rendere esterni anche i subpath React, antd e dayjs. Il bundle script-tag standalone attualmente incorpora React e il template `u-umd-designer/index.html` non carica React/ReactDOM: per eliminare la copia interna servono globali forniti dal consumer, quindi una modifica al caricamento degli script del gate autorizzata dal supervisore (B5 oggi permette solo l'installazione dei peer). Non alterare il gate in questa tranche.
- STD-04 (risolta — risposta 2026-12-04 00:20, voce in designer-changelog.md): aggiungere al CHANGELOG.md di root, fuori perimetro, la voce [Unreleased] breaking per i nuovi peer: prima `npm install @opensheets/spread-sheets-designer` (React interna) / wrapper con React e ReactDOM; dopo installare anche `react react-dom antd dayjs` nel consumer (React >=18.3.1).
