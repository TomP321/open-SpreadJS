---
name: riskapp-lib-docs
description: Use when this library gains a public component/hook, a non-obvious contract or a complex sub-module — how to document it for humans and AI agents consuming it (README, JSDoc on every public export, skills/ folder with Failure Modes, local AGENTS.md).
---

# Documentare la libreria (umani e agenti)

Le librerie `@riskapp-it/*` mature (`bento`, `taco`) hanno documentazione pensata anche
per un agente AI che le integra in un progetto consumer. Sii **conciso**: solo i punti
chiave. Documenta solo ciò che è già vero: se citi un workflow o un comportamento, deve
esistere nello stesso commit.

## Evidenzia come cambiano le interfacce (REGOLA)

**È la parte più importante di una libreria**: chi la implementa deve vedere subito cosa
cambia nell'uso. In ogni task che tocca un export pubblico (README, JSDoc, `CHANGELOG`,
messaggio finale) mostra l'interfaccia **prima/dopo** (props, firma dell'hook, shape del
context) con un esempio d'uso, non solo la descrizione a parole. Vedi anche
`riskapp-lib-release`.

## JSDoc su ogni export pubblico (REGOLA)

Ogni export di `lib/main.ts` ha JSDoc completo: è ciò che il consumer vede nell'IDE.
(Diverso dalle app, dove si commenta solo il perché.)

```ts
/**
 * Hook per accedere all'istanza mappa condivisa.
 * @returns L'istanza Map corrente, o null se non ancora inizializzata.
 * @throws se chiamato fuori da un MapProvider.
 * @example
 * const map = useSharedMap();
 */
```

## README.md

Per ogni componente/hook principale: scopo, peer richieste, esempio copy-paste in TSX. Se
un uso scorretto è comune, aggiungi un disclaimer ❌/✅ invece di assumere che l'esempio
corretto basti.

## `skills/` — contratti non ovvi

Quando il tipo TypeScript non rende chiaro il contratto (evento non standard,
normalizzazione per `Form.Item`, callback con forma di ritorno particolare, componente
iniettato), aggiungi `skills/<dominio>/SKILL.md` con frontmatter (`name`, `description`,
opzionale `covers`) e almeno una sezione **Failure Mode** con pattern sbagliato e
corretto:

````markdown
## Failure Mode: dimenticare la normalizzazione su Form.Item

**Wrong:**

```tsx
<Form.Item name="amount">
  <InputCurrency />
</Form.Item>
```

**Correct:**

```tsx
<Form.Item
  name="amount"
  trigger="onValueChange"
  getValueFromEvent={(v) => v.floatValue}
>
  <InputCurrency />
</Form.Item>
```
````

La cartella `skills/` sta alla radice del repo ed è pubblicata così com'è: deve essere in
`files` di `package.json` (il template la include già). Se manca, segnalalo allo
sviluppatore: non modificare `vite.config.ts`.

## `AGENTS.md` locale per sotto-moduli complessi

Se un componente diventa un sotto-modulo con stato interno e regole di modifica non
ovvie, aggiungi `lib/components/<nome>/AGENTS.md`: mappa dei file, regole tecniche,
playbook "come aggiungere una feature". È per chi **modifica** la libreria, non per chi
la consuma.
