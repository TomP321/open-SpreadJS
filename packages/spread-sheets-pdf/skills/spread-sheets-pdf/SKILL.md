---
name: spread-sheets-pdf
description: Use when integrating Sheetsmith vector PDF export, installing its PDF add-in with the core peer, exporting workbook print pages, configuring PDF fonts, or troubleshooting callbacks, sheet selection and browser load order.
---

# Esportazione PDF

Un add-on per esportare in PDF vettoriale le pagine stampabili di un workbook. Il generatore PDF e
il registro dei font sono già implementati nel core; questo modulo verifica che l’istanza condivisa
sia disponibile.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-pdf@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-pdf esistente>@npm:@sheetsmith/spread-sheets-pdf@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-pdf`, sostituendo il relativo segnaposto.

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

L’import verifica il costruttore `Workbook`: non registra nuovi metodi, non crea workbook e non
modifica il core, anche se ripetuto.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import con l’alias installato
(e il nome dell’add-on se hai installato anche il suo alias).

Per gli script tag, carica il core (`dist/<file-prefix>.sheets.all.min.js`)
prima dell’add-on (`dist/<file-prefix>.sheets.pdf.min.js`) dai rispettivi
pacchetti installati. Sostituisci `<file-prefix>` con il prefisso effettivo.
Se manca il globale `GC` l’entry browser lancia un errore; se manca
il costruttore Workbook emette un avviso.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                                     | Che cosa fa                      | Note                                                                               |
| ---------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------- |
| `workbook.savePDF(success, error, options?, sheetIndex?)`        | Esporta le pagine stampabili     | Asincrono, ritorna `void`                                                          |
| `sheet.printInfo()`                                              | Configura la stampa              | Formato carta, margini, intervalli, paginazione                                    |
| `GC.Spread.Sheets.PDF.PDFFontsManager.registerFont(name, faces)` | Registra una famiglia TrueType   | Almeno uno fra `normal`, `bold`, `italic`, `boldItalic`; dati non validi rifiutati |
| `GC.Spread.Sheets.PDF.PDFFontsManager.fallbackFont(family)`      | Seleziona un fallback registrato | Stringa vuota per azzerare, nessun argomento per leggere                           |

## Esempio TypeScript

Popola un foglio ed esportalo in un Blob PDF. L’esempio non richiede un host DOM; attendi il
completamento prima di distruggere il workbook. Il download, la visualizzazione o l’upload sono
responsabilità della tua applicazione.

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

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Esporta il workbook esistente in risposta a un’azione
dell’utente, non durante il render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## Failure Mode: attendere il valore di ritorno di savePDF

Con un `workbook` inizializzato e popolato, il Blob arriva nella callback di successo, non nel
valore di ritorno. Gestisci gli errori e non distruggere il workbook prima che la Promise si risolva
o venga rifiutata.

**Wrong:**

```ts
const pdf = await workbook.savePDF();
```

**Correct:**

```ts
const pdf = await new Promise<Blob>((resolve, reject) => {
  workbook.savePDF(resolve, reject);
});
```

## Failure Mode: usare il numero di fogli come ultimo indice

L’indice uguale al numero di fogli è fuori intervallo: usa un indice da zero a numero di fogli meno uno.

**Wrong:**

```ts
workbook.savePDF(console.log, console.error, {}, workbook.getSheetCount());
```

**Correct:**

```ts
if (workbook.getSheetCount() > 0) {
  workbook.savePDF(
    console.log,
    console.error,
    {},
    workbook.getSheetCount() - 1,
  );
}
```

## Failure Mode: registrare un font senza dati

Fornisci veri dati TrueType ottenuti dall’applicazione. Non basta il nome della famiglia; dati
mancanti o non validi vengono rifiutati.

**Wrong:**

```ts
GC.Spread.Sheets.PDF.PDFFontsManager.registerFont('Inventory Font', {});
```

**Correct:**

```ts
function configurePdfFont(normalTrueTypeBase64: string) {
  const fonts = GC.Spread.Sheets.PDF.PDFFontsManager;
  fonts.registerFont('Inventory Font', { normal: normalTrueTypeBase64 });
  fonts.fallbackFont('Inventory Font');
}
```

## Altri contratti e limiti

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

Per i formati distribuiti, gli script tag e la migrazione degli import,
vedi il `README.md` del pacchetto.
