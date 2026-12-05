# Registro GUI — parità visiva del Designer con il riferimento

Obiettivo: avvicinare il Designer (Ant Design, decisione fissa) al riferimento, superficie per superficie, **misurando** sulla pagina `apps/designer-compare` (riferimento in `?side=official`, il nostro in `?side=ours`, 1440×800, DPR 1, Chromium). Le misure sono osservazione black-box del DOM in esecuzione (`getBoundingClientRect`, `getComputedStyle`) e dei pixel renderizzati; nessun file del riferimento è stato aperto e nessun raster è stato copiato.

Strumenti (git-ignored, in `.probe/gui/`): `cmp.mjs` (icone per nome di classe e testi, con delta x/y/w/h e stile), `rects.mjs`, `classes.mjs`, `bbox.mjs`, `diff.mjs` (triplo pannello riferimento / nostro / differenza), `table.mjs` (tabella finale).

## Tranche 1 — tema di default, ribbon (riga schede + Home), barra formula, barra di stato, schede dei fogli

### Tema di default del Designer

- Modulo `lib/designer-class/default-ui-theme.ts` (`resolveDefaultUiTheme`): un `ThemeConfig` Ant Design applicato dal `ConfigProvider` del Designer **sotto** il tema del consumer. `designerRenderApp` monta due provider annidati: quello esterno con il tema di default, quello interno con il tema del consumer (wrapper React o `setConfigProviderTheme`), che eredita e vince per ogni token e ogni component token. Precedenza invariata: wrapper React, poi tema imperativo, poi default.
- Parte geometrica (sempre applicata): font `"Segoe UI", Helvetica, Verdana, sans-serif` a 12 px, `fontSizeSM` 12, `borderRadius` 4, `borderRadiusLG` 8, ombra terziaria del pannello ribbon, `paddingXXS` 3, `paddingXS` 8, `marginXXS` 3, `controlHeightSM` 22 (la barra formula e la barra di stato sono alte 22 px), `motion` disattivato (il riferimento non anima). Component token: `Tabs` (titolo 14 px, padding 6/12, gutter 0, barra attiva `#217346`), `Menu` (voce 26 px, margini 0), `Dropdown`, `Button`, `Select`, `Slider`, `Input`/`InputNumber`/`DatePicker` (i controlli «small» restano a 24 px con `controlHeightSM: 24` a livello di componente).
- Parte cromatica (solo se il consumer **non** sceglie un algoritmo, per non fissare colori chiari sotto un algoritmo scuro): testo `#242424`, bordo `#d1d1d1`, sfondo layout `#f5f5f5`, hover `#f5f5f5`, premuto `#ebebeb`, disabilitato `#bdbdbd`, primario `#367fc9`.
- Scelta (registrata): `colorPrimary` è il blu delle icone del riferimento (`#367fc9`, misurato dai pixel delle icone), perché le icone vettoriali del Designer mappano il proprio «inchiostro primario» su `colorPrimary` (test `icon-theme`). Il verde del marchio (`#217346`) è portato dai component token (barra attiva delle schede) e dalla barra di stato.
- `controlHeight` resta 32 e `fontSizeLG` 16: molti dialoghi dimensionano liste e icone con multipli di quei token; vanno rivisti nelle tranche dei dialoghi, non ora.
- Test: `test/default-ui-theme.test.ts` (default applicato senza tema consumer, sovrascritto da un tema consumer, colori lasciati all'algoritmo scuro).

### Prima / dopo (px, riferimento = `?side=official`)

Ribbon, riga delle schede e pannello Home:

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Pulsante File | 8,3 46.6×36 (14 px) | 8,7 54.6×32 | 8,3 46.6×36 |
| Scheda Home (selezionata, 600) | 54.6,3 62.9×34 | 62.6,4 37.4×38 (colore primario blu antd) | 54.6,3 62.9×34 |
| Insert / Page Layout / Settings | x 117.5 / 179.6 / 556.1, largh. 62.1 / 107.3 / 79.2 | x 107.9 / 150.9 / 433.5, largh. 35.0 / 78.6 / 50.6 | identici al riferimento |
| Sottolineatura scheda attiva | verde, inset 12 px | blu, larga come la scheda | verde, inset 12 px |
| Altezza ribbon / pannello comandi | 142 / 100 (8,39) | 142 / 100 (8,42) | 142 / 100 (8,39) |
| Gruppi Undo, Clipboard, Font, Alignment, Number, Styles, Cells, Editing (larghezze) | 53, 91, 217, 286.7, 124, 369, 167, 55 | 56, 87, 213, 281.7, … | identiche |
| Titolo gruppo (es. Font) | 10 px, 245,126 30×11 | 14 px, 232,120 36×19.7 | 10 px, 245,126 30×11 |
| Didascalie grandi («Conditional Format», «Alignment», «Number») | su una riga dove il riferimento non va a capo, 12 px | «Conditiona/l Format», «Alignmen/t» spezzate a metà parola, 14 px nei titoli | come il riferimento (stessi rettangoli, ≤1 px) |
| Icone (24×24 grandi, 16×16 piccole), posizioni x/y | vedi `cmp.mjs` | derive fino a −34 px in x nei gruppi a destra, y fino a −6 | tutte entro 1 px dal riferimento |
| Combo famiglia carattere / dimensione | 156,51.4 100×26 / 50×26 | 152,52 100×24 / 42×24 | 156,51.4 100×26 / 50×26 |
| Caret a discesa | triangolo pieno 6×5 px `#666` | glifo di testo «▾» | triangolo disegnato in CSS, 6×5 px, segue il colore del testo (disabilitato più chiaro) |
| Indicatore dei gruppi, pulsante di compressione | 16×16 / 15×15 a (1404,116) | glifi «↘» / «⌃» | icone disegnate in CSS; compressione a (1404,116) 15×15 |
| Caret del gruppo compresso (Editing) | 36×14, triangolo pieno 9×6 `#666` | piccolo «▾» | stessa classe e geometria del riferimento |
| Separatori dei gruppi | `#d1d1d1` | `#e0e0e0` | `#d1d1d1` |
| Pulsante attivo (es. allinea in alto) | sfondo `#ebebeb` + bordo | sfondo `rgba(0,0,0,.04)`, senza bordo | `#ebebeb` + bordo 1 px |

Riga schede troppo stretta (viewport 640): il riferimento mostra una freccia 16×36 bianca con bordo e ombra a destra (616,3); ora il pulsante «altre schede» di Ant Design ha lo stesso riquadro e un triangolo disegnato in CSS (bbox identica al pixel), con il suo comportamento (elenco delle schede nascoste) invariato. Differenza di pixel mascherata del ribbon Home a 640 px: 1.77 % prima, 0.45 % dopo.

Barra formula e casella nome:

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Pannello | 0,142 1440×37 (sfondo `#f5f5f5`) | 1440×38, bianco | 1440×37 |
| Riga | 0,145 h22 | 0,146 h24 | 0,145 h22 |
| Casella nome | 8,145 102×25, testo centrato 13.33 px, caret 20×23 | 8,146 140×24, testo a sinistra, «▾» | 8,145 (riquadro 102×25), testo centrato 13.33 px, caret 20×23 |
| Gruppo × ✓ fx | 140,145 66×25, glifi 16×16 (× e ✓ attivi solo in modifica, fx altrimenti) | 188,146 79×24, testo «× ✓ fx» in pulsanti separati | 140,145 66×25, glifi disegnati (×, ✓, fx corsivo), stato attenuato come il riferimento |
| Editor formula | 210,146 1222×24, testo a x 214 | 271,146 1161×24, testo a x 272 | 210,146 1222×24 |
| Maniglia di ridimensionamento | 0,167 1440×10 | 0,170 | 0,167 1440×10 |

Barra di stato e schede dei fogli:

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Barra di stato | 0,778 1440×22, sfondo `#217346`, testo `#eef5f1` 10.67 px | 0,775 1440×25, bianca con bordo superiore, 12 px | 0,778 1440×22, verde, testo `#eef5f1` 10.67 px |
| «Ready» | 10,778 26.4×22 | 8,779 34.7×18 (12 px) | 10,778 26.4×22 |
| Zoom − / traccia / + | 1230 (16×22) / 1249 (125×22) / 1374 (16×22) | 1215 (17×24) / 1240 (128×6, slider azzurro) / 1376 (17×24), glifi «−» «+» di testo | stesse x e dimensioni; linee da 1 px, tacca centrale, manopola 4×10 `#eef5f1` |
| «100%» | 1400,778 30×22 | 1401,781 31×14 | 1400,778 30×22 |
| Scheda foglio, pulsante «+», frecce, scrollbar orizzontale | disegnati dal core | — | già entro 1–2 px (differenza residua di rasterizzazione, nessuna modifica al core) |

### Verifiche eseguite (Chromium, `DESIGNER_URL=http://127.0.0.1:6111`)

- `shell.spec.ts` 2/2: schede, gruppi, titoli, ogni controllo `data-command` del ribbon (±1 px, stato abilitato e label), scatole delle icone e differenza di pixel mascherata.
- `adaptive.spec.ts`, solo scheda Home a 1280 / 1024 / 640 px, DPR 1: 0.241 % / 0.314 % / 0.450 % (soglia 0.5 %), 3/3.
- `home.spec.ts` 4/4, `task150-iconsize.spec.ts` 1/1, `formula-bar-t91.spec.ts` 2/2 (la barra formula colora e mostra `=`, `{=}`, riferimenti e valori semplici).
- Per `shell`, `home`, `adaptive` e `task150-iconsize` sono stati modificati **solo i locator** (nessuna tolleranza, soglia o valore atteso): le schede ora sono elementi `.ant-tabs-tab`, la freccia della combo `.gc-designer-ribbon-list-btn`, le icone `svg[data-icon]`, la palette colori e la galleria tabelle i `menuitem` / `menuitemradio` dei popup Ant Design (le vecchie classi `.gc-designer-color-cell` e `.gc-designer-table-tile` erano già sparite nella migrazione).
- Non eseguite perché fuori perimetro (solo scheda Home in questa tranche): `adaptive.spec.ts` per le altre schede e per DPR 2; `dark-theme.spec.ts` ha fallito alla prima prova: il tema scuro del Designer usa ancora lo stesso CSS chiaro con token chiari, da trattare in una tranche dedicata.

### Scelte e deroghe

- Il blocco di `lib/styles.css` «GUI parity, tranche 1» è aggiunto in coda al file (nessun riformattamento). Le regole usano le classi nostre e le variabili CSS dei token Ant Design (`--ant-color-border`, `--ant-color-bg-text-active`, `--ant-padding-xxs`, …), quindi seguono il tema del consumer.
- Dimensione delle icone: costanti `RIBBON_ICON` 16 e `RIBBON_ICON_LARGE` 24 (`ribbon/shell/icon-sizes.ts`) al posto di `fontSizeLG` / `controlHeightSM`, che il tema di default non deve più influenzare.
- Etichette delle schede: il testo resta nodo di testo diretto; una copia grassetto nascosta (`RibbonTabLabel`) riserva la larghezza della scheda selezionata, come il riferimento (la scheda non sposta le vicine).
- Barra di stato: lo stile inline per token è fissato da un test di comportamento (`status-bar-consumer-theme`); colore di sfondo, testo, bordo, corpo e famiglia del font arrivano da regole CSS con `!important` guidate dalle variabili `--designer-statusbar-bg` / `--designer-statusbar-fg` sul contenitore. Un consumer ricolora la barra con queste variabili, non con i token dei colori.
- Barra formula: il riempimento orizzontale interno del campo usa `--ant-padding-xxs` (3 px) invece di `paddingXS` (8 px), per tenere il testo a x 214 senza cambiare `paddingInline` del riquadro (pinnato dal test).
- I caret di undo/redo si attenuano insieme al pulsante principale (come il riferimento), anche se lo stato API di `undoList`/`redoList` resta «enabled».

### Differenze residue

- Il disegno delle icone è nostro (richiesto dalle regole clean-room): colori e tratti non coincidono pixel per pixel; posizione e dimensione sì.
- Il riferimento mostra in trial il testo verde «SpreadJS Designer License» accanto alle schede: non lo riproduciamo.
- Il riquadro della casella nome è un pseudo-elemento di 102×25 sopra un contenitore di 100: il `getBoundingClientRect` del contenitore dice 100 mentre il riquadro visibile è 102×25 come nel riferimento.
- Nel canvas del foglio (core, fuori perimetro) la zona a destra dell'ultima colonna è grigia, nel riferimento bianca: da trattare nella traccia core.
- Stati hover/focus/tooltip, altre schede del ribbon, menu e dialoghi: tranche successive.
- Osservato, non corretto (menu): le righe del menu a tendina del ribbon con freccia di sottomenu (es. Conditional Format > Highlight Cells Rules) mostrano solo «…» al posto dell'etichetta (ellissi di Ant Design su un'etichetta larga quanto il testo); riprodotto anche con i token Ant Design nudi, quindi non causato dal tema di default. Da risolvere nella tranche dei menu.
- Comportamento della freccia di overflow delle schede: il riferimento scorre la riga, il pulsante Ant Design apre l'elenco delle schede nascoste (solo l'aspetto è allineato).
- Tooltip dei pulsanti a discesa: ora nascosto mentre il loro menu è aperto (prima copriva il menu e bloccava il puntatore); i caret di Undo/Redo e il pulsante del gruppo compresso (`aria-disabled="true"`, come nel riferimento) ricalcano gli stati del riferimento osservati da `shell.spec.ts`.
