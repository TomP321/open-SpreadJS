---
name: riskapp-workflow
description: Use at the START of any non-trivial task in this project, before writing code — the discipline that applies to every task (one sub-task at a time, impact analysis before change requests, concise documentation in CLAUDE.md, common definition of done). Then load riskapp-task-types to pick the workflow for the specific task type.
---

# Come lavorare su un task

Regole valide per ogni task. Poi individua il tipo di task con `riskapp-task-types` e
segui il suo workflow. Le regole dure sono in `AGENTS.md`.

## Un sotto-task alla volta

Se il task contiene più sotto-task, svolgine **uno solo**, portalo a "fatto", poi fermati
e restituisci il controllo allo sviluppatore: così può correggere e aggiustare il tiro
prima del successivo. Non anticipare il sotto-task seguente.

## Change request: impatto prima del codice

Prima di modificare codice per una change request, analizzane l'impatto e **presentalo
allo sviluppatore** (componenti, endpoint o export pubblici, flussi o scenari di test
toccati, rischi) e attendi il suo ok. Solo dopo modifica il codice.

**Valuta sempre l'impatto sui requisiti**: una CR può contraddire requisiti esistenti,
renderne altri inutili o chiedere una feature che non ha senso di esistere. In quel caso
dillo esplicitamente nell'analisi (cosa confligge, perché la feature non serve) e proponi
l'alternativa, invece di implementarla alla lettera.

## Documentazione: sempre in `CLAUDE.md`, sempre concisa

Note di particolare importanza (decisioni, vincoli, trappole) e, dove il tipo di
progetto lo prevede, la documentazione di test vanno **sempre aggiornate** in
`CLAUDE.md` nello stesso task che le fa cambiare. Sii conciso: solo i punti chiave,
niente testo lungo o ovvio.

## Definizione di fatto (comune)

- `npm run lint` pulito.
- `npm run build` pulito (type-check incluso).
- Nessun anti-pattern delle regole di `AGENTS.md` nel diff.
- `CLAUDE.md` aggiornato.
- Un solo sotto-task consegnato.
- Le verifiche specifiche del tipo di task (`riskapp-task-types`) eseguite.
