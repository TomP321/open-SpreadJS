---
name: spread-sheets-languagepackages
description: Use when integrating the Sheetsmith formula language add-in, selecting Italian function names and separators, reading localized formulas, or troubleshooting shared calculation language state and unsupported languages.
---

# Lingua delle formule

Un add-on per la localizzazione delle formule. Il registro delle lingue e i dati per l’italiano sono
già nel core; il modulo verifica la presenza del workbook ma non seleziona una lingua né installa
ulteriori traduzioni.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-languagepackages@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-languagepackages esistente>@npm:@sheetsmith/spread-sheets-languagepackages@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-languagepackages`, sostituendo il relativo segnaposto.

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

Il modulo verifica il costruttore `Workbook` senza modificarlo. Il caricamento ripetuto non ha
effetti aggiuntivi.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import con l’alias installato
(e il nome dell’add-on se hai installato anche il suo alias).

Per gli script tag, carica il core (`dist/<file-prefix>.sheets.all.min.js`)
prima dell’add-on (`dist/<file-prefix>.calcengine.languagepackages.min.js`) dai rispettivi
pacchetti installati. Sostituisci `<file-prefix>` con il prefisso effettivo.
Se manca il globale `GC` l’entry browser lancia un errore; se manca
il costruttore Workbook emette un avviso.

## API principali

Usa `GC.Spread.CalcEngine.LanguagePackages.languagePackages` dal core.

| Export / API             | Che cosa fa                        | Note                                                                 |
| ------------------------ | ---------------------------------- | -------------------------------------------------------------------- |
| `languagePackages()`     | Legge il nome attivo               | `undefined` se nessuna lingua selezionata; non restituisce un elenco |
| `languagePackages('it')` | Seleziona l’italiano               | Restituisce `'it'`                                                   |
| `languagePackages('')`   | Azzera la selezione                | Torna alle formule in inglese                                        |
| `languagePackages('de')` | Richiede una lingua non registrata | Restituisce `undefined` senza cambiare la selezione                  |

## Esempio TypeScript

Seleziona l’italiano prima di inserire le formule localizzate. L’esempio non richiede un host DOM e
ripristina la lingua condivisa alla fine.

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-languagepackages';

const languages = GC.Spread.CalcEngine.LanguagePackages;
const previousLanguage = languages.languagePackages();
const workbook = new GC.Spread.Sheets.Workbook();

try {
  languages.languagePackages('it');
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 1);
  sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(sheet.getFormula(1, 0)); // SOMMA(A1;1,5)

  languages.languagePackages('');
  console.log(sheet.getFormula(1, 0)); // SUM(A1,1.5)
  console.log(sheet.getValue(1, 0)); // 2.5
} finally {
  workbook.destroy();
  languages.languagePackages(previousLanguage ?? '');
}
```

Per visualizzare il workbook, passa al costruttore un host DOM dimensionato
e distruggi il workbook quando smonti la vista.

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Imposta la lingua a livello di applicazione prima di
inserire formule localizzate. Non selezionarla o ripristinarla durante il render o lo smontaggio di
ogni foglio: influenzeresti anche gli altri workbook.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## Failure Mode: aspettarsi che l’import selezioni l’italiano

L’import da solo non seleziona nessuna lingua.

**Wrong:**

```ts
import '@sheetsmith/spread-sheets-languagepackages';
// Questo import non seleziona una lingua delle formule.
```

**Correct:**

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-languagepackages';
GC.Spread.CalcEngine.LanguagePackages.languagePackages('it');
```

## Failure Mode: mescolare separatori decimali e degli argomenti

Con `languages` e `sheet` dell’esempio e l’italiano attivo, non usare i separatori inglesi con un
nome di funzione italiano.

**Wrong:**

```ts
sheet.setFormula(1, 0, '=SOMMA(A1,1.5)');
```

**Correct:**

```ts
sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
console.log(sheet.getValue(1, 0)); // 2.5
```

## Failure Mode: interpretare il valore restituito come elenco delle lingue

La lettura restituisce soltanto il nome attivo. Una lingua non supportata non ripristina l’inglese:
per farlo usa una stringa vuota.

**Wrong:**

```ts
const installedLanguages = languages.languagePackages();
```

**Correct:**

```ts
const activeLanguage = languages.languagePackages();
if (activeLanguage === 'it') {
  languages.languagePackages('');
}
console.log(languages.languagePackages()); // undefined
```

## Altri contratti e limiti

- La lingua delle formule è condivisa da tutti i workbook che usano la stessa istanza del core; non
  è un’opzione del foglio o del workbook. Selezionala prima di leggere o scrivere formule
  localizzate.
- In italiano usa i nomi delle funzioni localizzati, il punto e virgola tra gli argomenti e la
  virgola decimale. `getFormula` restituisce il testo nella lingua attiva senza il segno `=`
  iniziale. Il calcolo usa la rappresentazione indipendente dalla lingua; cambiando lingua non
  cambia il risultato numerico di una formula già memorizzata.
- L’italiano è il pacchetto di formule localizzate incluso. L’import non aggiunge tedesco, francese,
  spagnolo o altre lingue.
- Selezionare la lingua delle formule è diverso dal tradurre l’interfaccia: per quella usa il
  relativo pacchetto di risorse.

Per i formati distribuiti, gli script tag e la migrazione degli import,
vedi il `README.md` del pacchetto.
