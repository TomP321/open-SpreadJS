# spread-sheets-designer-resources-it

Un pacchetto di risorse per integrare un Designer in italiano nella tua
applicazione, con una traduzione originale delle etichette del ribbon,
dei dialoghi e dei comandi nella terminologia italiana di Excel.

## Caratteristiche principali

- Catalogo italiano con le stesse chiavi e gli stessi segnaposto del catalogo inglese.
- Registrazione automatica delle risorse all'import del pacchetto.
- Supporto per moduli ESM, CommonJS e caricamento tramite script tag.

## Installazione

Il pacchetto italiano non ha un corrispondente nel componente di riferimento:
installalo direttamente, senza un alias per il pacchetto di lingua.
Per condividere il Designer e il core con il resto della tua applicazione,
configura invece i loro alias npm nel `package.json` prima di installare:

```json
{
  "<nome del pacchetto peer del Designer>": "npm:@sheetsmith/spread-sheets-designer@^<version>",
  "<nome del pacchetto peer del core>": "npm:@sheetsmith/spread-sheets@^<version>"
}
```

Sostituisci i segnaposto con i nomi dei peer indicati nei manifest del pacchetto
di risorse e del Designer, e con la versione che vuoi utilizzare. Poi installa:

```bash
npm install @sheetsmith/spread-sheets-designer-resources-it react react-dom antd dayjs
```

## Peer dependencies

Il Designer è il peer diretto: il tuo progetto porta la propria istanza,
quella su cui il pacchetto registra le etichette italiane.
Il Designer richiede a sua volta il core, `react` e `react-dom` (>=18.3.1),
`antd` (^6.7.2) e `dayjs` (^1.11.23). Non installare una seconda copia del
Designer per caricare le risorse.

## Quick start

Prima di creare l'editor, importa le risorse nel modulo di inizializzazione:

```ts
import {
  resources,
  italianResources,
} from '@sheetsmith/spread-sheets-designer-resources-it';

console.log(resources.ribbon.home.bold); // Grassetto
console.log(italianResources.formatDialog.title); // Formato celle
console.log(resources === italianResources); // true
```

Se non devi leggere direttamente le etichette, basta
`import '@sheetsmith/spread-sheets-designer-resources-it';`.
L'import carica il Designer peer e registra il catalogo italiano; non crea un
editor. In CommonJS puoi usare `require('@sheetsmith/spread-sheets-designer-resources-it')`.

## Comportamento da conoscere

- L'inglese rimane la lingua di default fino al caricamento delle risorse IT
  (o a una chiamata equivalente a `setResources` del Designer).
- La registrazione fonde il catalogo nel catalogo condiviso del Designer:
  aggiorna le chiavi comuni e conserva quelle aggiuntive della tua applicazione.
  Per personalizzare un'etichetta usa `setResources` dopo la registrazione della lingua.
- `resources` e `italianResources` sono lo stesso oggetto, non due copie.
  Trattalo in sola lettura.
- Carica la lingua prima di creare il Designer: le etichette e le misure del ribbon
  possono essere calcolate all'avvio. La registrazione non aggiorna automaticamente
  gli editor esistenti. Un nuovo import di un modulo già caricato non riesegue
  la registrazione.
- Se usi script tag, carica nell'ordine il bundle browser del core, quello del
  Designer (autosufficiente per la UI) e quello delle risorse IT
  (il file con suffisso `resource.it.min.js` in `dist/` del pacchetto),
  prima di creare l'editor. Il bundle pubblica il catalogo in
  `GC.Spread.Sheets.DesignerResources` e chiama `setResources` se disponibile.

## API

| Export             | Che cosa fa                                                         | Note                                      |
| ------------------ | ------------------------------------------------------------------- | ----------------------------------------- |
| `resources`        | Espone il catalogo italiano registrato dal pacchetto                | Named export, alias di `italianResources` |
| `italianResources` | Espone la traduzione italiana con la struttura del catalogo inglese | Named export; da trattare in sola lettura |

Non cambia l'interfaccia del pacchetto di risorse con l'allineamento:
`import { resources, italianResources } from '@sheetsmith/spread-sheets-designer-resources-it'`
rimane valido prima e dopo. Per i cambiamenti della UI, dei peer e del lifecycle
consulta il README del Designer.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-designer-resources-it
npm run typecheck -w @sheetsmith/spread-sheets-designer-resources-it
npm test -w @sheetsmith/spread-sheets-designer-resources-it -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel pubblico; `lib/resources.ts` contiene la traduzione
  e `lib/browser.ts` è l'adattatore per script tag.
- `test/` verifica le etichette, la corrispondenza delle chiavi e dei segnaposto
  con il catalogo inglese, e la registrazione nel catalogo condiviso.
- Licenza MIT (vedi `LICENSE.md`).

### Per agenti AI

Per chi consuma il pacchetto, la skill
[`skills/spread-sheets-designer-resources-it/SKILL.md`](skills/spread-sheets-designer-resources-it/SKILL.md)
riassume setup, registrazione e Failure Mode più comuni.
Per chi modifica la libreria, segui le convenzioni in `AGENTS.md` e le skill
di progetto in `.claude/skills/`.
