---
name: spread-sheets-designer-resources-en
description: Use when registering English labels before creating a spreadsheet Designer, reading its English catalog, or resolving resource loading and localization issues.
---

# Risorse inglesi del Designer

Il Designer nasce già con le etichette inglesi. Questo pacchetto espone
lo stesso catalogo tramite il named export `resources` e lo registra
nel Designer al primo import. Non crea un editor e non traduce i dati
del workbook.

## Setup

Configura gli alias npm nel manifest dell'app, usando come chiavi i nomi
dei peer dichiarati nei manifest del pacchetto di risorse e del Designer:

```json
{
  "<nome peer del Designer>": "npm:@sheetsmith/spread-sheets-designer@^<version>",
  "<nome peer del core>": "npm:@sheetsmith/spread-sheets@^<version>"
}
```

Sostituisci i segnaposto e usa versioni compatibili tra loro. Poi installa:

```bash
npm install @sheetsmith/spread-sheets-designer-resources-en react react-dom antd dayjs
```

Il Designer è il peer diretto; il core, React e ReactDOM (>=18.3.1),
Ant Design (^6.7.2) e dayjs (^1.11.23) sono richiesti dal Designer.
Usa una sola istanza del Designer e del core: negli esempi gli import
usano i nomi `@sheetsmith/...`; se hai configurato alias, usa lo
specifier che risolve la stessa istanza peer nella tua app.

```ts
import { resources } from '@sheetsmith/spread-sheets-designer-resources-en';

console.log(resources.ribbon.home.bold); // Bold
```

Se ti serve solo registrare la lingua, basta un import per side effect.
In CommonJS usa `require('@sheetsmith/spread-sheets-designer-resources-en')`.

## Failure Mode: caricare le risorse dopo aver creato l'editor

Le istanze acquisiscono le risorse in inizializzazione: una registrazione
successiva non aggiorna automaticamente il ribbon e i dialoghi già montati.

**Wrong:**

```ts
import { Designer } from '@sheetsmith/spread-sheets-designer';

const designer = new Designer('designer-host');
await import('@sheetsmith/spread-sheets-designer-resources-en');
```

**Correct:**

```ts
import { Designer } from '@sheetsmith/spread-sheets-designer';
import '@sheetsmith/spread-sheets-designer-resources-en';

const designer = new Designer('designer-host');
await designer.waitForDefaultTemplateLoaded();
```

Predisponi il contenitore DOM e gli stylesheet del core e del Designer
come nel README del Designer. Con React, registra la lingua nel modulo di
inizializzazione prima del mount del wrapper, non in un effect.

## Failure Mode: aspettarsi una nuova registrazione da un import ripetuto

L'import di un modulo già valutato non riesegue il suo side effect.

**Wrong:**

```ts
await import('@sheetsmith/spread-sheets-designer-resources-en'); // già caricato
```

**Correct:**

```ts
import { getResources, setResources } from '@sheetsmith/spread-sheets-designer';
import { resources } from '@sheetsmith/spread-sheets-designer-resources-en';

setResources(resources);
console.log(getResources().ribbon);
```

La chiamata esplicita ripristina le chiavi inglesi nel catalogo condiviso,
conservando le chiavi aggiuntive. Non è un reset completo né un cambio
lingua live: in inizializzazione le risorse presenti nel namespace
`GC.Spread.Sheets.DesignerResources` prevalgono sulle chiavi comuni.

## Failure Mode: modificare direttamente il catalogo inglese

`resources` è lo stesso oggetto di `englishResources` del Designer,
non una copia. Tratta anche il risultato di `getResources()` in sola lettura.

**Wrong:**

```ts
import { resources } from '@sheetsmith/spread-sheets-designer-resources-en';

resources.ribbon.home.bold = 'Custom bold';
```

**Correct:**

```ts
import { setResources } from '@sheetsmith/spread-sheets-designer';

setResources({ custom: { greeting: 'Welcome' } });
```

Estendi il catalogo tramite `setResources` dopo la registrazione della
lingua. Gli oggetti annidati vengono fusi, gli array sostituiti e le
chiavi omesse conservate. Per un template custom puoi poi risolvere
l'etichetta con `${res.custom.greeting}`.

## Script tag

Carica nell'ordine il core, il bundle del Designer (autosufficiente per la
UI) e il bundle delle risorse EN (file con suffisso `resource.en.min.js` nella
cartella `dist/` del pacchetto), prima di creare l'editor. Il bundle EN legge
il catalogo già presente in `GC.Spread.Sheets.DesignerResources` e lo passa
a `setResources` se disponibile: non carica una seconda traduzione e non
ripristina l'inglese se nel namespace è già presente un'altra lingua.

Per la personalizzazione del Designer consulta la relativa skill e il README.
