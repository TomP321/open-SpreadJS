---
name: riskapp-commits
description: Use when writing a git commit message in this project — language, tense, formatting and granularity.
---

# Convenzione commit

Inglese, verbo in apertura con maiuscola (`Add`, `Update`, `Refactor`, `Fix`, `Remove`),
identificatori tra backtick, nessun prefisso conventional-commit.

```
Add `CreateBrokerModal` and wire it to `POST /brokers/`
Refactor authentication state management
Fix `useSharedMap` returning stale reference after provider remount
```

Un commit = un cambiamento logico. Se il task tocca aree scorrelate, più commit piccoli
invece di uno con elenco puntato.
