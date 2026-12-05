---
name: spread-sheets-shapes
description: Use when integrating Sheetsmith worksheet auto shapes, installing the shapes add-in with its core peer, adding or editing named shape objects, changing their stacking order, or troubleshooting duplicate names and browser load order.
---

# Forme nei fogli

Add-on opzionale per le forme automatiche nei fogli. Collezioni, modelli e rendering sono già implementati dal core.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-shapes@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-shapes esistente>@npm:@sheetsmith/spread-sheets-shapes@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-shapes`, sostituendo il relativo segnaposto.

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

L’add-on non espone export nominati né di default: importalo per il suo effetto
di inizializzazione. Verifica soltanto la presenza del costruttore `Workbook`,
senza registrare un motore separato o modificare il workbook. Puoi caricarlo più volte.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Se manca il costruttore Workbook emette un avviso.
Carica `dist/<file-prefix>.sheets.all.min.js` prima di
`dist/<file-prefix>.sheets.shapes.min.js`.

## API principali

Le API qui sotto appartengono al core, non sono export dell’add-on.

| Export / API                                        | Che cosa fa                                     | Note                                       |
| --------------------------------------------------- | ----------------------------------------------- | ------------------------------------------ |
| `Shapes.AutoShapeType`                              | Seleziona una geometria predefinita             | Es. rectangle                              |
| `sheet.shapes.add(name, type, x, y, width, height)` | Crea una forma                                  | Coordinate e dimensioni in pixel           |
| `shape.name()`, `type()`                            | Legge nome e tipo                               |                                            |
| `shape.x()`, `y()`, `width()`, `height()`           | Legge posizione e dimensioni                    | Pixel                                      |
| `shape.text(value?)`, `width(value?)`               | Legge o aggiorna testo e larghezza              | Per forme automatiche                      |
| `sheet.shapes.get(name)`                            | Ricerca una forma, anche membro di un gruppo    | undefined se assente                       |
| `sheet.shapes.all()`                                | Elenca le forme al livello superiore            | Include i gruppi, non i singoli membri     |
| `sheet.shapes.zIndex(name, index)`                  | Sposta una forma nell’ordine di sovrapposizione | Indice da zero al livello superiore        |
| `sheet.shapes.remove(name)`, `clear()`              | Rimuove una forma o svuota la collezione        | Rimuovere un gruppo rimuove anche i membri |

## Esempio TypeScript

Crea un rettangolo con testo sopra un foglio, ridimensionalo, recuperalo per nome e rimuovilo. Il modello non richiede un host DOM; per visualizzarlo passa un host HTML al costruttore del workbook e distruggilo al termine.

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-shapes';

const { Workbook, Shapes } = GC.Spread.Sheets;
const workbook = new Workbook();
try {
  const sheet = workbook.getActiveSheet();
  const box = sheet.shapes.add(
    'Box',
    Shapes.AutoShapeType.rectangle,
    50,
    50,
    120,
    80,
  );
  box.text('Review');
  box.width(160);
  console.log(sheet.shapes.get('Box')?.text()); // Review
  sheet.shapes.remove('Box');
} finally {
  workbook.destroy();
}
```

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Aggiungi o cerca le forme nel workbook esistente durante l’inizializzazione o da un evento, non ad ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## Failure Mode: importare le forme dall’add-on

Il namespace Shapes appartiene al core.

**Wrong:**

```ts
import { Shapes } from '@sheetsmith/spread-sheets-shapes';
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-shapes';
const { Shapes } = GC.Spread.Sheets;
```

I frammenti successivi assumono sheet inizializzato e Shapes importato dal core.

## Failure Mode: creare due forme con lo stesso nome

Il secondo inserimento lancia un errore, non aggiorna l’oggetto.

**Wrong:**

```ts
sheet.shapes.add('Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
sheet.shapes.add('Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
```

**Correct:**

```ts
const box =
  sheet.shapes.get('Box') ??
  sheet.shapes.add('Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
console.log(box.name());
```

Cerca prima per nome se l’inizializzazione può avvenire più volte. Usa un nome diverso per una seconda forma.

## Failure Mode: confondere l’indice di sovrapposizione con un numero da uno

Su un foglio vuoto crea due forme in quest’ordine:

```ts
const first = sheet.shapes.add(
  'First',
  Shapes.AutoShapeType.rectangle,
  10,
  10,
  100,
  50,
);
const second = sheet.shapes.add(
  'Second',
  Shapes.AutoShapeType.rectangle,
  20,
  20,
  100,
  50,
);
```

**Wrong:**

```ts
// L’indice 0 è la prima posizione, non l’ultima.
sheet.shapes.zIndex('First', 0);
```

**Correct:**

```ts
sheet.shapes.zIndex('First', 1);
console.log(sheet.shapes.all()[0] === second); // true
console.log(sheet.shapes.all()[1] === first); // true
```

L’indice 1 posiziona First dopo Second senza rimuovere o ricreare le forme.

## Altri contratti e limiti

- Usa un nome univoco per ogni forma nel foglio: un inserimento con un nome già presente lancia un errore.
- Le coordinate e le dimensioni geometriche sono in pixel, non indici di riga e colonna.
- I metodi per il testo si applicano alle forme che lo supportano, non a tutti i tipi specializzati (es. immagini o gruppi).
- Usa la firma pubblica a due argomenti di `zIndex` per cambiare l’ordine; non assumere che altre funzioni disponibili a runtime siano dichiarate nell’API TypeScript.

Per i formati distribuiti e la migrazione degli import, vedi il `README.md`.
