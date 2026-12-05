# spread-sheets-barcode

Un add-on per utilizzare le formule `BC_*` nelle celle di un foglio. Gli encoder e il rendering su
canvas sono nel core: senza questo modulo le formule restituiscono `#NAME?`.

## Caratteristiche principali

- **Codifiche**: QR Code, EAN, Codabar, Code 39/93/128, GS1-128, PDF417 e Data Matrix.
- **Valori di cella**: record con il testo da codificare, anziché semplici stringhe.
- **Registrazione idempotente**: puoi caricare il modulo più volte senza duplicare le funzioni.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-barcode@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-barcode esistente>@npm:@sheetsmith/spread-sheets-barcode@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-barcode`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

L’import abilita le formule `BC_*` sul core tramite un hook interno di registrazione: non
richiamarlo direttamente. Senza registrazione le formule restituiscono `#NAME?`.

## Quick start

Imposta le formule con stringhe letterali come argomenti. L’esempio calcola due celle senza un
elemento DOM; per visualizzarle passa un elemento host al costruttore del workbook. Nel codice
sostituisci il segnaposto dell’import del core con
l’alias installato (e il nome dell’add-on se hai installato anche il suo alias).

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-barcode';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
  sheet.setFormula(0, 1, '=BC_CODE128("Abc-123")');
  console.log(sheet.getValue(0, 0));
  // { name: 'BC_QRCODE', typeName: 'SparklineExValue',
  //   value: { text: 'Inventory-42', type: 'QRCode', isBarcode: true }, ... }
} finally {
  workbook.destroy();
}
```

## Comportamento da conoscere

- Usa `worksheet.setFormula(row, column, formula)` con indici di riga e colonna a partire da zero.
- Una formula valida produce un record con il nome della formula, `typeName: 'SparklineExValue'` e
  un valore annidato con `text` (testo da codificare), `type` (codifica) e `isBarcode: true`.
  Leggilo con `getValue`: `getText` restituisce una stringa vuota perché la cella disegna il codice
  a barre. Controlla che il risultato non sia un errore di formula prima di leggere il record.
- Argomenti non validi possono restituire `#VALUE!`: per esempio `=BC_CODABAR("HELLO")`.
- **Riferimenti a singole celle**: l’implementazione può ignorare il valore riferito o restituire
  `#VALUE!`. Con `Inventory-42` in A1, `=BC_QRCODE(A1)` memorizza un testo vuoto; con
  `4006381333931` in A2, `=BC_EAN13(A2)` restituisce `#VALUE!`. Usa gli argomenti letterali
  verificati invece di affidarti agli aggiornamenti tramite riferimenti.
- **Code 49**: la formula genera il record, ma il rendering usa una matrice segnaposto, non un
  encoder conforme allo standard. Il successo del calcolo non garantisce la leggibilità con uno
  scanner.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Per visualizzare i codici a barre usa il workbook montato
su un elemento host.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## API principali

Le formule si usano con `worksheet.setFormula`; l’add-on non esporta simboli.

| Formula         | Che cosa fa | Note                                        |
| --------------- | ----------- | ------------------------------------------- |
| `BC_QRCODE`     | QR Code     | `=BC_QRCODE("Inventory-42")`                |
| `BC_EAN13`      | EAN-13      | `=BC_EAN13("4006381333931")`                |
| `BC_EAN8`       | EAN-8       | `=BC_EAN8("96385074")`                      |
| `BC_CODABAR`    | Codabar     | `=BC_CODABAR("12345678")`                   |
| `BC_CODE39`     | Code 39     | `=BC_CODE39("ABC123")`                      |
| `BC_CODE93`     | Code 93     | `=BC_CODE93("ABC123")`                      |
| `BC_CODE128`    | Code 128    | `=BC_CODE128("Abc-123")`                    |
| `BC_GS1_128`    | GS1-128     | `=BC_GS1_128("00310279198643")`             |
| `BC_CODE49`     | Code 49     | `=BC_CODE49("1234")` (rendering segnaposto) |
| `BC_PDF417`     | PDF417      | `=BC_PDF417("PDF417 test 12345")`           |
| `BC_DATAMATRIX` | Data Matrix | `=BC_DATAMATRIX("hello")`                   |

## Migrazione dagli import precedenti

L’API del workbook e l’import laterale dell’add-on non cambiano. Se usavi
l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-barcode';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-barcode';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file sono quelli del componente di riferimento.

| Percorso                                            | Formato                               |
| --------------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.sheets.barcode.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.barcode.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.barcode.min.js`          | Script tag (compatibile AMD/CommonJS) |
| `dist/<file-prefix>.sheets.barcode.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |

Per gli script tag, carica prima il core, poi l’add-on (adatta i percorsi
agli alias installati):

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-barcode/dist/<file-prefix>.sheets.barcode.min.js"></script>
```

Se manca il globale `GC` l’entry browser lancia un errore di ordine di
caricamento; se manca l’hook interno di registrazione emette un avviso.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-barcode
npm run typecheck -w @sheetsmith/spread-sheets-barcode
npm test -w @sheetsmith/spread-sheets-barcode -- --maxWorkers=4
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
  [skills/spread-sheets-barcode/SKILL.md](skills/spread-sheets-barcode/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
