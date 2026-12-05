# spread-sheets-designer-resources-en

Un pacchetto di risorse per il Designer che raccoglie le etichette in inglese
del ribbon, dei comandi e dei dialoghi.

## Caratteristiche principali

- Catalogo delle etichette inglesi condiviso con il Designer.
- Registrazione automatica delle risorse all'import del pacchetto.
- Supporto per moduli ESM, CommonJS e caricamento tramite script tag.

## Installazione

Il pacchetto risolve il Designer attraverso il nome del peer del componente di
riferimento. Configura gli alias npm nel `package.json` del tuo progetto prima
di installare:

```json
{
  "<nome del pacchetto peer del Designer>": "npm:@sheetsmith/spread-sheets-designer@^<version>",
  "<nome del pacchetto peer del core>": "npm:@sheetsmith/spread-sheets@^<version>"
}
```

Sostituisci i segnaposto con i nomi dei peer indicati nei manifest del pacchetto
di risorse e del Designer, e con la versione che vuoi utilizzare. Poi installa:

```bash
npm install @sheetsmith/spread-sheets-designer-resources-en react react-dom antd dayjs
```

Se il tuo progetto importa già il pacchetto di risorse del componente di
riferimento, puoi usare a tua volta l'alias npm
`"<nome del pacchetto di risorse già importato>": "npm:@sheetsmith/spread-sheets-designer-resources-en@^<version>"`.

## Peer dependencies

Il Designer è il peer diretto: usa la stessa istanza che hai installato nella
tua applicazione, così la registrazione avviene nel catalogo che l'editor legge.
Il Designer richiede a sua volta il core, `react` e `react-dom` (>=18.3.1),
`antd` (^6.7.2) e `dayjs` (^1.11.23). Le risorse non includono una seconda
copia del Designer.

## Quick start

Prima di creare l'editor, importa le risorse nel tuo modulo di inizializzazione:

```ts
import { resources } from '@sheetsmith/spread-sheets-designer-resources-en';

console.log(resources.ribbon.home.bold); // Bold
```

Se non ti serve leggere il catalogo, basta l'import
`import '@sheetsmith/spread-sheets-designer-resources-en';`. L'import carica il
Designer peer e registra le etichette; non crea un editor.

## Comportamento da conoscere

- L'inglese è già disponibile di default nel Designer: il pacchetto espone
  e registra lo stesso catalogo, non una seconda traduzione.
- La registrazione fonde le risorse nel catalogo condiviso: le chiavi in comune
  vengono aggiornate e quelle omesse conservate.
- `resources` è lo stesso oggetto esportato dal Designer come
  `englishResources`, non una copia. Non modificare direttamente le etichette.
- Carica la lingua prima di creare l'editor: la registrazione non aggiorna
  automaticamente le istanze esistenti. Importare di nuovo un modulo già
  caricato non riesegue la registrazione.
- Se usi script tag, carica il core, poi il bundle del Designer e infine
  quello delle risorse. Il bundle delle risorse EN legge il catalogo già
  presente nel namespace globale e lo passa a `setResources` quando disponibile:
  non contiene un secondo catalogo inglese.

## API

| Export      | Che cosa fa                             | Note                                                                    |
| ----------- | --------------------------------------- | ----------------------------------------------------------------------- |
| `resources` | Espone il catalogo inglese del Designer | Named export; l'import registra le risorse, da trattare in sola lettura |

Non cambia l'interfaccia del pacchetto di risorse con l'allineamento:
`import { resources } from '@sheetsmith/spread-sheets-designer-resources-en'`
rimane valido prima e dopo. Per i cambiamenti della UI, dei peer e del lifecycle
consulta il README del Designer.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-designer-resources-en
npm run typecheck -w @sheetsmith/spread-sheets-designer-resources-en
npm test -w @sheetsmith/spread-sheets-designer-resources-en -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel pubblico; `lib/browser.ts` è l'adattatore per script tag.
- `test/` verifica le etichette e la registrazione nel catalogo condiviso.
- Licenza MIT (vedi `LICENSE.md`).

### Per agenti AI

Per chi consuma il pacchetto, parti dalla skill
[spread-sheets-designer-resources-en](skills/spread-sheets-designer-resources-en/SKILL.md):
contiene setup, registrazione delle risorse e pattern da evitare.
Per chi modifica la libreria, segui le convenzioni in `AGENTS.md` e le skill
di progetto in `.claude/skills/`.
