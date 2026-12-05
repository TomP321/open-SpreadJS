# spread-sheets-shapes

Add-on opzionale per le forme automatiche nei fogli. Collezioni, modelli e rendering sono già implementati dal core.

## Caratteristiche principali

- **Forme geometriche**: aggiungi forme con testo, posizione e dimensioni.
- **Gestione per nome**: ricerca, rimuovi e riordina le forme.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-shapes@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-shapes esistente>@npm:@sheetsmith/spread-sheets-shapes@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-shapes`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

L’add-on non espone export nominati né di default: importalo per il suo effetto
di inizializzazione. Verifica soltanto la presenza del costruttore `Workbook`,
senza registrare un motore separato o modificare il workbook. Puoi caricarlo più volte.

## Quick start

Crea un rettangolo con testo sopra un foglio, ridimensionalo, recuperalo per nome e rimuovilo. Il modello non richiede un host DOM; per visualizzarlo passa un host HTML al costruttore del workbook e distruggilo al termine.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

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

## Comportamento da conoscere

- Usa un nome univoco per ogni forma nel foglio: un inserimento con un nome già presente lancia un errore.
- Le coordinate e le dimensioni geometriche sono in pixel, non indici di riga e colonna.
- I metodi per il testo si applicano alle forme che lo supportano, non a tutti i tipi specializzati (es. immagini o gruppi).
- Usa la firma pubblica a due argomenti di `zIndex` per cambiare l’ordine; non assumere che altre funzioni disponibili a runtime siano dichiarate nell’API TypeScript.

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Aggiungi o cerca le forme nel workbook esistente durante l’inizializzazione o da un evento, non ad ogni render.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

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

## Migrazione dagli import precedenti

L’API e l’import del pacchetto non cambiano. Se usavi l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-shapes';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-shapes';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Se manca il costruttore Workbook emette un avviso.

| Percorso                                           | Formato                               |
| -------------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.sheets.shapes.esm.js`          | ESM                                   |
| `dist/<file-prefix>.sheets.shapes.cjs`             | CommonJS                              |
| `dist/<file-prefix>.sheets.shapes.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |
| `dist/<file-prefix>.sheets.shapes.min.js`          | Script tag (compatibile AMD/CommonJS) |

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-shapes/dist/<file-prefix>.sheets.shapes.min.js"></script>
```

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-shapes
npm run typecheck -w @sheetsmith/spread-sheets-shapes
npm test -w @sheetsmith/spread-sheets-shapes -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel; `lib/install.ts` contiene
  il controllo del core, `lib/browser.ts` l’entry per gli script tag.
- I test Vitest in `test/` verificano il comportamento del pacchetto.
- Ogni modifica visibile al consumer va in `[Unreleased]` di
  [CHANGELOG.md](../../CHANGELOG.md), con eventuale migrazione prima/dopo.

### Per agenti AI

- Contratto d’uso per chi **consuma** il pacchetto:
  [skills/spread-sheets-shapes/SKILL.md](skills/spread-sheets-shapes/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
