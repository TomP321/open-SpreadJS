---
name: spread-sheets-designer-resources-it
description: Use when registering Italian labels before creating a spreadsheet Designer, accessing its Italian resource catalog, or troubleshooting localization and resource overrides.
---

# Risorse italiane del Designer

Il pacchetto traduce le etichette del ribbon, dei dialoghi e dei comandi.
Espone il catalogo attraverso due named export, `resources` e
`italianResources`: sono lo stesso oggetto. L'import registra la lingua
nel Designer condiviso, senza creare un editor né tradurre i dati del workbook.

## Setup

Installa il pacchetto italiano direttamente. Configura gli alias npm nel
manifest dell'app per il Designer e il core, usando come chiavi i nomi
dei peer dichiarati nei rispettivi manifest:

```json
{
  "<nome peer del Designer>": "npm:@sheetsmith/spread-sheets-designer@^<version>",
  "<nome peer del core>": "npm:@sheetsmith/spread-sheets@^<version>"
}
```

Sostituisci i segnaposto e usa versioni compatibili tra loro. Poi installa:

```bash
npm install @sheetsmith/spread-sheets-designer-resources-it react react-dom antd dayjs
```

Il Designer è il peer diretto; il core, React e ReactDOM (>=18.3.1),
Ant Design (^6.7.2) e dayjs (^1.11.23) sono richiesti dal Designer.
Usa una sola istanza del Designer e del core. Negli esempi gli import
usano i nomi `@sheetsmith/...`; se hai configurato alias, usa lo
specifier che risolve la stessa istanza peer nella tua app.

```ts
import {
  resources,
  italianResources,
} from '@sheetsmith/spread-sheets-designer-resources-it';

console.log(resources.ribbon.home.bold); // Grassetto
console.log(italianResources.formatDialog.title); // Formato celle
console.log(resources === italianResources); // true
```

Se ti serve solo registrare la lingua, basta un import per side effect.
In CommonJS usa `require('@sheetsmith/spread-sheets-designer-resources-it')`.

## Failure Mode: impostare la lingua dopo il mount

Le risorse vengono acquisite in inizializzazione: registrare il catalogo
dopo aver creato l'editor non aggiorna automaticamente le etichette già montate.

**Wrong:**

```ts
import { Designer } from '@sheetsmith/spread-sheets-designer';

const designer = new Designer('designer-host');
await import('@sheetsmith/spread-sheets-designer-resources-it');
```

**Correct:**

```ts
import { Designer } from '@sheetsmith/spread-sheets-designer';
import '@sheetsmith/spread-sheets-designer-resources-it';

const designer = new Designer('designer-host');
await designer.waitForDefaultTemplateLoaded();
```

Predisponi il contenitore DOM e gli stylesheet del core e del Designer
come nel README del Designer. Con React, registra la lingua nel modulo
di inizializzazione prima del mount del wrapper, non in un effect.
L'italiano non è una prop da passare al provider.

## Failure Mode: aspettarsi una nuova registrazione da un import ripetuto

Un modulo già valutato non riesegue il side effect all'import.

**Wrong:**

```ts
await import('@sheetsmith/spread-sheets-designer-resources-it'); // già caricato
```

**Correct:**

```ts
import { getResources, setResources } from '@sheetsmith/spread-sheets-designer';
import { italianResources } from '@sheetsmith/spread-sheets-designer-resources-it';

setResources(italianResources);
console.log(getResources().ribbon);
```

La chiamata esplicita ripristina le chiavi italiane nel catalogo condiviso
e conserva quelle aggiuntive. Non è un reset completo né un cambio di
lingua live. Quando crei un nuovo Designer, le risorse presenti in
`GC.Spread.Sheets.DesignerResources` prevalgono sulle chiavi comuni:
se usi quel namespace, mantienilo coerente con la lingua desiderata.

## Failure Mode: modificare il catalogo per personalizzare una label

I due export sono alias, non copie indipendenti. Tratta entrambi,
e il risultato di `getResources()`, in sola lettura.

**Wrong:**

```ts
import { italianResources } from '@sheetsmith/spread-sheets-designer-resources-it';

italianResources.ribbon.home.bold = 'Evidenzia';
```

**Correct:**

```ts
import { setResources } from '@sheetsmith/spread-sheets-designer';
import '@sheetsmith/spread-sheets-designer-resources-it';

setResources({
  ribbon: { home: { bold: 'Evidenzia' } },
  custom: { greeting: 'Ciao' },
});
```

Personalizza le risorse tramite `setResources` dopo aver registrato la lingua
e prima di creare l'editor. Gli oggetti annidati vengono fusi, gli array
sostituiti e le chiavi omesse conservate. Mantieni le chiavi e i segnaposto
delle etichette esistenti (ad esempio `{0}` per un argomento di un messaggio).
Per un template custom puoi risolvere l'etichetta con `${res.custom.greeting}`.

## Script tag

Carica nell'ordine il core, il bundle del Designer (autosufficiente per la
UI) e quello delle risorse IT (file con suffisso `resource.it.min.js` nella
cartella `dist/` del pacchetto), prima di creare l'editor.
Il bundle italiano assegna il catalogo a `GC.Spread.Sheets.DesignerResources`
e chiama `setResources` se disponibile. Non caricarlo prima del core:
senza il namespace dei fogli non registra le risorse.

Per la personalizzazione del Designer consulta la relativa skill e il README.
