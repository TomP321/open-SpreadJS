# Registro traccia designer — align/designer

Ripresa 2026-12-04, base ec36e81 (STD-03), working tree pulito. STD-02/03 e CFG-04/06 già integrati nella base: barrel `lib/main.ts`, wrapper named export, Vite library mode. Le decisioni B1–B7 sono vincolanti.

## Avanzamento

- [~] STD-04 — stack e controlli Ant Design
  - [x] tranche 1: fondazione peer React/ReactDOM/Ant Design/dayjs per Designer e i due wrapper, installazione dei peer nei consumer drop-in.
  - [x] tranche 2: esternalizzazione dei peer nei bundle ESM/CJS (risposta del supervisore 2026-12-04 00:20).
  - [!] tranche 3: dialogo Save File — bloccata dal TS2430 di @rc-component/image (import antd), codice ripristinato.
  - [!] tranche 4: diagnosi delle alternative peer — nessuna combinazione verificata compatibile con React 19 / TypeScript strict.
  - [x] tranche 5: completamento dichiarazione dei peer nei consumer interni (playground, designer-compare, esempi vite-designer/vite-react) e verifica della praticabilità dei subpath antd.
  - [x] tranche 6: applicare decisione 00:55 sul typecheck e riprendere il dialogo Save File (Modal, Input, Select, Button antd).
  - [x] tranche 7: MessageBoxHost e test accessibilità shell (decisione 00:55 punto 5).
  - [x] tranche 8: footer generico DialogHost (pulsanti Ant Design, stati e azioni).
  - [x] tranche 9: shell DialogHost variante sheet (Paste Special).
  - [x] tranche 10: shell DialogHost modale standard (Modal, close, drag e focus).
  - [x] tranche 11: shell DialogHost modeless (Find/Replace e template con modal: false).
  - [!] tranche 12: editor generici TextEditor, TextArea e NumberEditor — ResizeObserver obbligatorio per Input.TextArea antd, non disponibile in jsdom; ripristinata.
  - [x] tranche 13: editor generici TextEditor e NumberEditor (Input antd), esclusa TextArea.
  - [x] tranche 14: RangePickButton e RangePickerEditor (Input/Button Ant Design).
  - [x] tranche 15: ripresa TextArea generico e setup ResizeObserver jsdom autorizzato (decisione 02:35 punto 7).
  - [ ] tranche successive: altri controlli generici dei template, dialoghi specializzati, ribbon/pannelli/menu/backstage/status bar.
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

### STD-04 — tranche 3, 2026-12-04 [!]

- Perimetro tentato: host interno Save File, campo nome, scelta tipo, pulsanti e shell. Obiettivo: mantenere il risultato `{ fileName, excelFileType }` / `null`, risorse, suffissi, tasti Enter/Escape e restore del focus. Baseline Designer 125 file/1106 test (tranche 2).
- Il message box e DialogHost saranno trattati separatamente: la Modal antd emette `aria-modal=true` e usa `aria-labelledby`; il test sorgente task130 vincola il markup precedente. Non modificare quelle asserzioni senza decisione del supervisore. La migrazione Save File ha già `aria-modal=true` nel controllo originale; la sostituzione conserva il nome accessibile tramite il titolo.
- Tentata migrazione a Modal, Input, Select e Button antd, con ref callback per ascolto tastiera e focus, rimozione del key e del CSS specifico. Adattamento esclusivamente dei selettori e interazioni native del Select nel test SaveFileHost (B5.2).
- Blocco riproducibile: `npm run typecheck -w @opensheets/spread-sheets-designer` exit 2 sia con import dal barrel `antd` sia dai singoli subpath `antd/es/{button,flex,input,modal,select,typography}`. Errore in `node_modules/@rc-component/image/es/PreviewGroup.d.ts(6,18)`: TS2430, `GroupPreviewConfig` non estende correttamente `InternalPreviewConfig`: `imageRender` richiede `current: number` ma il tipo base ammette `current?: number` (atteso compatibile, ottenuto number | undefined non assegnabile a number). `npm ls @rc-component/image --all`: antd@6.7.2 → @rc-component/image@1.10.1. Il typecheck di baseline è verde dopo il ripristino. Non si modifica skipLibCheck, non si patchano node_modules o tipi del pacchetto, né si introducono cast per aggirare il controllo.
- Tentativo di test mirato `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4 test/task128-file-ui.test.ts`: exit 1, 12/14 passati. «shows File Name + File Type combo with the trial labels and Excel type options»: attesi i 4 nomi Excel, ottenuto [] (ArrowDown non ha aperto il popup antd). «OK hands back the typed name + chosen file type; a localized tree renames the dialog»: atteso selezionare l'opzione XLSM per verificare il callback, ottenuto `undefined` sull'elemento e TypeError su click prima dell'asserzione del callback. Il test non è stato indebolito né ulteriormente adattato, dato il blocco TS indipendente.
- Ripristinati integralmente tutti i sorgenti e il test; eliminato il nuovo file interno. Nessun cambio mantenuto a test, API, lock, configurazioni o changelog; nessuna voce nel test ledger (test invariati). `git diff --exit-code -- packages/spread-sheets-designer`: 0. Niente server o visuali.
- Verifiche dopo ripristino: typecheck 0, build 0, test (--maxWorkers=4) 0 — 125 file / 1106 test → 125 / 1106, lint root 0, git diff --check 0. I gate della baseline ripristinata sono tutti verdi.
- Prossima tranche: risolvere la dipendenza antd prima di riprendere la migrazione UI; il blocco potrebbe ripetersi a ogni primo import antd.

### STD-04 — tranche 4, 2026-12-04 [!]

- Ripresa: ramo `align/designer`, base 00b7d4e, working tree pulito. Nelle risposte del supervisore è presente solo quella delle 00:20 già applicata; nessuna decisione nuova sulle due richieste aperte della tranche 3.
- Perimetro: verifica di una via d'uscita dal blocco di tipizzazione prima di riprendere i dialoghi. Nessun sorgente, test, manifest, lock o configurazione modificato. Solo pacchetti npm non ufficiali SpreadJS esaminati, nella cache indicata da `npm_config_cache`.
- `npm view antd version`: 6.7.2 (già installata); dipendenza `@rc-component/image` ~1.10.0. `npm view @rc-component/image versions --json` conferma come uniche versioni ammesse 1.10.0 e 1.10.1. Ispezione delle dichiarazioni pubblicate (`npm pack @rc-component/image@1.10.0`): entrambe presentano lo stesso conflitto TS2430 tra `GroupPreviewConfig.imageRender` (richiede `current: number`) e `InternalPreviewConfig.imageRender` (ammette `current?: number`). Un override su 1.10.0 non risolve.
- Verificate anche le dichiarazioni pubblicate di @rc-component/image 1.9.0, 1.8.0, 1.7.1, 1.6.0 e 1.5.3: identica incompatibilità. I range della dipendenza nelle release antd 6.7.x/6.6.x, 6.5.4/6.4.5/6.3.7, 6.3.0/6.2.x e 6.1.4 puntano rispettivamente alle serie 1.10.x, 1.9.x, 1.6.x e 1.5.x. Non è stata individuata una correzione compatibile nello stesso major.
- Alternativa verificata in fixture isolata e temporanea sotto la cache npm, senza modificare il workspace: antd 5.29.3 (ultimo 5.x), React/ReactDOM 19.3.1, @types/react 19.3.3, @types/react-dom 19.3.0, dayjs 1.11.23, TypeScript 5.9.3. `npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --save-exact ...`: 0. Una probe TSX che importa e usa Modal (destroyOnHidden), Input, Select, Button e theme.useToken: `tsc check.tsx --noEmit --strict --skipLibCheck false --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --esModuleInterop --jsx react-jsx`: 2. Atteso compilazione senza diagnostica, ottenuti TS2503 (namespace JSX assente nelle dichiarazioni rc-field-form e rc-select), TS2430 (rc-picker PickerPanel, DateType | null | undefined vs DateType | undefined), TS2344 (rc-table, componente a due argomenti incompatibile con ComponentType). Anche il downgrade di major proposto non è quindi una soluzione verificata. Fixture e tarball temporanei rimossi; nessun gate o controllo di tipo indebolito.
- La migrazione Save File resta sospesa, nessun test modificato. Non si anticipano gli item dipendenti, né si introducono shim o import interni non supportati per aggirare il typecheck.

- Verifiche sequenziali sulla baseline invariata: `npm run build -w @opensheets/spread-sheets-designer` 0; `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106); `npm run lint` 0; `git diff --check` 0. Nessun altro workspace toccato.

### STD-04 — tranche 5, 2026-12-04 [x]

- Base `e62bae0`, ramo `align/designer`, working tree iniziale pulito. Nessuna nuova risposta del supervisore; rimane la risposta 00:20. Non si ripete la migrazione Save File già bloccata, né si anticipano gli item dipendenti.
- Completamento indipendente da TS2430: dichiarati antd ^6.7.2 e dayjs ^1.11.23 come dipendenze dirette di `apps/playground`, `apps/designer-compare`, `examples/vite-react` e `examples/vite-designer`; quest'ultimo dichiara anche i peer React e ReactDOM ^19.3.1 già risolti nel workspace. Aggiornati gli esempi di installazione nei due README. Prima i consumer si affidavano al contesto del monorepo/installazione automatica dei peer; dopo esplicitano il contratto già registrato nel changelog della tranche 2. API e codice UI invariati.
- `npm install --package-lock-only --ignore-scripts --offline --no-audit --no-fund`: 0; lock aggiornato solo nei quattro record dei consumer con i peer, nessuna versione o risoluzione cambiata, nessun nuovo pacchetto. `npm ls react react-dom antd dayjs --all --json`: 0; una sola istanza nel lock per React/ReactDOM 19.3.1, antd 6.7.2 e dayjs 1.11.23.
- Nuova verifica della possibilità di migrare uno stock di controlli indipendenti: probe TSX in memoria con le opzioni reali di `packages/spread-sheets-designer/tsconfig.json` (strict, skipLibCheck false), un import alla volta da `antd/lib/<componente>/index.js`. Compilano button, checkbox, radio, flex, divider, tabs, tree; input, slider, typography, select, modal, space, tooltip, input-number, table, dropdown, menu, color-picker e theme riproducono tutti TS2430 in PreviewGroup.d.ts. Nessuna modifica al codice o ai tipi. Non si adottano import modulari per aggirare il blocco: Node ESM 20.20.2 restituisce ERR_UNSUPPORTED_DIR_IMPORT per `antd/{es,lib}/button` ed ERR_MODULE_NOT_FOUND per `antd/es/button/index.js` (import relativo senza estensione). Il subpath CJS esplicito ha un default annidato in Node ESM e soprattutto risolve il proprio ConfigContext separato da quello ESM usato dal consumer Vite: entrambi i file config-provider/context.js creano il proprio React context. Quindi non è una via generale compatibile con B5 (un'unica istanza/tema consumer, formati ESM/CJS).
- Verifiche sequenziali dei quattro workspace toccati, senza server:

  | Workspace | build | typecheck | test (--maxWorkers=4) prima → dopo |
  | --- | --- | --- | --- |
  | @opensheets/playground | 0 | 0 | 0 file / 0 test → 0 / 0 (0, passWithNoTests) |
  | @opensheets/designer-compare | 0 | 0 | 0 file / 0 test → 0 / 0 (0, passWithNoTests) |
  | opensheets-example-vite-designer | 0 | 0 | nessuno script test (npm test --if-present: 0) |
  | opensheets-example-vite-react | 0 | 0 | nessuno script test (npm test --if-present: 0) |

  `npm run lint`: 0; `git diff --check`: 0. Nessuna asserzione o scenario modificato, core non toccato. Le suite Designer/React non sono state rilanciate perché i pacchetti e le risoluzioni sono invariati.
- STD-04 resta [~]: consumatori aggiornati, controlli ancora bloccati dalla richiesta di correzione dei tipi upstream (e dalla decisione a11y per la shell). Non riaprire identiche diagnosi senza nuova evidenza o risposta del supervisore.

### STD-04 — tranche 6, 2026-12-04 [x]

- Base `63123dc`, working tree pulito. Decisione 00:55: skipLibCheck locale autorizzato, mantenendo strict; Save File per primo, con test B5.1/B5.5 invariati nei valori e callback. Il test a11y task130 verrà migrato nella tranche shell DialogHost/MessageBoxHost come autorizzato al punto 5, non in questa.
- Perimetro: Save File e relativi test/selettori, rimozione CSS esclusivo e key di rimontaggio, configurazione locale dei workspace indicati dal supervisore (wrapper React senza import antd escluso). Nessuna modifica a core, configurazione root, manifest, gate drop-in, API pubblica.
- Baseline: Designer 125 file / 1106 test; Designer React 1/1; playground 0/0. Verifiche sequenziali; prova diagnostica di un errore nei nostri .tsx.
- Applicato skipLibCheck true nei soli tsconfig locali Designer, Designer React e playground; designer-compare e gli esempi lo avevano già. Nessun cambio a strict, tsconfig.base o spread-sheets-react (non importa antd). Prova richiesta: aggiunto temporaneamente `const strictProbe: string = 123;` in SaveFileHost.tsx; typecheck exit 2, TS2322 «Type 'number' is not assignable to type 'string'». Rimosso il probe, typecheck finale exit 0. Eccezione registrata.
- SaveFileHost convertito a FC con Modal destroyOnHidden, Input con suffisso, Select (quattro opzioni accessibili senza virtualizzazione), Button, Flex e Typography dal barrel antd. Nessun useEffect nuovo; ref callback per listener e restore focus compatibili React 18, reset del draft al cambio di richiesta senza key. Restano titolo/risorse, nome trim, estensioni, OK/Cancel/close, Enter (esclusa la combo), Escape e protezione delle scorciatoie workbook nei dialoghi. Modal nel portal, sopra backstage legacy (zIndex temporaneo, eccezione). Rimosso CSS esclusivo Save File; le tre copie CSS pubblicabili OpenSheets sono rigenerate dal finalize. File SaveFileHost 88 righe, catalogo tipi 20 righe. API pubblica invariata; changelog della traccia aggiornato. L'ereditarietà del ConfigProvider attraverso il root imperativo del Designer sarà trattata negli item STD-05/STD-08.
- Test `task128-file-ui.test.ts`: selettori/interazioni adattati al portal, combobox/opzioni antd; stub ResizeObserver per jsdom e cleanup, asserzioni su valori e callback identiche. Test mirato finale 14/14 (0); ledger con i tre test toccati. Task130 invariato (autorizzazione punto 5 da applicare alla tranche della shell). Nessun test eliminato o indebolito.
- Build finale ESM/CJS: grep mirato ai due artefatti OpenSheets conferma `from "antd"` e `require("antd")`; il formato script-tag include antd come da eccezione supervisore. Build 0 con warning non bloccanti sulle direttive use client di antd; nessuna ispezione dei minificati ufficiali. Nessuna modifica a manifest/lock o gate.
- Verifiche finali sequenziali:

  | Workspace | build | typecheck | test (--maxWorkers=4) prima → dopo |
  | --- | --- | --- | --- |
  | @opensheets/spread-sheets-designer | 0 | 0 | 125 file / 1106 test → 125 / 1106 (0, 72.32s) |
  | @opensheets/spread-sheets-designer-react | 0 | 0 | 1 file / 1 test → 1 / 1 (0) |
  | @opensheets/playground | 0 | 0 | 0 file / 0 test → 0 / 0 (0, passWithNoTests) |

  `npm run lint`: 0; `git diff --check`: 0. Totale 126 file / 1107 test prima e dopo. Core non toccato. Nessun server avviato; gate drop-in/visuali completi al supervisore.
- STD-04 resta [~], sbloccato per i prossimi gruppi: shell DialogHost/MessageBoxHost con revisione del test a11y task130 autorizzata al punto 5 (prima/dopo nel ledger), poi controlli template, dialoghi specializzati e ribbon/pannelli.


### STD-04 — tranche 7, 2026-12-04 [x]

- Base `fcb7e0e`, branch `align/designer`, working tree iniziale pulito. Gruppo coerente: MessageBoxHost (Modal, Button, indicatore semantico Ant Design) e relativa accessibilità; DialogHost generico e le sue varianti modali/modeless/sheet, trascinamento e stack saranno una tranche distinta per non mescolare i modelli di interazione.
- Baseline Designer: 125 file / 1106 test. Mantenere titolo e messaggio localizzati, quattro combinazioni di pulsanti e codici di risposta, Escape/close/mask, focus iniziale e ripristino; non cambiare API o callback. Applicare decisione 00:55 punto 5 al test a11y mediante DOM montato per entrambi gli host; modificare solo i test cromatici/DOM esclusivi della MessageBox nei limiti B5, preservando le asserzioni del DialogHost non ancora migrato. Rimuovere CSS esclusivo della MessageBox, lasciare gli stili degli altri dialoghi.

- MessageBoxHost (89 righe) è ora un FC con Modal destroyOnHidden, Alert semantico, Flex e Button antd; rimossi SVG/colori e CSS esclusivi (rigenerate le tre copie CSS pubblicabili tramite build). Restano le combinazioni OK, OK/Cancel, Yes/No, Yes/No/Cancel, la mappatura dei risultati pubblici (0–4), le risorse e il testo multilinea. Trap disattivato per conservare il modello di Tab; ref callback e cleanup compatibili React 18, focus sul primario e restore del trigger. Non aggiunti useEffect. Z-index legacy temporaneo e classe di guardia delle scorciatoie registrati nelle eccezioni. Nessuna modifica a DialogHost, template, comandi o firme API.
- Decisione 00:55 punto 5 applicata: task130 verifica effettivamente due dialoghi montati tramite role=dialog e titolo come nome accessibile, anche localizzato. Nel test dialog-close-hover la regola condivisa ormai relativa al solo DialogHost mantiene le stesse asserzioni colore/radius; per la MessageBox il test cromatico è sostituito dalla verifica del controllo per ruolo/nome, click Close, Escape, OK e focus. Le asserzioni sul CSS pubblicato per gli altri dialoghi restano intatte. Ledger aggiornato. Test mirati: 2 file / 12 test verdi; una verifica aggiunta sul focus aveva evidenziato l'aggancio del portal dopo il ref, corretto attendendo il microtask solo quando l'elemento non è ancora connesso. Retry 12/12, senza cambiare l'atteso.
- Verifiche finali sequenziali del solo workspace toccato, `@opensheets/spread-sheets-designer`: build 0 (warning non bloccanti direttive use client di antd), typecheck 0, test con --maxWorkers=4 0 (125 file / 1106 test → 125 / 1106, 76.06s); lint root 0 e git diff --check 0. Core, wrapper, gate, scenari drop-in e tooling invariati. Niente server. Changelog della traccia aggiornato.
- STD-04 resta [~]. Prossima tranche: shell DialogHost (930 righe) con gestione delle varianti modale/modeless/sheet, piano dei test legato al trascinamento, allo stack e alla tastiera. File più grandi rimasti nel perimetro: resources.ts Designer 3638 righe e risorse IT 3397, ribbon/menus.tsx 3469, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793. STD-07 non ancora iniziato.


### STD-04 — tranche 8, 2026-12-04 [x]

- Base `48f6aaa`, ramo `align/designer`, working tree iniziale pulito; risposte 00:20 e 00:55 già applicate. Baseline Designer 125 file / 1106 test (tranche 7).
- Perimetro coerente: footer standard di DialogHost (modale e modeless), pulsanti Ant Design, visibilità, primary dinamica, disabilitazione, callback e default Enter. La variante sheet, la shell, il close, il drag e lo stacking restano alla tranche successiva: richiedono una migrazione coordinata del frame e della gestione del focus. Nessun cambio di API, di configurazione, di gate o di altri workspace.
- Il footer usa token Ant Design; le regole di stile legacy rimangono dove servono ai dialoghi specializzati non ancora migrati (non applicate ai nuovi pulsanti). I test di tastiera mantengono gli attesi, con adattamento dei soli selettori B5.2.

- `DialogFooter` (22 righe) compone `DialogFooterButton` (50 righe) con Flex e Button antd; padding, font e stato visivo del Back seguono i token. Restano identici il click handler, le condizioni `visibleWhen`, `primaryWhen`/ `primaryWhenTab`, `disabledWhen` e `styledDisabledWhen` (visuale, non disabilitazione semantica), i nomi localizzati e le azioni di tastiera. Il footer cresce con i pulsanti; i nuovi controlli non usano le classi di stile legacy. Conservati i selettori legacy per i footer specializzati annidati, rimossi solo gli stili esclusivi del footer standard; CSS pubblicati rigenerati dal finalize.
- Test mirati (tranche in corso): task121 e task148 2 file / 52 test, 0. Adattati due selettori e sostituita una prova esclusivamente geometrica con verifica dei callback e della differenza tra disabilitazione visiva ed effettiva; ledger e changelog aggiornati. Nessuna asserzione di comportamento rimossa.
- Gate finali sequenziali sul solo workspace `@opensheets/spread-sheets-designer`: build 0 (warning non bloccanti direttive use client antd); typecheck 0; test --maxWorkers=4 0 (125 file / 1106 test → 125 / 1106, 72.35s); lint root 0; git diff --check 0. Core, wrapper, configurazioni e drop-in non toccati; nessun server.
- STD-04 resta [~]: prossima tranche shell DialogHost (913 righe) con variante sheet, close, stack, focus e drag. File TS/TSX maggiori rimasti (wc -l): Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793.

### STD-04 — tranche 9, 2026-12-04 [x]

- Base `7ec560e`, ramo `align/designer`, working tree iniziale pulito. Risposte 00:20 e 00:55 già applicate. Baseline Designer 125 file / 1106 test.
- Perimetro: sola variante `chrome: 'sheet'` del DialogHost (Paste Special): Modal Ant Design, close e footer con pulsanti accessibili. Conservare configurazione, callback, ordine azioni, focus/tastiera, maschera non dismissibile e assenza di drag. Gli host modale standard/modeless, le regole CSS dei controlli legacy del body e lo stack generale restano distinti dalla tranche. Nessuna API pubblica, gate o configurazione modificati.
- Verifica dei test DOM della variante sheet nei soli limiti B5.2, senza toccare asserzioni sui comandi e sul template. Gate Designer e lint root sequenziali.

- Estratto `SheetDialogFrame` (73 righe): Modal Ant Design con destroyOnHidden, titolo accessibile, focus iniziale, mask non dismissibile, assenza di drag, Flex e Button per il gruppo Paste Link e OK/Cancel. Mantiene la gestione dei tasti del DialogHost (Invio/Escape, Tab stop dei controlli), i callback e la configurazione; il ref della shell conserva identificazione per template e scope delle scorciatoie. Nessun nuovo useEffect. Rimossi CSS esclusivi del frame sheet e adattati solo i selettori dei controlli body ancora legacy; rigenerate le tre copie CSS pubblicate. Livello zIndex transitorio, gestione focus e classi interne annotati nelle eccezioni; changelog della traccia aggiornato.
- Test mirati: task148, task121, paste-modes 3 file / 67 test, 0. Nel primo test sostituita l'asserzione esclusivamente DOM dell'overlay con verifica di ruolo/nome, mask, focus, comandi e tastiera; nel test di assenza drag aggiornati i soli selettori senza cambiare l'atteso. Ledger aggiornato; restano invariati test template, comportamento workbook e API.
- Gate finali sequenziali sul workspace `@opensheets/spread-sheets-designer`: build 0 (warning non bloccanti direttive use client antd); typecheck 0; test --maxWorkers=4 0 (125 file / 1106 test → 125 / 1106, 70.61s); lint root 0; git diff --check 0. Core, wrapper, configurazioni e drop-in non toccati; nessun server avviato.
- STD-04 resta [~]: prossima tranche shell DialogHost standard/modale e modeless (904 righe) con close, drag, stack e focus. File TS/TSX maggiori rimasti (wc -l): Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793.

### STD-04 — tranche 10, 2026-12-04 [x]

- Base `9f73ed5`, ramo `align/designer`, working tree iniziale pulito. Baseline Designer 125 file / 1106 test; risposte 00:20 e 00:55 già applicate.
- Perimetro: involucro modale standard di DialogHost, titolo/close Ant Design Modal, drag, maschera, tastiera e focus. La variante modeless resta separata: deve mantenere interazione con la griglia e semantica non modale. I controlli del body restano legacy e conservano layout/selector scope per i template. Nessuna modifica al contratto di configurazione, API, core, gate o tooling.
- Adeguare solo le prove DOM/geometria esclusiva della shell nei limiti B5.2; preservare gli attesi del drag, dei callback, dello stacking e della tastiera. Gate Designer e lint root in sequenza.

- `StandardDialogFrame` (68 righe) compone Ant Design Modal con titolo, close localizzato, destroyOnHidden, mask non dismissibile, footer migrato e titolo trascinabile. Il nuovo root identifica il template e rientra nelle guardie delle scorciatoie della griglia; il wrapper del body preserva i selettori e dimensioni dei controlli specializzati, senza la posizione/ombra legacy della shell. Estratto il focus del body (46 righe) con le stesse eccezioni per template e la preparazione dei Tab stop prima del focus anche se il mount del contenuto Modal è differito. Nessun nuovo useEffect o key; effetti preesistenti riservati a STD-06. Clamp e callback invariati. Z-index e stili di transizione registrati nelle eccezioni; tre stylesheet pubblicabili rigenerati dal finalize.
- Nel primo mirato task130 falliva il nome accessibile: attesi Settings/Warning, ottenuti Settings/Settings. La dipendenza @rc-component/util usa intenzionalmente lo stesso `test-id` per ogni useId in NODE_ENV=test. Corretto nel codice con un id React univoco della shell e associazione del titolo nello scope del dialogo montato; nessuna modifica al test task130. Retry: 4 file / 81 test verdi (task148, task121, task130, task152). In task148 aggiornati solo quattro test B5.2 (struttura/colore mask e selettori drag/close); attesi di drag e callback invariati. Ledger e changelog della traccia aggiornati.
- Gate finali sequenziali `@opensheets/spread-sheets-designer`: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning non bloccanti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106, 74.91s); `npm run lint` 0; `git diff --check` 0. Core, wrapper, configurazioni e scenari drop-in non toccati. Nessun server, gate visuali completi al supervisore. Alcuni probe storici designer-compare (es. t146-batt/t138-batt) usano selettori legacy di shell/close: non modificati né eseguiti; al gate d'integrazione il supervisore valuterà l'adeguamento al ruolo/nome dove B5 lo consente.
- STD-04 resta [~]: prossima tranche shell modeless (Find/Replace, interazione col foglio e semantica non modale), poi controlli generici. DialogHost scende da 904 a 878 righe; maggiori sorgenti rimasti (wc -l): Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793. STD-07 non ancora iniziato.

### STD-04 — tranche 11, 2026-12-04 [x]

- Base `a84da91`, working tree iniziale pulito; risposte 00:20 e 00:55 già applicate. Baseline Designer 125 file / 1106 test.
- Perimetro: shell modeless di DialogHost. Ant Design Card, Flex e Button invece di Modal: nessuna maschera, focus trap o semantica aria-modal, per lasciare utilizzabili i controlli esterni e il workbook. Preservare titolo/nome, drag e clamp, Tab/Enter/Escape, stato Find/Replace e ordine dello stack; nessun cambio alla configurazione/API. Il body e i dialoghi specializzati rimangono alle tranche successive.
- Test: adeguare soltanto i riferimenti DOM della shell nei limiti B5.2, verificando assenza di maschera, nome, azioni e tastiera in DOM montato. Gate Designer e lint root sequenziali. Nessun cambio a gate, tooling o altri workspace.

- Estratto `ModelessDialogFrame` (44 righe): Card, Flex, Typography e Button Ant Design con nome accessibile, senza maschera né focus trap. Il ref punta alla shell, i medesimi gestori di drag/focus/tastiera di DialogHost restano in uso, incluso il limite al trascinamento; la classe della nuova shell è inclusa nelle tre guardie delle scorciatoie. Posizione e dimensioni massime di viewport sono layout, ombra da token; z-index 2000 transitorio. Il wrapper del body preserva le dimensioni e i selettori dei template legacy, come nella shell modale. Rimossi gli stili esclusivi di titolo/header e overlay Find, mantenuti quelli dei controlli/nested dialog non migrati. Nessun nuovo useEffect o key; nessun export o firma pubblica cambiati. Eccezione e changelog registrati, tre CSS pubblicabili rigenerati dal finalize.
- Primo mirato: 3 fail su 48 test (ReferenceError: ResizeObserver is not defined in jsdom, introdotto dalla misurazione della Typography ellipsis). Corretto il codice con truncation CSS nativa nel titolo Card, nessuno shim o cambio degli attesi. Retry mirato: 5 file / 68 test verdi (task148, task111-find-replace-size, task121-keyboard, task130, task111-shortcuts). Due test adattati nei limiti B5.2 (shell DOM e percorso della verifica dell'attributo active-tab), ledger aggiornato; preservati tutti i test di tastiera, callback, stack, template, API, workbook.
- Gate finali sequenziali sul solo workspace `@opensheets/spread-sheets-designer`: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning non bloccanti use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106, 75.90s); `npm run lint` 0; `git diff --check` 0. Core, wrapper, tooling e scenari drop-in invariati; nessun server, gate visuali al supervisore.
- STD-04 resta [~]: involucro generico modale/sheet/modeless completato; prossima tranche controlli generici dei template, a partire dagli editor di testo e numerici. DialogHost 877 righe (prima 878). Maggiori sorgenti rimasti (wc -l): Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793. STD-07 non ancora iniziato.

### STD-04 — tranche 12, 2026-12-04 [!]

- Base `652a57f`, ramo `align/designer`, working tree pulito. Decisioni 00:20 e 00:55 già applicate; baseline 125 file / 1106 test.
- Perimetro: i tre editor scalari del renderer generico dei template (TextEditor, TextArea, NumberEditor). Usare Input e Input.TextArea dal barrel antd; per NumberEditor preferire Input con type=number così da mantenere la semantica nativa di conversione immediata, inclusi valore vuoto → 0 e step/tastiera. Preservare binding, nomi accessibili, password, classi del template per layout, focus e callback. I compositi RangePickerEditor/RangePickButton e i campi specializzati non sono inclusi. Rimuovere gli stili di controllo esclusivi dal percorso migrato e mantenere quelli dei controlli legacy. Solo adattamenti test B5.2; nessun cambio a API, comandi, gate o tooling.

- Tentativo: Input antd per testo/password e numerico, Input.TextArea per multilinea, layout dei template conservato e rimossi i colori/hover esclusivi; adattamento B5.2 nella sola porzione del test task152 che controllava il colore hover del password. Il mirato `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4 test/task148-dialog-frame.test.ts test/task121-keyboard.test.ts test/task149-alignment-commits.test.ts test/task152-dialog-states.test.ts test/task159-edit-name-label.test.ts` exit 1 (4 file verdi, 1 fallito; 76 test passati, 2 falliti).
- I due fail sono `test/task159-edit-name-label.test.ts`, «the "New Name" dialog's refer-to field is named "New Name - Refer to:"» e «the "Edit Name" dialog's refer-to field is named "New Name - Refer to:"». Atteso: campo presente con aria-label "New Name - Refer to:" per entrambi i titoli. Ottenuto: montaggio abortito da ReferenceError: ResizeObserver is not defined, in `@rc-component/resize-observer/lib/utils/observerUtil.js:24`. Input.TextArea antd passa sempre onResize al componente sottostante, che registra l'observer anche senza autoSize; non è disattivabile via le prop pubbliche. Il campo RangePickerEditor e le sue asserzioni di accessibilità non erano oggetto della migrazione: nessuna modifica a questi test permessa da B5.2. Non si introduce un ramo speciale per jsdom nel codice di produzione.
- Ripristinati integralmente DialogHost.tsx, lib/styles.css e task152-dialog-states.test.ts (git checkout non disponibile per index.lock in filesystem read-only; usato `git show HEAD:<file>` per ripristinare esattamente i byte). `git diff --exit-code -- packages/spread-sheets-designer`: 0. Nessuna voce di changelog/eccezioni/test-ledger per cambi ripristinati. Prossima tranche indipendente: TextEditor/NumberEditor senza multilinea, oppure riprendere tutti e tre gli editor se arriva l'autorizzazione al setup jsdom. Non riprovare Input.TextArea senza soluzione ambientale.

- Gate sequenziali dopo ripristino: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning antd use client non bloccanti); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106, 80.74s); `npm run lint` 0; `git diff --check` 0. Core e altri workspace invariati, nessun server avviato. Maggiori sorgenti rimasti (wc -l): resources.ts Designer 3638, ribbon/menus.tsx 3469, resources.ts IT 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793. STD-04 resta [~]; STD-07 non iniziato.

### STD-04 — tranche 13, 2026-12-04 [x]

- Base `940c489`, ramo `align/designer`, working tree pulito. Nessuna nuova risposta del supervisore; baseline Designer 125 file / 1106 test.
- Perimetro: ripresa indipendente di TextEditor (testo/password) e NumberEditor con Input Ant Design; TextArea resta sospesa per ResizeObserver. Conservare classi di layout dei template, tipo nativo dei campi, nomi accessibili, conversione numerica immediata (vuoto → 0), binding, focus, tastiera e callback. Escludere i nuovi campi dalle regole legacy di colore/bordo/focus e lasciare intatte quelle degli editor non migrati. API, comandi, gate e tooling invariati; eventuali adeguamenti CSS nei test solo B5.2, con ledger.

- I due editor generici ora rendono Input Ant Design di taglia small, con type nativi text/password/number. Le espressioni di binding, risoluzione aria-label, conversione immediata e pubblicazione di dialog.data restano identiche. Le classi di layout dei template sono mantenute; il marker interno `gc-template-input` separa le regole legacy di bordo/hover/focus, padding e font senza aumentare la specificità dei selettori dei controlli non migrati (uso di :where). Rimangono dimensioni di layout preesistenti e il contenitore composito Create Table: revisione con i range picker/STD-05. Nessun nuovo hook, API, modifica a tooling o dipendenze. Rigenerati i tre CSS pubblicabili OpenSheets dal finalize.
- Primo mirato: 5 file / 78 test verdi (task148, task121, task149, task152, task159); dopo revisione della specificità CSS e della verifica comportamentale, task152 22/22 verde. Un solo test B5.2 aggiornato: preserva gli attesi cromatici per i controlli legacy, verifica nel DOM nome/tipo password, focus, valori iniziali, aggiornamento password e numero (12.5 e vuoto → 0). Nessuna modifica ad altri test; ledger, eccezioni e changelog aggiornati.
- Gate sequenziali finali sul solo workspace `@opensheets/spread-sheets-designer`: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning non bloccanti sulle direttive use client antd); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106, 70.20s); `npm run lint` 0; `git diff --check` 0. Nessun server né gate completo; core e altri workspace invariati.
- STD-04 resta [~]: prossima tranche range picker o altri controlli generici indipendenti; TextArea attende risposta ResizeObserver (richiesta aperta tranche 12). DialogHost passa da 877 a 878 righe; STD-07 non ancora iniziato. Maggiori sorgenti rimasti (wc -l): Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793.

### STD-04 — tranche 14, 2026-12-04 [x]

- Base `9f83e1d`, ramo `align/designer`, working tree pulito. Baseline Designer 125 file / 1106 test; nessuna nuova risposta su ResizeObserver.
- Perimetro: coppia di controlli dei template RangePickButton e RangePickerEditor, inclusi i riusi diretti del primo nel dialogo Formula Sparkline. Input, Button e Flex Ant Design, icona vettoriale a currentColor. Conservare binding, conversioni del riferimento esistenti, nomi, Tab stop distinti, focus, Enter/Escape, callback e configurazioni; niente cambi agli altri range picker specializzati, API, comandi o tooling. Eliminare i colori e le misure esclusive del vecchio editor composito (Create Table e New Name); mantenere il layout degli altri template.
- Gli adeguamenti dei test sono limitati ai soli aspetti DOM/visivi B5.2 e registrati nel ledger; gate Designer e lint root sequenziali. TextArea resta sospesa.

- Estratti `RangePickButton` (47 righe), `RangePickerEditor` (27) e il Button condiviso `RangePickerTrigger` (16). La shell composita usa Flex e Input small; icona originale a currentColor, stili di controllo esclusivi rimossi, Flex può restringersi. Rimangono i nomi e i binding, gli aggiornamenti sono gli stessi; il picker autonomo conserva tabIndex 0 e Enter predefinito del dialogo tramite marker, quello composito tabIndex -1. Formula Sparkline usa il nuovo pulsante; non migrati gli altri controlli del body. API, configurazioni dei template, comandi, lifecycle e altri workspace invariati.
- Decisione di perimetro: non correggere due particolarità preesistenti della conversione/binding dei picker in STD-04. RangePickerEditor calcola la riga finale senza aggiungere 1 (es. selezione B2:C5 → B2:C4); RangePickButton usa `bindingPath` anche quando alcuni template built-in dichiarano solo `target`. Conservate le espressioni originali e registrato il comportamento: un eventuale fix funzionale sarà un task distinto. Nessun nuovo hook o export pubblico.
- Mirato iniziale: 4 file verdi, 1 fallito (91/92): la nuova asserzione sostitutiva della geometria New Name assumeva erroneamente un end-row one-based (B2:C5 invece di B2:C4). Verificato a fronte del sorgente HEAD: la formula nuova e quella precedente sono identiche, quindi la nuova prova caratterizza B2:C4, non cambia alcun atteso comportamentale preesistente. Retry su task148, task159, task152, task121 e task146: 5 file/92 test verdi. Tre sole prove visuali task148 aggiornate secondo B5.2, tutte le altre asserzioni legacy e tutti gli altri test intatti; ledger, eccezioni e changelog aggiornati.

- Gate sequenziali finali sul solo workspace `@opensheets/spread-sheets-designer`: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning non bloccanti direttive use client antd, finalize rigenera i tre stylesheet pubblicati); `npm run typecheck -w @opensheets/spread-sheets-designer` 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106, 89.38s); `npm run lint` 0; `git diff --check` 0. Nessun server né gate d'integrazione, core e altri workspace invariati.
- STD-04 resta [~]: prossima tranche controlli generici indipendenti (es. Button, checkbox/radio); TextArea attende decisione sul setup ResizeObserver. DialogHost 878 → 867 righe; file maggiori della traccia (wc -l): Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793. STD-07 non iniziato.

### STD-04 — tranche 15, 2026-12-04 [x]

- Base `1a2e8f9`, ramo `align/designer`, working tree pulito; baseline Designer 125 file / 1106 test. Nuova decisione vincolante 02:35 punto 7: setup di ambiente jsdom autorizzato; si riprende il TextArea sospeso nella tranche 12.
- Perimetro: solo TextArea dei template generici, Input.TextArea Ant Design con valore, binding, nome accessibile, focus, Tab ed Enter multilinea invariati; gli editor specializzati Settings restano separati. Il setup definisce ResizeObserver solo in ambiente browser e solo se assente; nessun mock di moduli, modifica a gate o soppressione di errori. Rimuovere l'aspetto CSS legacy per il controllo migrato, mantenendo il layout dei template e l'eventuale resize. La prova geometrica New Name sul Comment sarà sostituita da una prova di binding e interazione secondo B5.2; le asserzioni sul range picker restano intatte. Gate sequenziali Designer e lint root.

- Input.TextArea small con quattro righe visibili; conservati binding, nome accessibile, classi di layout, resize verticale e non-resize della validazione. Escluse le regole legacy di bordo, font, padding, hover e focus; eliminate le altezze fisse del Comment New Name. Le dimensioni di layout per aree specializzate (rich-text/commento cella) restano per STD-05. Nessuna modifica ad API, config dei template, comandi o Settings. Il setup ambiente definisce ResizeObserver solo quando `window` esiste e l'API manca; il caso node non è alterato. Richiesta tranche 12 risolta; eccezioni e changelog aggiornati.
- Test mirati (task148, task159, task128, task121, task152): 5 file / 90 test, exit 0; i due casi task159 precedentemente bloccati ora sono verdi. Un'unica prova visuale task148 aggiornata B5.2: la regex altezza Comment 96px lascia posto a verifica del nome, valore iniziale, Tab stop, focus, binding multilinea, Enter senza submit ed Escape con annullamento. Attesi label e Refer-to invariati; ledger aggiornato.
- Gate sequenziali finali sul solo workspace `@opensheets/spread-sheets-designer`: `npm run build -w @opensheets/spread-sheets-designer` 0 (warning non bloccanti direttive use client antd; rigenerati i tre stylesheet pubblicabili), `npm run typecheck -w @opensheets/spread-sheets-designer` 0, `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 0 (125 file / 1106 test → 125 / 1106, 84.37s), `npm run lint` 0; `git diff --check` 0. Core e altri workspace invariati; nessun server o gate d'integrazione.
- STD-04 resta [~]: prossimo gruppo controlli generici Button/checkbox/radio o altri coerenti; TextArea sbloccato. DialogHost 867 righe invariato; maggiori sorgenti rimasti (wc -l): lib/styles.css 5369, Designer resources.ts 3638, ribbon/menus.tsx 3469, risorse IT resources.ts 3397, icons.tsx 3133, commands/index.ts 2169, designer.ts 1793. STD-07 non ancora iniziato.

## Richieste al supervisore

- STD-04 (risolta — decisione 02:35 punto 7, applicata nella tranche 15): autorizzare un setup di ambiente limitato ai test jsdom Designer che montano controlli Ant Design che richiedono ResizeObserver (stub delle sole API observe/unobserve/disconnect, come già presente in task128-file-ui e altre fixture Designer; nessuna modifica a test comportamentali, gate, soglie o codice produzione). In alternativa indicare un polyfill di test autorizzato. Il blocco di Input.TextArea e i nomi/attesi/ottenuti dei due test task159 sono documentati sopra; vale anche per i prossimi controlli antd che richiedono ResizeObserver. Autorizzazione ricevuta: setup locale Designer registrato in vitest.config.ts; usato il solo ResizeObserver, nessuna altra API necessaria per questa tranche.


- STD-04 (risolta — risposta 2026-12-04 00:20, applicata nella tranche 2): autorizzare l'adeguamento dei `vite.config.ts` dei wrapper e del Designer (AGENTS.md esclude il tooling). Il Designer passa oggi `bundledReact: true` a `vite.library.mts`; occorre rendere esterni anche i subpath React, antd e dayjs. Il bundle script-tag standalone attualmente incorpora React e il template `u-umd-designer/index.html` non carica React/ReactDOM: per eliminare la copia interna servono globali forniti dal consumer, quindi una modifica al caricamento degli script del gate autorizzata dal supervisore (B5 oggi permette solo l'installazione dei peer). Non alterare il gate in questa tranche.
- STD-04 (risolta — risposta 2026-12-04 00:20, voce in designer-changelog.md): aggiungere al CHANGELOG.md di root, fuori perimetro, la voce [Unreleased] breaking per i nuovi peer: prima `npm install @opensheets/spread-sheets-designer` (React interna) / wrapper con React e ReactDOM; dopo installare anche `react react-dom antd dayjs` nel consumer (React >=18.3.1).

- STD-04 (risolta — decisione 00:55 punto 5, applicata nella tranche 7): `test/task130-designer-a11y.test.ts`, «dialog roots keep role=dialog + aria-label but no aria-modal/aria-labelledby (official)» verifica stringhe nel sorgente di DialogHost e MessageBoxHost. Ant Design Modal genera role=dialog, aria-modal=true e aria-labelledby dal titolo (non sovrascrivibili via props pubbliche). Autorizzare la sostituzione con verifica comportamentale del ruolo e nome accessibile e il nuovo attributo modale, mantenendo i test tastiera e callback. Non modificato in tranche 3.

- STD-04 (risolta — decisione 00:55 punto 4, applicata nella tranche 6): decidere una correzione compatibile e verificata del peer Ant Design / transitive @rc-component/image (TS2430 dettagliato sopra). La richiesta originaria chiedeva di preservare `skipLibCheck: false`; il supervisore ha invece autorizzato `skipLibCheck: true` locale nei workspace specificati, mantenendo strict e senza patch upstream, override o downgrade. Eccezione registrata.

- STD-04 (integrazione della richiesta bloccante, tranche 4 — risolta con la stessa decisione 00:55): escluso override 1.10.0 e downgrade antd 5.29.3 con React 19 / strict (evidenza sopra). La decisione esplicita è lo skipLibCheck locale con strict invariato; nessun cambio implicito o patch.
