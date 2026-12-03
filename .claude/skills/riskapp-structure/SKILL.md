---
name: riskapp-structure
description: Use before adding a new file, component, hook, context or export under lib/ in this library — where it goes inside lib/, how to wire it into lib/main.ts, and the conventions for public components/hooks. Load before creating a file, not only when debugging.
---

# Struttura di `lib/` — dove va cosa

Convenzioni desunte dalle librerie `@riskapp-it/*` più mature (`bento`, `taco`). `REGOLA` =
sempre. `CONVENZIONE` = default sensato, si può deviare se la libreria lo giustifica.
Come si scrivono i componenti: `riskapp-components`. Documentazione degli export:
`riskapp-lib-docs`.

## `lib/` vs `src/` (REGOLA)

`lib/` è la superficie pubblica; `src/` è il playground di sviluppo (`npm run dev`) e non
viene pubblicato. Mai importare da `src/` in `lib/`.

## `lib/main.ts` — barrel esplicito, curato a mano (REGOLA)

```ts
export { SmartTable, type SmartTableProps } from './components/SmartTable.tsx';
export { useBento } from './hooks/useBento.ts';
export type { BentoConfig } from './utils/types.ts';

export * from './utils/constants'; // solo per costanti/re-export di librerie terze
```

- Un `export { Componente } from '...'` **per riga**: è pubblico solo ciò che è
  esplicitamente ri-esportato qui, anche se il file esiste in `lib/`. Il `.d.ts` pubblico
  si genera solo da ciò che `main.ts` ri-esporta.
- Blocco `export type {...}` separato per i soli tipi. Ogni componente esporta il proprio
  `XxxProps`.
- `export *` ammesso solo per costanti/utility raggruppate in un file, o per il re-export
  di un'intera libreria terza sottostante.
- Solo **named export**, mai `export default`; import locali con estensione.

## Struttura interna di `lib/` (CONVENZIONE — dipende dalla complessità)

- **Flat per tipo tecnico** (default finché la libreria è semplice):
  `lib/components/`, `lib/hooks/`, `lib/contexts/`, `lib/providers/`, `lib/utils/`.
- **Feature-based** solo per funzionalità stateful complesse (stato + context + provider +
  hook pubblico/privato):
  ```
  lib/features/<nome>/
    contexts/<Nome>Context.ts
    hooks/use<Nome>.ts          ← pubblico
    hooks/use<Nome>_private.ts  ← interno, non esportato da main.ts
    providers/<Nome>Provider.tsx
    types/types.ts
  ```
- **Sotto-modulo dedicato** per un componente architetturalmente complesso; in quel caso
  aggiungi un `AGENTS.md` locale (`riskapp-lib-docs`).
- **Niente file monolitici** per dominio: organizza per sotto-dominio fin dall'inizio
  (`validators/date.ts`, `validators/string.ts`, non un `validators.ts` che cresce).
- Un file = un componente (+ il suo tipo `Props`); compound component in cartella propria,
  come in `riskapp-components`.

## Pattern della libreria: context + hook + componenti (REGOLA)

Una libreria con stato o comportamento configurabile si struttura come **context + hook +
componenti**, ed esporta **tutti e tre** da `lib/main.ts`:

- il **Context** (e il Provider) e i **componenti** permettono al consumer di agganciare
  azioni particolari (es. cosa fare dopo il mount di un componente, callback su eventi);
- l'**hook pubblico** espone la funzionalità in modo **programmatico**, nello scope del
  provider della libreria (es. `useSharedMap()` per aprire/chiudere/leggere senza passare
  dai componenti).

Non nascondere il context dietro i soli componenti: senza context/hook esportati il
consumer non può controllare la libreria dall'esterno.

## Convenzioni componente/hook pubblico (REGOLA dove applicabile)

- **Props sempre con un tipo esportato** (`XxxProps`), mai props anonime inline.
- **Generics con default** dove serve genericità reale: `SmartTableProps<T = never>`
  (`<T = never,>` in `.tsx` per disambiguare da JSX).
- **Hook pubblico ristretto vs privato completo**: se un context ha consumer esterni in
  sola lettura e consumer interni che mutano, esponi un getter nel hook pubblico
  (`useSharedMap()` → `Map | null`) e tieni quello completo (`useSharedMap_private()` →
  `{map, setMap}`) fuori da `main.ts`.
- **Context**: hook consumer dedicato con throw se `undefined`
  (`"useX must be used within an XProvider"`).
- **Inversione di controllo**: se un componente deve delegare una UI di dominio al
  consumer, accetta un componente come prop (`dialog: React.FC<CreateDialogProps>`), non
  indovinare cosa renderizzare.
- **Provider annidati estendibili**: se accumuli più provider, esponi
  `contextProviders?: Array<ComponentType>` e piegalo con `reduceRight` (l'ultimo
  dichiarato è il più interno).
- **Eventi non standard** (`onValueChange` invece di `onChange`): normalizzazione esplicita
  e documentata come Failure Mode (`riskapp-lib-docs`).
- **Contratti di dati = API pubblica**: una shape come
  `optionLoader: () => Promise<{count: number, results: LabeledValue[]}>` è parte
  dell'API; cambiarla rompe silenziosamente i consumer.

## Dipendenze (REGOLA)

`react`, `react-dom`, `antd`, `dayjs` sono peer dependency: mai assumere che siano
bundlate, il consumer porta la propria istanza. Altre librerie `@riskapp-it/*` usate da
questa (es. `tofu` per la validazione) vanno **sempre** in `peerDependencies`, mai in
`dependencies`: altrimenti finiscono duplicate a runtime.

```json
"peerDependencies": {
  "@riskapp-it/tofu": "^2.2.4",
  "react": "^18.3.1"
}
```
