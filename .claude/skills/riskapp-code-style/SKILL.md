---
name: riskapp-code-style
description: Use when writing or reviewing TypeScript/React code in this Riskapp project (app or library) — any/as policy, interface vs type, variable naming, ternaries and switch, handler naming, hooks (useCallback/useMemo, avoiding useEffect), dates and currency with dayjs/locale.
---

# Code style

`REGOLA` = sempre. Struttura dei file: `riskapp-structure`. Componenti: `riskapp-components`.

## TypeScript (REGOLA)

- Mai `any`. Per input non fidato usa `unknown` + narrowing.
- Mai `as` per far tacere il compilatore: ammesso solo dove il tipo non è esprimibile,
  con un commento che spiega perché.
- `interface` per props e oggetti (estendibili, es. `extends CardProps`); `type` per
  union e utility type. Riusa i tipi trasversali già definiti nel progetto
  (es. `Nullable<T>`), non ridefinirli.

## Dimensione dei file (REGOLA)

Un file oltre le **100 righe di codice** va con ogni probabilità suddiviso in più
componenti o hook (una responsabilità ciascuno, vedi `riskapp-components`). Prima di
superare la soglia, chiediti cosa estrarre; superarla è ammesso solo se non c'è un modo
sensato di dividere. Unica eccezione: i file in `services/` di un'app, la cui dimensione
dipende solo da quante funzioni espone il backend.

## Condizionali: niente ternari annidati (REGOLA)

- **Mai ternari annidati**; riduci i ternari al minimo, anche non annidati: se la
  condizione non è banale, estrai una funzione o un componente ad hoc (`early return`,
  `renderXxx`, `<XxxStatusTag />`).
- `if/else` con **più di 3 rami** → `switch`/`case`.

```tsx
// sbagliato
const label =
  status === 'open' ? 'Aperto' : status === 'closed' ? 'Chiuso' : 'In corso';

// giusto: il componente decide, il chiamante non vede la condizione
export const ClaimStatusTag: FC<ClaimStatusTagProps> = ({ status }) => {
  switch (status) {
    case 'open':
      return <Tag color="green">Aperto</Tag>;
    case 'closed':
      return <Tag>Chiuso</Tag>;
    default:
      return <Tag color="blue">In corso</Tag>;
  }
};
```

## Naming e hook (REGOLA)

- **Nomi di variabili, funzioni e componenti parlanti: la chiarezza vince sulla brevità.**
  Un nome lungo ma esplicito (`selectedPolicyHolderId`) batte uno corto e criptico
  (`selId`, `data`, `item`, `tmp`). Niente abbreviazioni inventate.
- Prop di callback `onX` (`onClick`, `onSubmit`); funzioni interne al componente `handleX`.
- `useCallback`/`useMemo` solo dove risolvono un re-render reale o stabilizzano le
  dipendenze di un altro hook, mai "per sicurezza".
- **`useEffect` da evitare, sempre.** C'è sempre un'alternativa migliore, e se ti sembra
  di averne bisogno rivedi l'architettura del componente. Alternative:
  - valore derivato da props/stato → calcolalo nel render (`useMemo` se costoso);
  - reazione a un'azione dell'utente → nell'handler `handleX`, non in un effect che
    osserva lo stato;
  - caricamento dati → data layer del progetto (in un'app: endpoint RTK Query), mai fetch
    in un effect;
  - reset di stato al cambio di una prop → funzione di reset programmatica (es. `form.resetFields()`); **mai `key`** per smontare/rimontare drawer e modali (vedi `riskapp-components` → Modal e drawer);
  - valore di un altro campo del form → `Form.useWatch`;
  - stato nell'URL o sincronizzato con la route → router e search params;
  - sorgente esterna (evento del browser, store non React) → `useSyncExternalStore` o
    un hook dedicato già esistente.

## Date e valute (REGOLA)

- Date: solo `dayjs` (già peer di antd), formattato con il locale di progetto. Mai `Date`
  grezzo né `moment`, mai stringhe di data formattate a mano.
- Valute e percentuali in input: `InputCurrency`/`InputPercent` di `@riskapp-it/taco`. In
  sola lettura: `Intl.NumberFormat` con il locale del progetto, non concatenazione di
  stringhe.
