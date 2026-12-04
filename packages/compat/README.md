# @opensheets/compat

Strumenti di sviluppo per verificare le dichiarazioni pubbliche e la superficie API della libreria rispetto al componente di riferimento (19.2.5).
Non è un pacchetto pubblicato e non serve a runtime.

## Installazione

Dalla root del workspace:

```bash
pnpm install
pnpm -r build
```

## Quick start

```bash
pnpm --filter @opensheets/compat typecheck
pnpm --filter @opensheets/compat test
pnpm coverage:api
```

## Comportamento da conoscere

Il controllo usa le dichiarazioni pubbliche installate come devDependency, non il codice JS o CSS del componente di riferimento.
Il report misura la presenza di classi, metodi, enum e dichiarazioni, non la compatibilità comportamentale.

## Comandi principali

| Comando | Che cosa fa |
| --- | --- |
| `pnpm coverage:api` | Rigenera `docs/API_COVERAGE.md` confrontando runtime e dichiarazioni con l'inventario |
| `pnpm generate:enums` | Rigenera gli enum usati dal core dalle dichiarazioni pubbliche |
| `pnpm inventory` | Aggiorna l'inventario delle API |

## Sviluppo e manutenzione della libreria

I generatori sono in `scripts/`; prima di modificarli esegui il typecheck e i test indicati sopra.

### Per agenti AI

Segui le regole di [AGENTS.md](../../AGENTS.md).
