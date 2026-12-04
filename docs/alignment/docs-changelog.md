# [Unreleased] — traccia docs

### Changed
- Core: documentazione di installazione e uso di Workbook/Worksheet, annotazioni JSDoc originali per il modello e relative primitive anche nelle dichiarazioni ESM/CJS. Corretto l'esempio delle formule (`sheet.setValue(0, 1, '=1+2')` → `sheet.setFormula(0, 1, '=A1+2')`); nessuna modifica alla firma degli export o al comportamento. Il README mostra la migrazione del default import già decisa in STD-03.
