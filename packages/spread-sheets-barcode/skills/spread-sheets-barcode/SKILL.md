---
name: spread-sheets-barcode
description: Use when integrating barcode formulas (BC_*) into a Sheetsmith workbook, registering the barcode add-in, selecting an encoding, inspecting barcode cell values or troubleshooting formula errors.
---

# Formule per codici a barre

Un add-on per utilizzare le formule `BC_*` nelle celle di un foglio. Gli encoder e il rendering su
canvas sono nel core: senza questo modulo le formule restituiscono `#NAME?`.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-barcode@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-barcode esistente>@npm:@sheetsmith/spread-sheets-barcode@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-barcode`, sostituendo il relativo segnaposto.

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

L’import abilita le formule `BC_*` sul core tramite un hook interno di registrazione: non
richiamarlo direttamente. Senza registrazione le formule restituiscono `#NAME?`.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import con l’alias installato
(e il nome dell’add-on se hai installato anche il suo alias).

Per gli script tag, carica il core (`dist/<file-prefix>.sheets.all.min.js`)
prima dell’add-on (`dist/<file-prefix>.sheets.barcode.min.js`) dai rispettivi
pacchetti installati. Sostituisci `<file-prefix>` con il prefisso effettivo.
Se manca il globale `GC` l’entry browser lancia un errore; se manca
l’hook di registrazione emette un avviso.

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

## Esempio TypeScript

Imposta le formule con stringhe letterali come argomenti. L’esempio calcola due celle senza un
elemento DOM; per visualizzarle passa un elemento host al costruttore del workbook.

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

Per visualizzare il workbook, mantienilo vivo finché è in uso e distruggilo
quando smonti la vista.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Per visualizzare i codici a barre usa il workbook montato
su un elemento host.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## Failure Mode: caricare soltanto il core

Le formule `BC_*` restituiscono `#NAME?` se non hai caricato l’add-on. Usa un import laterale prima
di valutarle.

**Wrong:**

```ts
import * as GC from '<spread-sheets esistente>';
// Le formule BC_* restituiscono #NAME? se non hai caricato l’add-on.
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-barcode';
```

## Failure Mode: leggere il testo visualizzato invece del valore

I frammenti seguenti assumono un foglio `sheet` inizializzato. Leggi il record con `getValue` e
controlla `value.text`, non il testo visualizzato.

**Wrong:**

```ts
sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
console.log(sheet.getText(0, 0)); // Stringa vuota, non il testo codificato
```

**Correct:**

```ts
sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
console.log(sheet.getValue(0, 0)); // Record del codice a barre: leggi value.text
```

## Failure Mode: passare un testo non valido per la codifica scelta

Scegli una codifica adatta ai dati: un testo accettato da QR Code non è necessariamente valido per
un codice numerico.

**Wrong:**

```ts
sheet.setFormula(0, 0, '=BC_CODABAR("HELLO")'); // #VALUE!
```

**Correct:**

```ts
sheet.setFormula(0, 0, '=BC_CODABAR("12345678")');
```

## Altri contratti e limiti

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

Per i formati distribuiti, gli script tag e la migrazione degli import,
vedi il `README.md` del pacchetto.
