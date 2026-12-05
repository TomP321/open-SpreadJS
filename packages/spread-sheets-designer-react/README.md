# spread-sheets-designer-react

Un componente React per integrare il Designer di Sheetsmith nelle tue applicazioni,
con ribbon, pannelli e workbook. Il wrapper gestisce il ciclo di vita del controllo
e mette a disposizione la sua istanza attiva.

## Caratteristiche principali

- **Host React**: configurazione del Designer e opzioni iniziali del workbook.
- **Tema condiviso**: eredita il tema del tuo ConfigProvider Ant Design.
- **Accesso programmatico**: callback di inizializzazione, provider e hook.

## Installazione

Sostituisci i segnaposto con i nomi completi dei pacchetti di riferimento aventi
lo stesso suffisso. Installa il core e il Designer sotto questi alias per condividere
una sola istanza di ciascun pacchetto.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets" "<spread-sheets-designer esistente>@npm:@sheetsmith/spread-sheets-designer" @sheetsmith/spread-sheets-designer-react
```

Se la tua applicazione importa già il wrapper di riferimento, usa
`"<spread-sheets-designer-react esistente>@npm:@sheetsmith/spread-sheets-designer-react"`
al posto di `@sheetsmith/spread-sheets-designer-react`. Mantieni gli stessi alias
del core e del Designer.

## Peer dependencies

Il progetto fornisce il Designer (che a sua volta usa il core), React e ReactDOM
(>=18.3.1, sviluppo e test con 19.3.1), Ant Design (^6.7.2) e dayjs (^1.11.23).
Usa versioni corrispondenti di React e ReactDOM.

```bash
npm install "react@>=18.3.1" "react-dom@>=18.3.1" "antd@^6.7.2" "dayjs@^1.11.23"
```

## Quick start

Sostituisci i segnaposto negli import CSS con i nomi degli alias installati.

```tsx
import { Designer } from '@sheetsmith/spread-sheets-designer-react';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';
import '<spread-sheets-designer esistente>/styles/gc.spread.sheets.designer.min.css';

export function DesignerScreen() {
  return <Designer styleInfo={{ height: 480 }} />;
}
```

## Comportamento da conoscere

- Un nuovo oggetto `config` definito aggiorna il controllo montato;
  `spreadOptions` viene passato solo alla costruzione. Impostare `config` a
  `undefined` non ripristina la configurazione.
- Dimensiona l'host con `styleInfo` (larghezza e altezza al 100% di default).
  Allo smontaggio il wrapper distrugge il controllo: non distruggerlo tu.
  La callback di inizializzazione riceve il controllo sottostante, non il
  componente React.
- Usa un solo host per provider. L'hook restituisce il Designer attivo o `null`
  prima dell'inizializzazione e dopo lo smontaggio. Fuori dal provider il context
  vale `undefined` e l'hook lancia un errore; un host autonomo non richiede il provider.

### Tema del consumer

Il wrapper npm segue il tema effettivo del `ConfigProvider` Ant Design più vicino,
compresi token ereditati, personalizzazioni dei componenti e algoritmi del tema.
Non occorrono prop aggiuntive o callback di inizializzazione.

```tsx
import { ConfigProvider, theme } from 'antd';
import { Designer } from '@sheetsmith/spread-sheets-designer-react';

export function ThemedDesigner({ dark }: { dark: boolean }) {
  return (
    <ConfigProvider theme={dark ? { algorithm: theme.darkAlgorithm } : {}}>
      <Designer styleInfo={{ height: 480 }} />
    </ConfigProvider>
  );
}
```

**Prima:** l'host non propagava il tema del provider circostante: dovevi chiamare
`designer.setConfigProviderTheme(theme)` manualmente.

**Dopo:** lo stesso `<Designer />` propaga la configurazione effettiva al montaggio e
quando cambia, senza ricreare il controllo o il workbook. Un tema effettivo
`undefined` ripristina i default del Designer. Per tornare al tema di default senza
che Ant Design rimonti i propri figli, mantieni il provider e passa `theme={{}}`
anziché rimuovere la prop. L'entry per script tag usa il runtime Ant Design del
Designer standalone e non legge il context di un provider npm.

### Accesso programmatico e migrazione al componente funzionale

JSX e prop esistenti (compresa `designerInitialized`) rimangono invariati.
Usa import nominati per tutti gli export, non un default import.

#### SBAGLIATO ❌

Non costruire il componente React con `new Designer(props)` e non usare più una ref
alla classe del wrapper:

```tsx
const wrapperRef = React.createRef<Designer>();
<Designer ref={wrapperRef} />;
```

#### CORRETTO ✅

Accedi al controllo effettivo con la callback di inizializzazione:

```tsx
<Designer
  designerInitialized={(designer) => {
    designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
  }}
/>
```

Con il provider puoi accedere al controllo anche da un componente fratello
(l'esempio presuppone gli import CSS del Quick start):

```tsx
import {
  Designer,
  DesignerProvider,
  useDesigner,
} from '@sheetsmith/spread-sheets-designer-react';

function DesignerConsumer() {
  const designer = useDesigner();
  return <span>{designer ? 'Designer ready' : 'Initializing…'}</span>;
}

export function DesignerScreen() {
  return (
    <DesignerProvider>
      <Designer styleInfo={{ height: 480 }} />
      <DesignerConsumer />
    </DesignerProvider>
  );
}
```

## API principali

| Export                                      | Che cosa fa                                                       | Note                                      |
| ------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| `Designer`, `DesignerProp`                  | Monta il controllo e configura host, opzioni iniziali e callback. | `spreadOptions` solo alla costruzione.    |
| `DesignerProvider`, `DesignerProviderProps` | Condivide il controllo ospitato con i discendenti.                | Un host per provider.                     |
| `DesignerContext`, `useDesigner`            | Leggono il controllo attivo.                                      | L'hook verifica la presenza del provider. |

## Script tag (senza bundler)

Usa React e ReactDOM 18.3.1 per questi percorsi UMD: React 19 non distribuisce più
questi file. Installa anche `@sheetsmith/spread-sheets-designer-resources-en` se
usi lo script delle risorse inglesi nell'esempio.

Le build per script tag mantengono i nomi dei file del wrapper di riferimento
(`.js` e `.min.js`). Carica prima React/ReactDOM, il core e il Designer come globali.
Il bundle registra il componente in `GC.Spread.Sheets.Designer.React`, senza provider,
context e hook. Adatta i percorsi HTML ai nomi dei pacchetti che hai installato
(alias se presenti).

```html
<link
  rel="stylesheet"
  href="/node_modules/@sheetsmith/spread-sheets/styles/gc.spread.sheets.css"
/>
<link
  rel="stylesheet"
  href="/node_modules/@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css"
/>
<link
  rel="stylesheet"
  href="/node_modules/@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css"
/>
<div id="host" style="width: 900px; height: 480px"></div>
<script src="/node_modules/react/umd/react.production.min.js"></script>
<script src="/node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="/node_modules/@sheetsmith/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="/node_modules/@sheetsmith/spread-sheets-designer/dist/gc.spread.sheets.designer.all.min.js"></script>
<script src="/node_modules/@sheetsmith/spread-sheets-designer-resources-en/dist/gc.spread.sheets.designer.resource.en.min.js"></script>
<script src="/node_modules/@sheetsmith/spread-sheets-designer-react/dist/gc.spread.sheets.designer.react.min.js"></script>
<script>
  var Designer = GC.Spread.Sheets.Designer.React.Designer;
  ReactDOM.createRoot(document.getElementById('host')).render(
    React.createElement(Designer, null),
  );
</script>
```

La documentazione pubblica v19 descrive solo l'uso tramite bundler per questo
wrapper e non indica un globale per script tag; la libreria espone lo storico
namespace `GC.Spread.Sheets.Designer.React` (docs/STATUS.md, GAP-52-3).

## Sviluppo e manutenzione della libreria

Dalla radice del monorepo:

```bash
npm run build -w @sheetsmith/spread-sheets-designer-react
npm run typecheck -w @sheetsmith/spread-sheets-designer-react
npm test -w @sheetsmith/spread-sheets-designer-react -- --maxWorkers=4
npm run lint
```

Il barrel pubblico è `lib/main.tsx`; i test Vitest sono in `test/`.
Il playground condiviso è `apps/playground`.

### Per agenti AI

Consulta [`skills/spread-sheets-designer-react/SKILL.md`](skills/spread-sheets-designer-react/SKILL.md)
per i contratti non ovvi e i pattern sbagliati/corretti. La skill è distribuita
anche nel pacchetto npm, nella cartella `skills/`.

Licenza: MIT (vedi `LICENSE.md`).
