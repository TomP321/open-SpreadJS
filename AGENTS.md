# AGENTS.md

Guida per agenti AI che lavorano su questo progetto Riskapp, bootstrappato con
`create-riskapp-app` (template `npm_package`): una libreria React/TypeScript pubblicata
come pacchetto scoped su GitHub Packages (`@riskapp-it/<nome>`), non un'app standalone.
Riguarda **come scrivere il codice** e come fare scelte pratiche, non lo scaffolding.

> Questo file e `.claude/skills/riskapp-*` sono generati da `@riskapp-it/frontend-sensei`
> (`npx frontend-sensei lib`, se installato come devDependency del progetto). Non editarli
> a mano per cambi di convenzione: si perdono al prossimo aggiornamento.

## Stack

Vite (library mode) + React + TypeScript, `vite-plugin-dts` per i `.d.ts`. Peer
dependency: `react`, `react-dom`, `antd`, `dayjs`.

## Struttura: `lib/` vs `src/`

- `lib/` — superficie pubblica. `lib/main.ts` è il barrel: solo ciò che ri-esporta è
  pubblicato.
- `src/` — playground (`npm run dev`), non pubblicato.

## Fuori perimetro

Build e tooling (`vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc`,
`.github/workflows/publish.yml`) e `dist/` sono gestiti da `create-riskapp-app`: **non
modificarli** per completare un task; se un task sembra richiederlo, fermati e segnalalo.
Non incrementare la versione in `package.json` né creare release: lo fa lo sviluppatore
(`riskapp-lib-release`).

## Note specifiche del progetto

Questo file è rigenerato a ogni sync: non aggiungere note del progetto qui. Mettile in
`CLAUDE.md` (mai toccato dal comando), che importa questo file con la riga `@AGENTS.md`.

## Regole sempre valide

1. Solo **named export**, mai `export default`; import locali con estensione
   (`from './api.ts'`).
2. Ogni componente/hook pubblico va ri-esportato da `lib/main.ts` (un export per riga) e
   ha JSDoc completo — vedi `riskapp-structure` e `riskapp-lib-docs`.
3. `react`, `react-dom`, `antd`, `dayjs` sono peer, mai bundlati; le altre librerie
   `@riskapp-it/*` usate vanno in `peerDependencies`, mai `dependencies`.
4. Nessun tema proprio: si eredita dal `ConfigProvider` del consumer; personalizzazione
   solo con style slot o `xxxRender` — vedi `riskapp-theme`.
5. Ogni componente è `FC<XxxProps>`; UI solo con componenti Ant Design; un componente = una responsabilità, componenti che
   si compongono; poche props chiare, niente prop drilling; le props di un componente che
   estende antd estendono quelle di antd; stili inline solo da `theme.useToken()` — vedi
   `riskapp-components`.
6. Mai `any`, `as` solo con commento che spiega perché; file oltre ~100 righe da
   suddividere; niente `useEffect`; niente ternari annidati (`switch` oltre 3 rami); nomi
   parlanti — vedi `riskapp-code-style`.
7. Ogni cambio visibile al consumer ha la sua voce in `[Unreleased]` di `CHANGELOG.md`,
   con istruzione di migrazione se breaking, e **mostra prima/dopo l'interfaccia** (è la
   parte più importante per chi implementa la libreria) — vedi `riskapp-lib-release` e
   `riskapp-lib-docs`.
8. Struttura **context + hook + componenti**, esportati tutti da `lib/main.ts` — vedi
   `riskapp-structure`. Corpo di `.map()` con variabili → componente; colonne di tabella in
   `useXxxTableColumns`; layout che scala; drawer/modal con `destroyOnHidden`, mai `key` —
   vedi `riskapp-components`. Change request: valuta anche l'impatto sui requisiti
   (`riskapp-workflow`).
9. Logica pura e hook testabili hanno un test `vitest` scritto nello stesso task — vedi
   `riskapp-task-types`.
10. Lint e build (`npm run lint`, `npm run build`) puliti prima di considerare finito
    qualunque task.

## Quale skill usare

| Situazione                                                              | Skill                                     |
| ----------------------------------------------------------------------- | ----------------------------------------- |
| Inizio di un task non banale                                            | `riskapp-workflow` + `riskapp-task-types` |
| Creare una cartella, un file, un export, un hook, un context            | `riskapp-structure`                       |
| Scrivere un componente                                                  | `riskapp-components`                      |
| Stile, colori, personalizzazione dei componenti                         | `riskapp-theme`                           |
| TypeScript, naming, hook, date/valute                                   | `riskapp-code-style`                      |
| Documentare un export, contratti non ovvi                               | `riskapp-lib-docs`                        |
| CHANGELOG, classificare major/minor/patch, provare il pacchetto altrove | `riskapp-lib-release`                     |
| Scrivere un messaggio di commit                                         | `riskapp-commits`                         |
