---
name: spread-sheets-resources-it
description: Use when localizing the Sheetsmith spreadsheet to Italian, registering culture and UI resources, entering Italian formulas, or troubleshooting the separate shared UI culture and calculation language settings.
---

# Risorse italiane

Pacchetto di localizzazione italiana (it-IT) del core: formati di numeri, date e valute, testi di menu, filtri, commenti, pannelli, barra di stato ed etichette dei fogli.

## Installazione e peer

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-resources-it@^0.1.0
```

Se il tuo progetto importava già il pacchetto di riferimento, puoi installarlo con
l’alias `"<spread-sheets-resources-it esistente>@npm:@sheetsmith/spread-sheets-resources-it@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-resources-it`, sostituendo il relativo segnaposto.

Il progetto che installa il pacchetto porta la propria istanza del core, usando
l’alias indicato sopra. Non installare una seconda copia del core sotto un nome
diverso: usa lo stesso alias in tutti gli import. Il pacchetto non richiede React.

Il pacchetto espone cinque export nominati e registra le risorse all’import.

Usa import namespace o nominati dal core, non il vecchio import di default.
Nei frammenti sostituisci il segnaposto dell’import del core con l’alias installato
(e il nome del pacchetto se hai installato anche il suo alias).

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file corrispondono a quelli del componente di riferimento.
Per gli script tag, carica prima il core, poi il pacchetto, dai rispettivi
alias installati. Se manca il globale `GC`, l’entry browser lancia un errore
di ordine di caricamento. Seleziona poi la cultura della UI prima di creare i controlli.
Carica `dist/<file-prefix>.sheets.all.min.js` prima di
`dist/<file-prefix>.sheets.resources.it.min.js`.

## API principali

Gli ultimi metodi della tabella appartengono al core.

| Export / API                                                   | Che cosa fa                                        | Note                                                                               |
| -------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `cultureName`                                                  | Chiave di registrazione                            | `'it-it'`                                                                          |
| `cultureDisplayName`                                           | Nome della cultura                                 | `'it-IT'`                                                                          |
| `culture`                                                      | Dati di cultura, convenzioni e formati predefiniti | Sola lettura                                                                       |
| `resources`                                                    | Testi UI per namespace                             | Es. contextMenu, filter, comments; sola lettura                                    |
| `registerItalian(gc)`                                          | Registra su un namespace esplicito                 | true se registrato, false con avviso se manca un manager compatibile; può lanciare |
| `GC.Spread.Common.CultureManager.culture('it-it')`             | Seleziona la cultura UI                            | Chiavi non sensibili a maiuscole/minuscole                                         |
| `CultureManager.getCultureInfo('it-it')`                       | Legge la cultura registrata                        | Formati e convenzioni                                                              |
| `CultureManager.getResources('it-it')`                         | Legge i testi registrati                           |                                                                                    |
| `GC.Spread.CalcEngine.LanguagePackages.languagePackages('it')` | Seleziona le formule italiane                      | Stringa vuota per ripristinare l’inglese                                           |

## Esempio TypeScript

Seleziona esplicitamente la cultura della UI e usa le formule italiane in un workbook senza host DOM. Al termine dell’esempio isolato ripristina le impostazioni condivise in inglese.

```ts
import { GC } from '<spread-sheets esistente>';
import {
  cultureName,
  registerItalian,
} from '@sheetsmith/spread-sheets-resources-it';

const cultures = GC.Spread.Common.CultureManager;
const languages = GC.Spread.CalcEngine.LanguagePackages;

if (!registerItalian(GC)) {
  throw new Error('Italian resources could not be registered');
}
cultures.culture(cultureName);

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 1);
  sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(sheet.getFormula(1, 0)); // SOMMA(A1;1,5)
  console.log(cultures.getCultureInfo(cultureName).NumberFormat.currencySymbol); // €

  languages.languagePackages('');
  console.log(sheet.getFormula(1, 0)); // SUM(A1,1.5)
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(cultures.culture()); // it-IT
} finally {
  workbook.destroy();
  cultures.culture('en-us');
  languages.languagePackages('');
}
```

In React importa il pacchetto all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
`SpreadSheetsProvider` (controlla che non sia nullo). Seleziona cultura e lingua delle formule all’avvio prima di montare SpreadSheets. Inserisci le formule nel workbook del wrapper.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
Il pacchetto non esporta componenti React o provider propri.

## Failure Mode: assumere che la registrazione selezioni la cultura della UI

I frammenti seguenti usano gli import, cultures e languages dell’esempio.

**Wrong:**

```ts
registerItalian(GC);
// Si presume erroneamente che la UI sia in italiano.
```

**Correct:**

```ts
if (registerItalian(GC)) {
  cultures.culture(cultureName);
}
```

La registrazione attiva le formule italiane ma non seleziona la cultura UI.

## Failure Mode: ripristinare la cultura UI per ripristinare la lingua delle formule

Le due impostazioni sono indipendenti.

**Wrong:**

```ts
cultures.culture('en-us');
// Si presume erroneamente che le formule siano in inglese.
```

**Correct:**

```ts
cultures.culture('en-us');
languages.languagePackages('');
```

Se vuoi ripristinare solo la lingua delle formule, ometti la chiamata a culture.

## Failure Mode: leggere la valuta registrata dai dati grezzi

L’oggetto culture non è un CultureInfo tipizzato e potrebbe non corrispondere alla cultura attiva. Non usare un cast per accedere alle proprietà dei formati.

**Wrong:**

```ts
import { culture } from '@sheetsmith/spread-sheets-resources-it';
const currencySymbol = culture.NumberFormat.currencySymbol;
```

**Correct:**

```ts
const currencySymbol =
  cultures.getCultureInfo(cultureName).NumberFormat.currencySymbol;
console.log(currencySymbol); // €
```

## Altri contratti e limiti

- Importa le risorse dopo il core e prima di creare il workbook. L’import registra i testi italiani e attiva le formule italiane se supportate, ma non seleziona la cultura della UI.
- Tratta gli oggetti esportati come sola lettura: sono dati semplici di tipo `Record<string, unknown>`, non istanze di `CultureInfo`. Leggi la cultura registrata dal manager.
- La registrazione ripetuta conserva l’eventuale istanza italiana e unisce i namespace delle risorse. Può lanciare se manca la cultura italiana e il core non fornisce un costruttore `CultureInfo`, o se la registrazione fallisce. Un manager assente o incompatibile produce un avviso e restituisce false. Un esito positivo non garantisce che un core esterno supporti le formule italiane.
- Cultura UI e lingua delle formule sono impostazioni distinte e condivise da tutti i workbook della stessa istanza del core. Gestiscile centralmente: non ripristinarle allo smontaggio di ogni singolo workbook.
- Con le formule italiane usa il punto e virgola tra gli argomenti e la virgola decimale. `getFormula()` restituisce il testo localizzato senza il segno uguale iniziale; memorizzazione, `toJSON()` e XLSX usano la rappresentazione inglese invariante.
- `languagePackages('')` ripristina l’uso delle formule inglesi senza cambiare la cultura della UI. Seleziona la cultura prima di creare i controlli: cambiarla dopo non ricostruisce quelli che memorizzano i testi alla costruzione.

Per i formati distribuiti e la migrazione degli import, vedi il `README.md`.
