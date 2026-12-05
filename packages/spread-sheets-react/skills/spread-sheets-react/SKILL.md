---
name: spread-sheets-react
description: Use when integrating the Sheetsmith React workbook host, declaring sheets and columns, handling workbook events, or accessing a workbook through its provider and hook.
---

# Integrare il workbook in React

## Installazione

Installa il core sotto il nome esatto della peer dependency del wrapper, insieme
alle dipendenze di React e della UI. Sostituisci il segnaposto con il nome completo
del pacchetto di riferimento avente lo stesso suffisso.

```sh
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets" @sheetsmith/spread-sheets-react 'react@>=18.3.1' 'react-dom@>=18.3.1' 'antd@^6.7.2' 'dayjs@^1.11.23'
```

Usa versioni corrispondenti di React e ReactDOM. Importa i CSS del core
dall'entry dell'applicazione, sostituendo il segnaposto con l'alias installato:

```tsx
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';
```

Non installare una seconda copia del core sotto un altro nome: workbook e add-on
devono condividere la stessa istanza. Se importi già il wrapper di riferimento,
installalo come alias npm (`"<spread-sheets-react esistente>@npm:@sheetsmith/spread-sheets-react"`)
e usa quel nome in tutti gli import. Gli import dei componenti sono nominati.

## API e ciclo di vita

- `SpreadSheets` / `SpreadSheetsProp`: host canvas, opzioni del workbook,
  `hostStyle`, `workbookInitialized` e callback degli eventi del modello.
- `Worksheet` / `WorksheetProp`: nome, dimensioni e `dataSource` facoltativo
  del foglio. Usa chiavi React stabili quando riordini i fogli.
- `Column` / `ColumnProp`: configurazione posizionale della colonna
  (larghezza in pixel, intestazione, formatter e `dataField` facoltativo).
  L'indice parte da zero; non c'è una prop `index`.
- `SpreadSheetsProvider` / `SpreadSheetsProviderProps`: racchiude un host e i
  componenti fratelli o discendenti che usano il workbook.
- `useSpreadSheets`: restituisce il workbook attivo o `null` prima del
  montaggio e dopo lo smontaggio. Lancia fuori dal provider. Il context
  `SpreadSheetsContext` vale invece `undefined` fuori dal provider.
- `IEventTypeObj`: descrive l'evento del modello (`type` ne è il nome);
  il secondo argomento della callback contiene i dati specifici.

Solo l'host renderizza il DOM. Inserisci i marker Worksheet direttamente in
SpreadSheets e i marker Column dentro Worksheet (sono ammessi i fragment).
Senza fogli viene creato un foglio di default. Assegna un'altezza non nulla
all'host tramite `hostStyle` o dimensionando il padre. Il workbook viene distrutto
allo smontaggio; aggiornare normalmente le prop non richiede di ricrearlo.

## Esempio TSX

```tsx
import {
  Column,
  SpreadSheets,
  SpreadSheetsProvider,
  Worksheet,
  useSpreadSheets,
  type IEventTypeObj,
} from '@sheetsmith/spread-sheets-react';

function EditAmount() {
  const workbook = useSpreadSheets();
  return (
    <button
      disabled={!workbook}
      onClick={() =>
        workbook?.commandManager().execute({
          cmd: 'editCell',
          row: 0,
          col: 0,
          newValue: 5,
        })
      }
    >
      Set amount
    </button>
  );
}

export function Spreadsheet() {
  return (
    <SpreadSheetsProvider>
      <SpreadSheets
        hostStyle={{ height: 300 }}
        workbookInitialized={(workbook) =>
          workbook.getSheet(0).setValue(0, 0, 3)
        }
        valueChanged={(event: IEventTypeObj, args) =>
          console.log(event.type, args.newValue)
        }
      >
        <Worksheet name="Data" rowCount={50}>
          <Column width={120} headerText="Amount" />
        </Worksheet>
      </SpreadSheets>
      <EditAmount />
    </SpreadSheetsProvider>
  );
}
```

La callback di inizializzazione può usare subito i fogli configurati.
L'hook funziona anche in un fratello dell'host, perché entrambi sono nello
stesso provider. Le modifiche alle celle non aggiornano il context: il core
gestisce il rendering. Se ti serve soltanto la callback, ometti il provider.

## Failure Mode: trattare l'host come una classe React

**Wrong:**

```tsx
const wrapper = new SpreadSheets({});
```

**Correct:**

```tsx
<SpreadSheets
  hostStyle={{ height: 300 }}
  workbookInitialized={(workbook) => workbook.getSheet(0).setValue(0, 0, 3)}
/>
```

I componenti sono funzionali. Usa la callback di inizializzazione o l'hook
del provider per ottenere il workbook sottostante, anziché costruire il
wrapper o conservare una ref alla classe.

## Failure Mode: chiamare l'hook senza provider

**Wrong:**

```tsx
<>
  <SpreadSheets />
  <EditAmount />
</>
```

**Correct:**

```tsx
<SpreadSheetsProvider>
  <SpreadSheets hostStyle={{ height: 300 }} />
  <EditAmount />
</SpreadSheetsProvider>
```

Non dare per scontato che il risultato dell'hook sia diverso da null al primo
render. Usa un provider distinto per ciascun workbook.

## Failure Mode: leggere i dati del modello dal primo argomento dell'evento

**Wrong:**

```tsx
<SpreadSheets valueChanged={(event) => console.log(event.newValue)} />
```

**Correct:**

```tsx
<SpreadSheets
  valueChanged={(event, args) => console.log(event.type, args.newValue)}
/>
```

È una callback del modello, non un evento DOM React. Leggi il valore dal
secondo argomento.

## Utilizzo tramite script tag

Il bundle per script tag espone solo SpreadSheets, Worksheet e Column in
`GC.Spread.Sheets.React`. Carica prima i globali UMD React e ReactDOM 18.3.1
e il core. Provider, context e hook sono disponibili dall'entry npm,
non dal globale per script tag.
