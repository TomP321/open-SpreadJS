# Eccezioni di allineamento – traccia core3

| File (relativo a `packages/spread-sheets/lib/`) | Regola | Motivo |
|---|---|---|
| `print/print-info.ts` (287 righe) | STD-07, ~100 righe | Classe pubblica con proprietà chainable create sulla singola istanza, overload e stato privato condiviso (campi assegnati, margini, area definita sul foglio, ripristino/copia). Estratti coercizione dei valori, lettura area, limiti della stampa e serializzazione in moduli dedicati; rimangono gli accessor e le mutazioni dirette dello stato con le notifiche. Separarli ulteriormente richiederebbe mixin, nuovi membri o un diverso contenitore dello stato, con rischio di cambiare i descriptor e l'ordine delle operazioni del contratto: B7 consente l'eccezione. |
