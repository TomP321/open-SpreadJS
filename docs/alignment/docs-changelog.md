# [Unreleased] — traccia docs

### Changed
- Core: documentazione di installazione e uso di Workbook/Worksheet, annotazioni JSDoc originali per il modello e relative primitive anche nelle dichiarazioni ESM/CJS. Corretto l'esempio delle formule (`sheet.setValue(0, 1, '=1+2')` → `sheet.setFormula(0, 1, '=A1+2')`); nessuna modifica alla firma degli export o al comportamento. Il README mostra la migrazione del default import già decisa in STD-03.
- Core: JSDoc originali su formatter, culture e temi anche nelle dichiarazioni ESM/CJS; indicati la natura globale della cultura, i formati parzialmente supportati, i valori condivisi delle gallerie e l'uso dei manager dal workbook. Prima/dopo: `new GC.Spread.Formatter.GeneralFormatter('0.00', 'en-US').format(3)` → stessa chiamata, ora documentata nell'IDE; nessuna migrazione, firma o comportamento modificati.
