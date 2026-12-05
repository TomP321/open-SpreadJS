# spread-sheets-io

Un add-on per importare ed esportare file nei workbook di Sheetsmith. Aggiunge
i metodi per la gestione dei file al workbook che stai già utilizzando, senza
creare un'altra istanza né includere una seconda copia del core.

## Caratteristiche principali

- **Excel**: importazione ed esportazione XLSX di valori, formule, stili e
  altre funzionalità del foglio.
- **CSV e SSJSON**: scambio di dati testuali e serializzazione del modello.
- **SJS**: apertura e salvataggio dell'archivio del workbook.

La copertura dei formati è parziale (vedi i limiti qui sotto).

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-io@^0.1.0
```

Se il tuo progetto importa già il modulo I/O di riferimento, puoi installarlo
con l'alias `"<spread-sheets-io esistente>@npm:@sheetsmith/spread-sheets-io@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-io`, sostituendo anche il relativo segnaposto.

## Peer dependencies

Il tuo progetto porta l'istanza del core, installata con l'alias indicato sopra:
il modulo I/O registra i metodi sul prototipo di quel `Workbook`. Non installare
una seconda copia del core con un nome diverso. L'add-on non richiede React.

## Quick start

Esporta un workbook di esempio in un Blob XLSX e importa il file in un altro
workbook. Usa negli import il nome dell'alias che hai installato per il core
(e, se lo hai usato, quello del modulo I/O).

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-io';

const { Workbook, FileType } = GC.Spread.Sheets;
const source = new Workbook();
const target = new Workbook();

async function roundTrip(): Promise<void> {
  try {
    source.getActiveSheet().setValue(0, 0, 'Relazione trimestrale');
    const blob = await new Promise<Blob>((resolve, reject) =>
      source.export(resolve, reject, { fileType: FileType.excel }),
    );
    const file = new File([blob], 'report.xlsx');
    await new Promise<void>((resolve, reject) =>
      target.import(file, () => resolve(), reject, {
        fileType: FileType.excel,
      }),
    );
    console.log(target.getActiveSheet().getValue(0, 0)); // Relazione trimestrale
  } finally {
    source.destroy();
    target.destroy();
  }
}

void roundTrip().catch(console.error);
```

L'esempio usa workbook senza interfaccia grafica (headless). Se ti serve anche
il foglio di calcolo a schermo, passa un elemento host al costruttore.

## Comportamento da conoscere

- Il pacchetto I/O non ha export nominati né un default export: devi importarlo
  per i suoi effetti collaterali prima di chiamare i metodi sul workbook.
  Senza questo import i metodi non esistono a runtime, anche se sono descritti
  dai tipi del core. Non importare l'installer interno.
- I quattro metodi restituiscono `void`, non una Promise: usa le callback per
  conoscere l'esito. L'importazione XLSX e open/save SJS sono asincroni;
  l'esportazione CSV e SSJSON può chiamare la callback prima di restituire
  il controllo al chiamante. Non assumere che tutti gli errori siano asincroni.
- La callback di successo di import riceve un oggetto vuoto per XLSX e la
  stringa `'file loaded'` per CSV/SSJSON; quella di open riceve un oggetto vuoto.
  Export e save passano un Blob. In caso di file non validi o opzioni non
  supportate, la callback di errore può ricevere un oggetto con `errorCode` e
  `errorMessage`, non necessariamente un'istanza di Error.
- L'importazione di un workbook sostituisce i dati del modello. CSV sostituisce
  i dati del solo foglio attivo: selezionalo prima di importare.
- In React usa il workbook già inizializzato dal wrapper e non distruggerlo
  al termine di un'operazione I/O.

### Attenzione al valore restituito da export

#### SBAGLIATO ❌

```ts
const blob = await workbook.export();
```

#### CORRETTO ✅

```ts
const blob = await new Promise<Blob>((resolve, reject) =>
  workbook.export(resolve, reject, { fileType: FileType.excel }),
);
```

Attendi la callback (o la Promise che hai costruito attorno ad essa), anche
se non ti serve il risultato. Mantieni il workbook attivo fino al termine.

### Copertura e limiti dei formati

- **XLSX**: valori, formule, stili, layout e funzionalità comuni dei fogli.
  La protezione con password è supportata per la variante di cifratura
  implementata; le altre varianti non sono garantite. Vengono scritti i content
  type XLSX/XLTX/XLSM/XLTM, ma non è previsto creare o eseguire macro.
- **SSJSON**: usa la serializzazione del workbook del core; con
  `includeStyles: false` e `includeFormulas: false` escludi i relativi dati.
- **CSV**: importa testo nel foglio attivo ed esporta il testo visualizzato
  in UTF-8, con delimitatori di riga/colonna configurabili e un intervallo
  opzionale con indici a base zero. In importazione puoi selezionare la codifica
  di `TextDecoder`. CSV non conserva le funzionalità del workbook.
- **SJS**: apertura e salvataggio ZIP/JSON di base; le opzioni avanzate, i temi
  personalizzati e i round trip complessi tra formati restano parziali.

Le opzioni `frozenColumnsAsRowHeaders`, `frozenRowsAsColumnHeaders`,
`saveR1C1Formula`, `incrementalLoad` e `convertSheetTableToDataTable` riportano
`NotImplemented` se abilitate. Altre funzionalità XLSX non supportate possono
generare warning senza interrompere l'operazione. Verifica sempre i dati e le
funzionalità importanti per la tua applicazione: una callback di successo non
garantisce la fedeltà completa al formato.

## API principali

I metodi e i tipi delle opzioni appartengono al namespace `GC.Spread.Sheets`
del core, non al modulo I/O.

| Export                                           | Che cosa fa                                                  | Note                                                 |
| ------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------- |
| `workbook.import(file, success, error, options)` | Carica XLSX (default), SSJSON o CSV.                         | Seleziona il formato con `FileType`.                 |
| `workbook.export(success, error, options)`       | Serializza il workbook, oppure un foglio/intervallo per CSV. | Passa un Blob alla callback di successo.             |
| `workbook.open(file, success, error, options)`   | Carica SJS, oppure delega a import Excel.                    | Riconosce le estensioni .xlsx, .xltx, .xlsm e .xltm. |
| `workbook.save(success, error, options)`         | Serializza il workbook in un archivio SJS ZIP.               | Passa un Blob alla callback di successo.             |

### Migrazione dagli import precedenti

L'import del modulo I/O e le firme delle callback sono invariati. Se usavi
il default export del core, passa a un import nominato o del namespace, sempre
con il nome con cui hai installato il core.

#### Prima

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-io';
```

#### Dopo

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-io';
```

## Contenuto del pacchetto

Nei percorsi sostituisci `<file-prefix>` con il prefisso effettivo dei file
installati in `dist/`: i nomi corrispondono a quelli del pacchetto di riferimento.

| Percorso                                       | Formato                                                                                        |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `dist/<file-prefix>.sheets.io.esm.js`          | ESM (import per effetti collaterali)                                                           |
| `dist/<file-prefix>.sheets.io.cjs`             | CommonJS (`require('@sheetsmith/spread-sheets-io')`)                                           |
| `dist/<file-prefix>.sheets.io.umd.js`          | Script tag browser (supporta AMD/CommonJS); carica prima il core perché esista il globale `GC` |
| `dist/<file-prefix>.sheets.io.d.ts` / `.d.cts` | Dichiarazioni dei tipi                                                                         |

Licenza: MIT ([LICENSE.md](LICENSE.md)). Note di terze parti: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Sviluppo e manutenzione della libreria

Dalla radice del repository, dopo aver installato le dipendenze con `npm ci`
e compilato il core:

```bash
npm run build -w @sheetsmith/spread-sheets-io
npm run typecheck -w @sheetsmith/spread-sheets-io
npm test -w @sheetsmith/spread-sheets-io -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è l'entry point che installa i metodi del workbook;
  `lib/install.ts` gestisce la registrazione e il protocollo delle callback.
- La mappa dei convertitori per formato e le regole di modifica sono in
  [lib/AGENTS.md](lib/AGENTS.md).
- In `test/` trovi i test di round trip, i casi limite dei formati e
  `public-entry.test.ts` per l'entry point pubblico.

### Per agenti AI

- Contratto d'uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-io/SKILL.md](skills/spread-sheets-io/SKILL.md)
  (pubblicato con il pacchetto in `node_modules/@sheetsmith/spread-sheets-io/skills/spread-sheets-io/SKILL.md`,
  oppure sotto l'alias installato).
- Per chi **modifica** la libreria: `lib/AGENTS.md`, `AGENTS.md` di radice e
  skill di progetto in `.claude/skills/riskapp-*`.
