---
name: riskapp-lib-release
description: Use when a change to this library is visible to consumers, when writing a CHANGELOG entry, when classifying a change as major/minor/patch, or when testing the package in another project before release. The agent never bumps the version or publishes.
---

# CHANGELOG, versioni e verifica locale

## Chi fa cosa (REGOLA)

L'agente **non** incrementa la versione in `package.json`, non sposta `[Unreleased]` sotto
un numero di versione, non crea tag né release: lo fa lo sviluppatore, dopo aver rivisto
l'impatto. La pubblicazione parte dal workflow `publish.yml` alla creazione di una release
GitHub, da non toccare. L'agente **propone** il bump semver (major/minor/patch, con la
ragione) nel messaggio finale del task.

## `CHANGELOG.md`

Formato [Keep a Changelog](https://keepachangelog.com/): sezione `[Unreleased]` in testa
con `Added`/`Changed`/`Deprecated`/`Removed`/`Fixed`, compilata **man mano**, nello stesso
commit del codice.

- Una voce descrive l'**effetto per chi consuma** la libreria, in una riga:
  "Add `useSharedMap` hook to read the shared map instance", non "Refactor internal state".
- Ogni voce che cambia un'interfaccia mostra **prima/dopo** (props, firma, shape): è ciò
  che chi implementa la libreria cerca per primo.
- Breaking change: la voce deve dire **come adeguare il codice consumer**.
  ```markdown
  ### Changed

  - **BREAKING**: `SmartTable` column prop renamed `ordering` → `sortable`.
    Migration: rename the prop in every `<SmartTable columns={...} />` usage.
  ```
- `Deprecated` se l'export vecchio resta ma va sostituito; `Removed` se sparisce.

## Classificare il cambio

- **major**: breaking (prop rinominata/rimossa, shape cambiata, export rimosso).
- **minor**: nuova funzionalità retrocompatibile (nuovo export, nuova prop opzionale).
- **patch**: bug fix o modifica interna senza effetto sul contratto.

## Provare il pacchetto in un altro progetto

```bash
npm run build
npm link
# nell'altro progetto:
npm link @riskapp-it/<nome-pacchetto>
```
