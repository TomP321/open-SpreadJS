# spread-sheets-languagepackages

Un add-on per la localizzazione delle formule. Il registro delle lingue e i dati per l’italiano sono
già nel core; il modulo verifica la presenza del workbook ma non seleziona una lingua né installa
ulteriori traduzioni.

## Caratteristiche principali

- **Formule in italiano**: nomi delle funzioni e separatori localizzati.
- **Rappresentazione indipendente dalla lingua**: il valore calcolato non cambia quando cambi lingua.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-languagepackages@^0.1.0
```

Se il tuo progetto importava già l’add-on di riferimento, puoi installarlo con
l’alias `"<spread-sheets-languagepackages esistente>@npm:@sheetsmith/spread-sheets-languagepackages@^0.1.0"`
al posto di `@sheetsmith/spread-sheets-languagepackages`, sostituendo il relativo segnaposto.

## Peer dependencies

Il progetto che installa l’add-on porta la propria istanza del core, usando
l’alias di installazione indicato sopra. Non installare una seconda copia del
core sotto un nome diverso: usa lo stesso alias in tutti gli import.
L’add-on non richiede React e non ha export nominati né di default: importalo
per il suo effetto di inizializzazione.

Il modulo verifica il costruttore `Workbook` senza modificarlo. Il caricamento ripetuto non ha
effetti aggiuntivi.

## Quick start

Seleziona l’italiano prima di inserire le formule localizzate. L’esempio non richiede un host DOM e
ripristina la lingua condivisa alla fine. Nel codice sostituisci il segnaposto dell’import del core
con
l’alias installato (e il nome dell’add-on se hai installato anche il suo alias).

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

## Comportamento da conoscere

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

In React importa l’add-on all’avvio dell’applicazione. Usa il workbook
fornito dall’inizializzatore di `SpreadSheets` o da `useSpreadSheets` dentro
il provider (controlla che non sia nullo). Imposta la lingua a livello di applicazione prima di
inserire formule localizzate. Non selezionarla o ripristinarla durante il render o lo smontaggio di
ogni foglio: influenzeresti anche gli altri workbook.
Lascia che sia il wrapper a distruggere il workbook che gestisce.
L’add-on non esporta componenti React propri.

## API principali

Usa `GC.Spread.CalcEngine.LanguagePackages.languagePackages` dal core.

| Export / API             | Che cosa fa                        | Note                                                                 |
| ------------------------ | ---------------------------------- | -------------------------------------------------------------------- |
| `languagePackages()`     | Legge il nome attivo               | `undefined` se nessuna lingua selezionata; non restituisce un elenco |
| `languagePackages('it')` | Seleziona l’italiano               | Restituisce `'it'`                                                   |
| `languagePackages('')`   | Azzera la selezione                | Torna alle formule in inglese                                        |
| `languagePackages('de')` | Richiede una lingua non registrata | Restituisce `undefined` senza cambiare la selezione                  |

## Migrazione dagli import precedenti

L’API del workbook e l’import laterale dell’add-on non cambiano. Se usavi
l’import di default del core, usa invece un import namespace o nominato.

#### SBAGLIATO ❌

```ts
import GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-languagepackages';
```

#### CORRETTO ✅

```ts
import * as GC from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-languagepackages';
```

## Formati distribuiti

Sostituisci `<file-prefix>` con il prefisso effettivo del file nel pacchetto
installato: i nomi dei file sono quelli del componente di riferimento.

| Percorso                                                         | Formato                               |
| ---------------------------------------------------------------- | ------------------------------------- |
| `dist/<file-prefix>.calcengine.languagepackages.esm.js`          | ESM                                   |
| `dist/<file-prefix>.calcengine.languagepackages.cjs`             | CommonJS                              |
| `dist/<file-prefix>.calcengine.languagepackages.min.js`          | Script tag (compatibile AMD/CommonJS) |
| `dist/<file-prefix>.calcengine.languagepackages.d.ts` / `.d.cts` | Dichiarazioni dei tipi                |

Per gli script tag, carica prima il core, poi l’add-on (adatta i percorsi
agli alias installati):

```html
<script src="./node_modules/<spread-sheets esistente>/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@sheetsmith/spread-sheets-languagepackages/dist/<file-prefix>.calcengine.languagepackages.min.js"></script>
```

Se manca il globale `GC` l’entry browser lancia un errore di ordine di
caricamento; se manca il costruttore Workbook emette un avviso.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-languagepackages
npm run typecheck -w @sheetsmith/spread-sheets-languagepackages
npm test -w @sheetsmith/spread-sheets-languagepackages -- --maxWorkers=4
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
  [skills/spread-sheets-languagepackages/SKILL.md](skills/spread-sheets-languagepackages/SKILL.md)
  (pubblicato anche nel pacchetto npm).
- Per chi **modifica** la libreria: `AGENTS.md` e le skill
  `.claude/skills/riskapp-*` nella radice del repository.

Licenza: MIT (vedi [LICENSE.md](LICENSE.md)).
