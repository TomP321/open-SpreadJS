# spread-sheets-pdf

Un add-on per esportare in PDF vettoriale le pagine stampabili di un workbook. Il generatore PDF e
il registro dei font sono già implementati nel core; questo modulo verifica che l’istanza condivisa
sia disponibile.

## Caratteristiche principali

- **Esportazione asincrona**: restituisce i dati PDF tramite callback.
- **Impaginazione**: riutilizza le impostazioni di stampa del foglio.
- **Font**: registrazione di font TrueType e famiglia di fallback.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-pdf@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-pdf esistente>@npm:@sheetsmith/spread-sheets-pdf@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-pdf`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

L’import verifica il costruttore `Workbook`: non registra nuovi metodi, non crea workbook e non
modifica il core, anche se ripetuto.

## Quick start

Popola un foglio ed esportalo in un Blob PDF. L’esempio non richiede un host DOM; attendi il
completamento prima di distruggere il workbook. Il download, la visualizzazione o l’upload sono
responsabilità della tua applicazione. Nel codice sostituisci il segnaposto dell’import del core con
l’alias installato (e il nome dell’add-on se hai installato anche il suo alias).

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pdf';

async function createPdf(): Promise<Blob> {
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    workbook.getActiveSheet().setArray(0, 0, [
      ['Item', 'Quantity'],
      ['Notebook', 3],
    ]);
    return await new Promise<Blob>((resolve, reject) => {
      workbook.savePDF(resolve, reject, { title: 'Inventory' }, 0);
    });
  } finally {
    workbook.destroy();
  }
}
```

## Comportamento da conoscere

- `savePDF` restituisce `void`: ricevi il Blob (`application/pdf`, negli ambienti che supportano
  Blob) nella callback di successo o un oggetto con `errorCode` e `errorMessage` in quella di
  errore. Mantieni vivo il workbook fino al completamento.
- Configura le opzioni di stampa prima dell’esportazione: il PDF usa lo stesso renderer e la stessa
  paginazione della stampa. Ometti `sheetIndex` per esportare tutti i fogli visibili, o specifica un
  indice da 0 a `getSheetCount() - 1`. Un indice non valido arriva alla callback di errore; una
  destinazione di stampa vuota può produrre un PDF valido di zero pagine.
- I metadati opzionali includono `title`, `author`, `subject`, `keywords` e `creator`.
- Registro dei font e fallback sono condivisi dai workbook che usano la stessa istanza del core.
  Registra dati TrueType validi (byte o programma codificato in base64) prima di selezionare la
  famiglia di fallback, non soltanto un nome o URL. La registrazione non modifica il font della
  cella né installa il font nel browser. Rimuovi il fallback quando non serve più, tenendo conto
  degli altri workbook.
- Senza un font appropriato o fallback vengono usati font PDF integrati con copertura limitata: i
  caratteri non supportati possono diventare punti interrogativi. Operazioni di disegno non
  supportate possono essere approssimate e segnalate in console anche quando l’esportazione riesce.
  L’add-on non include file di font.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Esporta il workbook esistente in risposta a un’azione
dell’utente, non durante il render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                                     | Che cosa fa                      | Note                                                                               |
| ---------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------- |
| `workbook.savePDF(success, error, options?, sheetIndex?)`        | Esporta le pagine stampabili     | Asincrono, ritorna `void`                                                          |
| `sheet.printInfo()`                                              | Configura la stampa              | Formato carta, margini, intervalli, paginazione                                    |
| `GC.Spread.Sheets.PDF.PDFFontsManager.registerFont(name, faces)` | Registra una famiglia TrueType   | Almeno uno fra `normal`, `bold`, `italic`, `boldItalic`; dati non validi rifiutati |
| `GC.Spread.Sheets.PDF.PDFFontsManager.fallbackFont(family)`      | Seleziona un fallback registrato | Stringa vuota per azzerare, nessun argomento per leggere                           |

## Migrazione dagli import precedenti

L’API del workbook e l’import laterale dell’add-on non cambiano. Se usavi
l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pdf';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-pdf';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file sono quelli del componente di riferimento.

| Percorso                                        | Formato                               |
| ----------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.sheets.pdf.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.pdf.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.pdf.min.js`          | Script tag (compatibile AMD/CommonJS) |
| `dist/<file-prefix>.sheets.pdf.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |

Per gli script tag, carica prima il core, poi l’add-on (adatta i percorsi
agli alias installati):

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-pdf/dist/<file-prefix>.sheets.pdf.min.js"></script>
```

Se manca il globale `GC` l’entry browser lancia un errore di ordine di
caricamento; se manca il costruttore Workbook emette un avviso.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-pdf
npm run typecheck -w @sheetsmith/spread-sheets-pdf
npm test -w @sheetsmith/spread-sheets-pdf -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel per la registrazione o verifica del core;
  `lib/install.ts` contiene il controllo interno, `lib/browser.ts` l’entry
  per gli script tag.
- I test Vitest in `test/` verificano il comportamento dell’add-on.
- Ogni modifica visibile al consumer va in `[Unreleased]` di
  [CHANGELOG.md](../../CHANGELOG.md), con eventuale migrazione prima/dopo.

### Per agenti AI

- Contratto d’uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-pdf/SKILL.md](skills/spread-sheets-pdf/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
