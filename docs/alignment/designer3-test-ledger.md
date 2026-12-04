# Registro test designer3 — B5

## STD-04, tranche 1

- `test/task147-panels-dom.test.ts`, «selection pane nests panel ...»: prima classe e wrapper immagine del close e percorso CSS della toolbar; dopo pulsante nativo con nome Close, contenuto icon-only e SVG (stesse verifiche), pulsante con testo Show All. Motivo: Button Ant Design sostituisce markup custom; tutte le asserzioni sul contenitore e titolo restano.
- Stesso file, «comments panel: trial frame ...»: prima classe New, struttura del dropdown e span con classi checkbox, accesso a Active Only e Reset All via classi della vecchia UI; dopo button con nome New/Filter By/Reset All e input checkbox con label esatte nell'ordine, click e stato nativo `checked`. Popover monta il filtro nel portale. Invariati contatore, indirizzo B2, presenza item, testi del filtro, numero opzioni, numero thread dopo reset; nessun test o asserzione comportamentale rimosso.
- Stesso file, «dv-stack carries ...»: aggiunte verifiche di attivazione e `aria-pressed` tramite pulsanti nominati; pin precedenti intatti.
- Stesso file, nuovo test «Selection Pane buttons preserve object selection, visibility and rename»: copertura aggiuntiva di selezione, Hide/Show All, visibilità individuale/deselezione, Escape e Invio sul rename.
