# compat

Strumenti di conformance di Sheetsmith, riservati allo sviluppo del monorepo:
il workspace è privato, non viene pubblicato e non contiene codice runtime.

## Caratteristiche principali

- **Conformance dei tipi**: test di compilazione che confrontano le dichiarazioni
  pubbliche della libreria con quelle della versione 19.2.6 del componente di riferimento,
  installato come devDependency.
- **Copertura API**: confronto del runtime compilato e delle dichiarazioni della
  libreria con l'inventario pubblico; il report è in `docs/API_COVERAGE.md`.
- **Generatori**: ricavano i valori degli enum, le firme delle dichiarazioni e
  l'inventario delle API dal contratto pubblico dei tipi.

## Installazione

Dalla radice del monorepo installa le dipendenze con `npm ci`. Non devi
installare questo workspace nell'applicazione consumer.

## Quick start

Dalla radice del monorepo:

```bash
npm run build -w @sheetsmith/compat
npm run typecheck -w @sheetsmith/compat
npm test -w @sheetsmith/compat -- --maxWorkers=4
npm run coverage:api
```

Per rigenerare le informazioni degli enum e le altre dichiarazioni generate:

```bash
npm run generate:enums
```

## Comportamento da conoscere

La regola clean-room è vincolante: si leggono solo le dichiarazioni pubbliche
`.d.ts`, mai le implementazioni minificate o il contenuto CSS del componente
di riferimento. I generatori eliminano i commenti del fornitore.
Non modificare i test per nascondere differenze rispetto al contratto.

## Sviluppo e manutenzione della libreria

| Percorso               | Che cosa contiene                                     |
| ---------------------- | ----------------------------------------------------- |
| `scripts/inventory.ts` | Estrazione dell'inventario pubblico.                  |
| `scripts/generate.ts`  | Generazione delle dichiarazioni e degli enum.         |
| `scripts/coverage.ts`  | Verifica della copertura API e produzione del report. |
| `test/`                | Test di conformance.                                  |

Esegui i comandi del Quick start e `npm run lint` prima di consegnare modifiche.

### Per agenti AI

Consulta `AGENTS.md` e `CLAUDE.md` nella radice del repository per le regole di
sviluppo, clean-room e integrità dei test.
