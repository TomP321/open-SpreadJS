---
name: spread-sheets-designer-react
description: Use when mounting the Sheetsmith Designer in a React application, configuring its host and initial workbook, or accessing the live Designer control through its initializer, provider and hook.
---

# Integrare il Designer in React

## Installazione

Installa entrambi i pacchetti sottostanti con i nomi delle peer dependency
del wrapper e del Designer, così tutti i consumer condividono la stessa istanza
del core e del controllo. Sostituisci i segnaposto con i nomi completi dei
pacchetti di riferimento aventi lo stesso suffisso.

```sh
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets" "<spread-sheets-designer esistente>@npm:@sheetsmith/spread-sheets-designer" @sheetsmith/spread-sheets-designer-react 'react@>=18.3.1' 'react-dom@>=18.3.1' 'antd@^6.7.2' 'dayjs@^1.11.23'
```

Usa versioni corrispondenti di React e ReactDOM. Importa i CSS del core e del
Designer dall'entry dell'applicazione. In TypeScript con Vite includi i tipi
`vite/client` per gli import CSS. Se importi già il wrapper di riferimento,
installalo sotto quel nome usando
`"<spread-sheets-designer-react esistente>@npm:@sheetsmith/spread-sheets-designer-react"`.
In entrambi i casi usa import nominati. Non installare una seconda copia
del core o del Designer accanto agli alias.

## API e ciclo di vita

- `Designer` / `DesignerProp`: host funzionale con `config`, `spreadOptions`,
  `designerInitialized`, `styleInfo`, `className` e `children` facoltativi.
  Assegna al contenitore un'altezza non nulla; di default l'host ha larghezza
  e altezza al 100%.
- `DesignerProvider` / `DesignerProviderProps`: racchiude un host e i
  componenti fratelli o discendenti con la prop `children`.
- `useDesigner`: restituisce il controllo attivo condiviso, o `null`
  prima del montaggio o dopo lo smontaggio; lancia fuori dal provider.
- `DesignerContext`: accesso in sola lettura alla stessa istanza tramite il
  context React. Vale `undefined` fuori dal provider; preferisci l'hook
  per rilevare l'assenza del provider.

La callback di inizializzazione riceve il controllo Designer dopo la
costruzione, prima che venga pubblicato nel context. Un nuovo oggetto
`config` definito aggiorna il controllo montato con `setConfig`; impostare
config a undefined non lo ripristina. `spreadOptions` viene passato solo
alla costruzione. Accedi al workbook con `designer.getWorkbook()` e usa
l'API del core per modificare le celle, anziché ricreare l'host.

L'host npm legge il tema effettivo del `ConfigProvider` Ant Design del consumer
e propaga le modifiche allo stesso controllo. Non sincronizzare manualmente
il tema in un effect. Per tornare al tema di default mantenendo il controllo
attivo, tieni montato il provider e usa `theme={{}}`: rimuovere il provider
o la prop theme può rimontarne i figli.

Il wrapper gestisce il controllo e lo distrugge allo smontaggio. Non
distruggerlo nel cleanup del consumer. In React StrictMode un montaggio in
sviluppo può essere seguito da cleanup e nuovo montaggio: non conservare
indefinitamente il primo controllo.

## Esempio TSX

Sostituisci i segnaposto negli import dei CSS con i nomi degli alias installati.

```tsx
import { Button } from 'antd';
import {
  Designer,
  DesignerProvider,
  useDesigner,
} from '@sheetsmith/spread-sheets-designer-react';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';
import '<spread-sheets-designer esistente>/styles/gc.spread.sheets.designer.min.css';

function EditSheet() {
  const designer = useDesigner();
  return (
    <Button
      disabled={!designer}
      onClick={() =>
        designer?.getWorkbook().getActiveSheet().setValue(0, 0, 'Edited')
      }
    >
      Edit sheet
    </Button>
  );
}

export function DesignerScreen() {
  return (
    <DesignerProvider>
      <Designer
        styleInfo={{ height: 480 }}
        spreadOptions={{ sheetCount: 2 }}
        designerInitialized={(designer) => {
          designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
        }}
      />
      <EditSheet />
    </DesignerProvider>
  );
}
```

Un Designer autonomo ha bisogno solo della callback per l'accesso programmatico.
Usa il provider quando altri componenti devono accedere allo stesso controllo.

## Failure Mode: trattare l'host React come una classe del controllo

**Wrong:**

```tsx
const wrapper = new Designer({});
```

**Correct:**

```tsx
<Designer
  styleInfo={{ height: 480 }}
  designerInitialized={(designer) => {
    designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
  }}
/>
```

Non costruire il componente React e non mettere una ref alla vecchia classe
del wrapper. La callback di inizializzazione fornisce il controllo effettivo.

## Failure Mode: leggere il controllo fuori dal provider

**Wrong:**

```tsx
<>
  <Designer />
  <EditSheet />
</>
```

**Correct:**

```tsx
<DesignerProvider>
  <Designer styleInfo={{ height: 480 }} />
  <EditSheet />
</DesignerProvider>
```

Mantieni il controllo di null in EditSheet. Usa un provider distinto per host.

## Failure Mode: modificare spreadOptions per aggiornare un workbook attivo

**Wrong:**

```tsx
// Modificare questa prop dopo il montaggio non cambia il numero di fogli.
<Designer spreadOptions={{ sheetCount: nextSheetCount }} />
```

**Correct:**

```tsx
function AddSheet() {
  const designer = useDesigner();
  return (
    <Button
      disabled={!designer}
      onClick={() => {
        if (!designer) return;
        const workbook = designer.getWorkbook();
        workbook.setSheetCount(workbook.getSheetCount() + 1);
      }}
    >
      Add a sheet
    </Button>
  );
}
```

Renderizza AddSheet dentro lo stesso DesignerProvider. Imposta le opzioni
iniziali del workbook su Designer e per le modifiche successive usa i metodi
del workbook attivo.

## Utilizzo tramite script tag

In un'applicazione senza bundler usa i globali UMD React e ReactDOM 18.3.1;
carica poi gli script del core e del Designer, l'eventuale script delle
risorse del Designer e questo wrapper. Includi i CSS del core e del Designer.
Solo Designer è esposto in `GC.Spread.Sheets.Designer.React`; provider,
context e hook sono export npm, non globali per script tag.
