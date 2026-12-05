# Registro GUI — parità visiva del Designer con il riferimento

Obiettivo: avvicinare il Designer (Ant Design, decisione fissa) al riferimento, superficie per superficie, **misurando** sulla pagina `apps/designer-compare` (riferimento in `?side=official`, il nostro in `?side=ours`, 1440×800, DPR 1, Chromium). Le misure sono osservazione black-box del DOM in esecuzione (`getBoundingClientRect`, `getComputedStyle`) e dei pixel renderizzati; nessun file del riferimento è stato aperto e nessun raster è stato copiato.

Strumenti (git-ignored, in `.probe/gui/`): `cmp.mjs` (icone per nome di classe e testi, con delta x/y/w/h e stile), `rects.mjs`, `classes.mjs`, `bbox.mjs`, `diff.mjs` (triplo pannello riferimento / nostro / differenza), `table.mjs` (tabella finale).

## Sintesi finale (tranche 6, ripasso di tutte le prove)

Stato del Designer rispetto al riferimento dopo sei tranche (Chromium, `DESIGNER_URL=http://127.0.0.1:6111`, 1440×800, DPR 1). Ripasso completo di `apps/designer-compare/test` (un file alla volta, poi i file rossi riesaminati da soli); giro di schermate affiancate (riferimento | nostro) in `.probe/gui/t6/tour/` (git-ignored): caricamento, le otto schede del ribbon, menu Borders / Conditional Format / contestuale, dialoghi Format Cells, New Rule, Sort, Go To Special, Find/Replace, backstage File, pannello Selection.

| Prova | Esito | Se rossa: causa |
|---|---|---|
| shell, home, formula-bar-t91, general-fit-t91, file, panels, shape-format, galleries, group-flyout, menus-dismiss, context-menu-placement, context-reopen, context-tag, context-tab-position, context-tab-move-copy, context-dialogs, context-dimensions, contextual, dialogs, data-regressions, page-layout-model, cell-styles-tiles, barcode-shape-namespec, task112-*, task120, task123, task129, task150-*, task90-scroll, task98 | verdi | — |
| adaptive | 28/49 | DPR 1 tutto verde (25/25); i 21 DPR 2 sono noti (rasterizzazione del testo, vedi tranche 3) |
| comments | 3/4 | «classic comments»: `commentState()` 2 contro 3. **Già rosso a 549e7fa2** (verificato in una worktree a quel commit: stesso 2 contro 3); core e file Designer dei commenti invariati |
| context-single | 15–16/19 | un test diverso a ogni esecuzione (row / corner) non apre il menu contestuale entro 5 s; il singolo test rieseguito da solo passa: intermittente, non causa nota |
| context-entries | 18/19 | «column header Delete»: modello (colonna cancellata diversa), non GUI |
| context-placement | 5/6 | pixel del menu della scheda foglio 0.89 % (soglia 0.5 %: icone disegnate da noi) |
| context-tab-color | 5/7 | pixel della tavolozza 0.94 % (icone); «More Colors» trascinamento di spettro: valori dei canali |
| chart-gallery | 7/8 | altezza del popup delle anteprime colonna/barre 170 contro 186 px; la prova «insertChart greyed» passa dopo aver aggiunto la classe `gc-designer-ribbon-button-disable` ai pulsanti disabilitati |
| dark-theme | 6/7 | backstage scuro: la voce selezionata ha il riempimento chiaro `#e0e0e0` (nel riferimento `rgb(36,36,36)`) |
| format-cells-tabs | 50/53 | tre valori attesi in conflitto con misure del riferimento (vedi tranche 4b) |
| icon-menus | 12/23 | 11 prove usano estrattori del vecchio DOM o altre schede (tranche 2) |
| menus | 0/2 | geometria entro 1 px; differenza di pixel mascherata 8.9 % (riga parziale in fondo all'elenco caratteri) e 1.4 % (icone del formato numero) |
| precision | 6/10 | Format Cells pixel verde; restano «dialog launchers» (`aria-selected` vietato da `task121-keyboard`), `getDataValidator` `null`/`undefined`, menu Conditional Formatting con due `role=menu`, undo/redo |
| pivot-designer | 3/4 | voce 4: larghezza di «Field Settings» 402 contro 374 (nessuna cornice fissa per i modelli `pivot*FieldSettings`) |
| task64-dialogs | 0/1 | `sortHasQ1`: il riferimento preseleziona la prima colonna del Sort, il nostro modello no. **Già rosso a 549e7fa2** |
| task65-dialogs | 0/1 | conta due elementi «Whole Table» nel dialogo New Table Style (la prova ne vuole uno); non verificabile a 549e7fa2 (la worktree non ha la cartella `.probe`) |
| task68-dialogs | 0/1 | resta la sola altezza di «Barcode Dialog» aperto senza selezione (393 contro 281); titoli (`aria-label` della cornice, aggiunto), «Create Cell States» 380×267.66 e «Insert Slicer» 291×494.66 ora dimensionati (interno non allineato) |
| task90-font-parity | 2/8 | scorciatoia `font` dopo Bold/Ctrl+B/combo (`bold 12pt Calibri` contro la nostra): comportamento dei comandi di font, non GUI; il locator `input.spinner-input` delle combo del font è di nuovo raggiungibile |
| Firefox (`*.firefox.spec.ts`) | non eseguito | non richiesto dal tempo disponibile; il progetto non è stato avviato |

Test unitari: vedi la fine della sezione «Tranche 6». Differenze note non risolte: icone disegnate da noi (pixel 0.4–1.4 % sui menu), il dialogo non ricentrato dal riferimento dopo un cambio di dimensione, le impostazioni mancanti del dialogo New Rule (Data Bar bordo/asse/direzione, Icon Sets soglie, Sparkline), pulsante «Zoom to page», struttura a sezioni di Format Shape e dei commenti a thread (tranche 5), Insert Chart senza le miniature 50×50 del riferimento.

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

## Tranche 2 — tutti i menu: menu contestuali, menu a discesa e gallery del ribbon

Misure sulla pagina `apps/designer-compare` (riferimento `?side=official`, il nostro `?side=ours`, 1440×800, DPR 1, Chromium), stesso gesto sui due iframe, confronto dei rettangoli (`getBoundingClientRect`, intervalli di testo con `Range`) e degli stili calcolati; script in `.probe/gui/t2/` (`cmpctx.mjs`, `cmprib.mjs`, `sbs*.mjs`), immagini affiancate `*-sbs.png` nella stessa cartella. Nessun file del riferimento è stato aperto e nessun raster copiato.

### Cause trovate

- **Icone segnaposto**: Ant Design aggiunge la propria classe (`ant-menu-item-icon`) all'elemento passato come `icon`; il nostro `DesignerIcon` usa `className` come *nome* del disegno, quindi la classe sovrascritta faceva ricadere ogni icona sul disegno di riserva (il riquadro con il «+»). Ora l'icona è dentro un `<span>` e il nome dell'artwork resta intatto (menu contestuali e menu del ribbon).
- **Menu lunghissimi**: il blocco «Paste Options:» era un gruppo di sei voci di testo (26 px l'una); ora è l'intestazione grigia più UNA riga di sei pulsanti 34×34 con icone da 24 px (nome accessibile e `title` invariati; `data-paste` ricostruito).
- **«…» al posto dell'etichetta nelle righe con freccia**: l'ellissi di Ant Design sul contenitore del testo con `extra`; il contenitore ora non tronca, la freccia è un triangolo disegnato in CSS.
- **Famiglia di caratteri dei popup**: il riferimento usa `"Segoe UI", Calibri, Thonburi, Arial, …` nei menu contestuali (il ribbon usa lo stack del tema); `popupFontFamily()` la applica finché il tema ha il font di default (se il consumer sceglie un font, vince il suo).
- **Menu a discesa del ribbon con righe da 26 px, riempimento 3 px e angoli da 8 px**: ora righe da 30 px a passo 32, riempimento 4 px, raggio 4 px (`borderRadiusLG` 4 nel tema di default; il pannello ribbon usa `2 × borderRadiusLG`, quindi resta a 8 px), ombra a due livelli del riferimento.
- **Bug trovati e corretti lungo la strada**: la voce «Table Rows Above» del sottomenu Insert di una tabella spariva (nome di comando sbagliato in `menuData`); «No Color» del colore scheda non cancellava il colore (`tabColor()` senza valore è solo lettura); il menu contestuale si ridisegnava dopo la chiusura e lanciava un `TypeError` (dopo aver scelto un colore scheda la pagina restava bianca).
- **Elenco dei caratteri dimensione**: la freccia faceva solo `executeCommand` con il valore corrente (nessun elenco); ora apre il menu come quella del tipo di carattere.

### Prima / dopo (px, riferimento = `?side=official`)

Menu contestuali (clic destro, 1440×800):

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Cella (170,235) | 248×522 | 182×599 (usciva dal viewport e veniva spostato in alto a y 179) | 248×522, stessa posizione |
| Intestazione di riga / colonna / angolo / scheda foglio | 248×392 / 248×418 / 248×314 / 190×262 | larghezza 182 e blocco incolla da sei righe (non misurati uno per uno) | identici al riferimento (anche con selezione multipla: 248×522) |
| Riga | 26 px, icona 16 px a x+6, testo a x+34 (204), 12 px, `#444` | 26 px, icona segnaposto 14 px, famiglia di caratteri del ribbon (testi più larghi) | identica, testo con le stesse larghezze (famiglia dei popup) e stessa y (0 px di scarto) |
| «Paste Options:» | intestazione 242×28 `#ddd` in grassetto + 6 pulsanti 34×34 in riga, x 206 | 6 righe testuali, 156 px + intestazione | intestazione e pulsanti alle stesse coordinate; blocco 78 px |
| Sottomenu «Sort» | 190×80 a (418,469) | 160×78 a (417,470), angoli arrotondati | 190×80 a (418,469), spigoli vivi |
| Freccia sottomenu | triangolo pieno | chevron grigio | triangolo pieno 5×9 |
| Evidenziazione | riga intera `#d3f0e0` | colore azzurro di Ant Design | `#d3f0e0` (solo sulla superficie bianca di default; con tema scuro/personalizzato restano i colori derivati) |
| Voce disabilitata | `#b1b1b1` | `#bdbdbd` | `#b1b1b1` |
| Bordo / ombra / raggio | 1 px `#c6c6c6`, `1px 2px 5px rgba(0,0,0,.4)`, 0 | bordo assente, ombra Ant Design, 8 px | uguali (variabili CSS `--designer-context-border/-shadow/-radius`) |
| Tab Color (scheda foglio) | tavolozza 228×260.2 a (315,518) | elenco verticale di 70 voci 190×560 | tavolozza 228×260.2 a (315,518.8): titoli 21.6 px, celle 18 px a passo 22, «No Color» / «More Colors…» 24 px |
| Posizionamento sottomenu in basso | bordo inferiore a 22 px dal fondo | ribaltato in alto dalla libreria | stessa regola (`context-flyout-placement.ts`) |
| Icona «Rename» | presente | assente | disegnata (griglia + matita) |

Menu a discesa e gallery del ribbon (scheda Home):

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Borders ▾ | 219.8×466, righe 30 px a passo 32, icona 16 px a x+5, testo a x+34 | righe da 26 px, icone segnaposto | 219.8×466, ogni riga a 0–1 px |
| Insert ▾ / Delete ▾ / Format ▾ / Merge & Center ▾ | 170.4×146 / 175.1×146 / 171.7×442 / 139.7×138 | Insert 173.4×144, Format 142.7×442 (nessuna colonna icona sulle righe senza icona), icone segnaposto | identici |
| Conditional Format ▾ | 185.7×324; righe grandi 40 px con icone 24 px; flyout 169.1×340 (Highlight), 160.4×298 (Top/Bottom), 202.1×74 (Clear) | 186.7×274, tutte righe da 32 px, icone segnaposto | identici (anche il rientro delle righe senza icona) |
| Data Bars / Color Scales / Icon Sets (flyout) | 126×239 / 170×181 / 230×415 | 128×269 / 198×203 / 245×500 | identici; titoli 700, tile 30×38 e 104×24 |
| Paste ▾ | 175×243, sezioni senza spazi, tile 34×34 | 175×295 | 175×243 |
| Colore carattere / riempimento | 230×266, celle 18 px a passo 22 | gruppo unico con pulsanti da 22 px senza intervalli; il suggerimento copriva il menu | 230×266, titoli, intervalli, righe «No Color» / «More Colors…» ai pixel del riferimento |
| Number Format ▾ | 185.7×398 | 185.7×394 | 185.7×398 |
| Font family ▾ / Font size ▾ | 131.6×500 / 43.4×460 | 131.6×394 / non si apriva | 131.6×500 / 43.4×460 |
| Format Table ▾ | 520×615.8, tile 69×54 su 7 colonne | 520×655.8, 6 colonne, tile sovrapposte | 520×612.8, 7 colonne, stessa griglia |
| Cell Styles ▾ | 644×552.6 | 644×655.8 | 644×541.6 (le altezze delle singole anteprime dipendono dal font dello stile) |
| Named Cell Templates ▾ | 644×584.8, schede 124×102, 5 per riga | 634×654, 4 per riga, anteprime senza cornice | schede 124×102, 5 per riga, anteprima 112×72 con cornice |

### Verifiche eseguite (Chromium, `DESIGNER_URL=http://127.0.0.1:6111`)

Spec di `apps/designer-compare/test` sulla build finale (un file alla volta; dove il carico ha causato un timeout casuale, ripetuto da solo):

| Spec | Esito | Note |
|---|---|---|
| `shell`, `home`, `formula-bar-t91` (tranche 1) | 2/2, 4/4, 2/2 | invariati |
| `context-menu-placement`, `context-reopen`, `context-single`, `context-tag`, `context-tab-position`, `menus-dismiss`, `group-flyout`, `galleries` | tutti verdi | |
| `context-placement` | 5/6 | «tab menu pixels … 0.5%»: 0.89 % (icone nostre) |
| `context-entries` | 18/19 | resta «column header Delete» (modello: colonna cancellata diversa dal riferimento, non toccato da questa tranche) |
| `context-tab-color` | 4/7 | «Tab Color submenu pixels»: 0.94 % (prima 15.9 %, soglia 0.5 %: icona «More Colors…» e riquadro «No Color» sono disegni nostri); gli altri due sono la finestra «More Colors…» (tranche dei dialoghi) |
| `menus` | 0/2 | geometria entro 1 px (riquadro, voci, testi); resta la differenza di pixel mascherata: 8.9 % elenco caratteri (riga parziale in fondo allo scorrimento), 1.4 % formato numero (icone: la maschera dello spec conosce solo le classi del riferimento) |
| `cell-styles-tiles` | 2/3 | «New Cell Style…» cerca il pulsante «OK» nel dialogo (dialoghi) |
| `context-tab-move-copy`, `context-dialogs` | 4/5, 0/4 | geometria e etichette dei dialoghi (tranche dei dialoghi) |
| `icon-menus` | 7/23 | 16 prove usano estrattori basati sulle classi del vecchio DOM (`.gc-designer-ribbon-icon` con più classi, separatori `.gc-designer-ribbon-separator-horizontal`, ecc.) o aprono menu di altre schede (Page Layout, Data, Insert) il cui ribbon non è ancora allineato; erano 1/23 prima di questa tranche |
| `chart-gallery` | 6/8 | i due test «ours» aprono la galleria dei grafici della scheda Insert (altra scheda) |

Test unitari: `npm test -w @opensheets/spread-sheets-designer` 1478/1478 (209 file, erano 1470/207: 8 nuovi test e 2 nuovi file), `designer-react` 11/11, `designer-resources-it` 126/126; `npm run lint` e `npm run typecheck -w @opensheets/spread-sheets-designer` puliti.

### Scelte e deroghe

- `FLIP_RIGHT_OFFSET` passa da 51 a 58: era stato misurato quando il nostro menu era 7 px più stretto del riferimento (241 contro 248); con la stessa larghezza il bordo destro del menu ribaltato sta a 58 px oltre il puntatore, come nel riferimento (click a 1150 → x 960).
- `borderRadiusLG` del tema di default scende a 4 px (raggio dei popup del riferimento); il pannello ribbon, che nel riferimento è a 8 px, usa `2 × borderRadiusLG`. Raggio, riempimento e ombra dei popup del ribbon sono guidati da variabili CSS (`--designer-popup-radius/-padding/-shadow`) con `!important`, perché lo stile inline per token è fissato dai test di comportamento (`ribbon-surface-theme`, `ribbon-gallery-theme`): un consumer li ridefinisce con le variabili, non con `paddingXXS` / `borderRadiusLG`.
- I colori del menu contestuale (testo `#444`, evidenziazione verde, disabilitato `#b1b1b1`) sono passati con un `ConfigProvider` annidato (`context-menu-theme.ts`) solo quando la superficie è la bianca di default; non sono nel tema globale per non colorare gli altri `Menu`.
- Classi/attributi di compatibilità aggiunti ai nostri elementi (senza regole CSS): `gc-designer-context-menu`, `gc-designer-context-item`, `gc-designer-context-submenu`, `data-label`, `data-paste`, `gc-designer-cell-styles-gallery`, `gc-designer-ribbon-list-item-container`, `gc-designer-ribbon-list-item-arrow`, `gc-designer-paste-tile`, `gc-designer-paste-section-title`: gli spec di Playwright con riferimento affiancato li usano per raggiungere lo stesso elemento visivo.
- Il suggerimento (tooltip) del pulsante colore e delle combo si nasconde mentre il loro popup è aperto (prima copriva il menu).

### Differenze residue (tranche 2)

- Il disegno delle icone è nostro (regole clean-room): le prove che confrontano i pixel dei menu con icone (menu scheda foglio 0.89 %, tavolozza Tab Color 0.94 %, formato numero 1.4 %) non scendono sotto 0.5 % senza copiare i disegni del riferimento; posizioni, dimensioni, font e colori coincidono.
- Cell Styles: le altezze delle singole anteprime (26–36 px nel riferimento) dipendono dal font di ciascuno stile e le anteprime «piane» del riferimento sono senza cornice e allineate a sinistra; da noi tutte le tile hanno la stessa altezza minima (galleria 541.6 contro 552.6 px). Named Cell Templates: la didascalia sotto l'anteprima è 10 px nel riferimento (da noi 12) e le anteprime sono disegni vettoriali ingranditi 1.25×.
- Altre schede del ribbon (Page Layout, Data, Insert, …): le dimensioni dei menu a discesa coincidono (Margins 270×302, Orientation 121.7×94, Print Area 139.7×74), ma i bottoni che li aprono sono 12 px più a sinistra del riferimento e gli estrattori delle prove vecchie non li trovano: tranche delle schede.
- Elenco Undo/Redo, menu del gruppo «Editing» (219×103 a x 1215 contro 218.7×103 a x 1211.3: il popup di gruppo non si ribalta a 10 px dal bordo come nel riferimento), menu a discesa di Data/Insert/Formulas non misurati uno per uno.
- Il suggerimento (tooltip) resta aperto sopra alcuni pulsanti a discesa non toccati (es. i pulsanti a discesa semplici); nel riferimento si chiude all'apertura del menu.
- Comportamento: nel riferimento i flyout del menu a discesa restano aperti quando il puntatore esce dal menu; da noi si chiudono (`onMouseLeave`), non modificato.
- Etichetta «Clear Rules from Selected Cells»: nel riferimento diventa «… Selected Cell» con una cella sola selezionata.
- Griglia (core): l'area a destra dell'ultima colonna è bianca nel riferimento e `#ababab` da noi. Verificato: `grayAreaBackColor` vale `null` in entrambi e impostandolo cambia il colore su entrambi i lati, quindi nel riferimento `null` disegna bianco; il nostro core usa `?? '#ababab'` (`rendering/paint-frame.ts`, riga 30, nel build 0.1.1 `rendering-draw.ts` riga 68): **non è una regressione**, il 0.1.1 pubblico era già così, e non è una causa di una riga (cambierebbe il valore di default misurato per la modalità non-Designer, non verificata). Non modificato; va deciso nella traccia core.


## Tranche 3 — altre schede del ribbon, schede contestuali, riga schede, tema scuro

Misure sulla pagina `apps/designer-compare` (riferimento `?side=official`, il nostro `?side=ours`, 1440×800 e, per `adaptive`, 1280/1024/640 a DPR 1 e 2), stesso gesto sui due iframe; script in `.probe/gui/t3/` (`tabcmp.mjs`: rettangoli dei controlli `[data-command]`, gruppi e titoli per scheda; `txtcmp.mjs`: posizione di ogni nodo di testo al centesimo di pixel; `maskdiff.mjs`: differenza di pixel con le stesse maschere di `adaptive.spec.ts`; `ctx.mjs`: schede contestuali; immagini affiancate `sbs-*.png`, `md-*.png`, `db-sbs2.png`). Nessun file del riferimento è stato aperto e nessun raster copiato; i colori sono misurati sul DOM/pixel in esecuzione.

### Cause trovate

- **Pulsanti grandi diretti (Insert, Review, View, Page Layout…)**: la classe `gc-designer-ribbon-big-command` non aveva alcuna regola (il vecchio CSS era sparito con la migrazione): i pulsanti erano 24×24 con la didascalia che sbordava sui vicini. Ora colonna da 80 px, glifo 24 px, didascalia 12 px con riempimento 2/4 px, larghezza minima 50 px; la didascalia non è tagliata e resta centrata anche se più larga del pulsante.
- **Caselle Sheet Options (View/Print, Repeat, PrintLineVisible, schede View e Table Design)**: la casella Ant Design blu piena ora disegna il nostro glifo (`ribbon-checkbox-checked/-unchecked`, bordo scuro e segno blu sottile) in una riga da 24 px; l'input che porta `data-command` copre l'intera riga (stesso rettangolo del riferimento) e porta `aria-checked`. Disabilitata = mezza opacità, come il riferimento.
- **Combo e spinner di scala di stampa**: la combo «Automatic» era un pulsante da 17 px senza testo; ora cornice 1 px, raggio 4, testo con riempimento 4 px e freccia in una colonna da 16 px. Lo spinner da 80×24 ha cornice unica, campo senza bordo e due pulsanti da 18×11 con triangoli.
- **Gruppo Themes**: tre controlli ridisegnati (miniatura 30×30, riga «Colors»/«Fonts» da 80×24 con glifo 18 px, didascalia e freccia), con le classi `gc-theme-setting-icon-border` e `gc-theme-sub-icon` che le maschere delle prove già conoscono.
- **Pulsanti con icona e didascalia** (Resize Table, Convert to Range, Convert to Data Table, Calculate Now…): `width: 24px` di tranche 1 li strozzava; ora larghezza automatica, glifo a 7 px, spazio 5 px.
- **Pulsanti dei menu a discesa grandi**: restano allineati in alto (+1 px) anche in contenitori verticali; altezza 78 px per i pulsanti di Page Setup (prima 76), senza il riempimento di 1.75 px ereditato dal vecchio CSS; didascalia centrata anche quando sborda (come nel riferimento, es. «Background» nel gruppo compresso).
- **Hover delle schede**: il riferimento non colora lo sfondo; una scheda inattiva mostra una barra grigia da 2 px (`#bdbdbd`, stesso rientro di 12 px), la scheda attiva allarga la barra verde (rientro 4.5 px). Prima: sfondo `rgba(0,0,0,.04)`.
- **Schede contestuali**: la didascalia è verde (`#217346`, variabile `--designer-contextual-tab-color`) come nel riferimento.
- **Controlli disabilitati**: tutto il controllo a metà opacità con la didascalia nel colore normale (prima colore Ant Design `#bdbdbd` pieno), compreso il triangolo.
- **Area oltre l'ultima colonna del foglio** (traccia core): con `grayAreaBackColor` nullo il riferimento disegna bianco anche in un foglio semplice senza Designer (verificato con un `Workbook` creato a mano sui due lati: pixel `255,255,255` contro `171,171,171` nostro). Il default del core passa da `#ababab` a bianco (`rendering/paint-frame.ts`); con `grayAreaBackColor` impostato non cambia nulla.
- **Data Bars (Conditional Format ▾ > Data Bars)**: stesso ordine e stesse regole applicate dei due lati (verificato comando per comando: colore `blue/green/red/orange/lightblue/purple`, gradiente sì/no). Erano diversi solo i tile: il gradiente «Light Blue» era nero (l'id del gradiente conteneva uno spazio: `url(#sd-db-Light Blue)` non si risolve) e i colori non erano quelli del riferimento: Blue `#476ccf`, Green `#24c05a`, Red `#ff5152`, Orange `#ffa802`, Light Blue `#0194ff`, il tile «Purple» è rosa `#ff00a2` nel riferimento (la regola applicata resta `purple`); cornice blu-grigia `#8392a1` e righe `#c0cbdc`.
- **Riga schede troppo stretta**: vedi la sezione seguente.

### Riga schede troppo stretta: le frecce scorrono la riga

Il riferimento mostra una freccia destra 16×36 (dopo il primo scorrimento anche la sinistra, a x 55) e ogni clic sposta la riga di **63 px** (limitata a inizio e fine; non c'è ripetizione col tasto premuto né scorrimento con la rotella). Ora `RibbonTabArrows` pubblica `data-scroll-left/right` sul `.ant-tabs-nav` e il CSS mostra le due frecce; il clic sposta la riga di 63 px (limitata all'intervallo) scrivendo `--designer-tab-row-offset`, che il CSS trasforma in `translateX` della lista delle schede; un osservatore di dimensioni riallinea offset e frecce. Lo scorrimento e l'elenco delle schede nascoste di Ant Design sono disattivati (`.ant-tabs-nav-operations` nascosto): non si usa `scrollLeft` perché la libreria lo riporta a 0 ogni volta che una scheda prende il focus (la prova `precision.spec.ts` «narrow tab arrows…» clicca una scheda e poi la freccia sinistra). La barra attiva scorre con la riga. Ombra a sinistra (destra per la freccia sinistra) e triangolo come il riferimento (differenza di pixel della freccia 0.036 % a 640 px; prima la freccia con l'ombra sul lato sbagliato dava 0.45 %). Il comportamento si applica a ogni larghezza e a ogni scheda. Differenza: nel riferimento la riga contiene la scheda «SpreadJS Designer License» (solo trial, 208 px) che noi non mostriamo, quindi la nostra riga scorre meno (a 640 px 4 px contro 212 px).

### Prima / dopo (px, riferimento = `?side=official`)

Scheda Insert (1440×800):

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Charts / Barcode / Hyperlink / CheckBox / Text Box | 50×80, 56.7×80, 62×80, 66.7×80, 58×80 a y 43.3 | 24×24 a y 69.5 (didascalie sovrapposte) | identici |
| Anteprime grafico (6 tile) | 38×24, glifo 16 | 46×24, glifo 24 | 38×24, glifo 16 |
| Titolo accessibile di PivotTable | «PivotTable» | «Insert PivotTable» | «PivotTable» |
| Differenza di pixel ribbon (1280, maschere di `adaptive`) | — | 1.44 % | 0.002 % |

Scheda Page Layout:

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Gruppo Themes | 143 px, miniatura 30×30 con bordo | 131 px, icona 24 px | 143 px, miniatura 30×30 (22,56), «Colors»/«Fonts» 80×24 |
| Margins … Breaks / Print Titles | 52.7…×78 a y 44.3 / 68×80, su una riga | ×76 a y 43.4 / «Print Titles» su due righe | identici (y 44.25) |
| Caselle Sheet Options | 57.8×24, glifo 16 a +4, testo +24 | casella blu piena, `data-command` sull'input 16×16 | 57.8×24 (input su tutta la riga), testo +24, gruppo a x 875.5 |
| Etichette Width/Height/Scale | 74×28, glifo +6, testo +26 | 74×28, testo a +22 | identiche |
| Combo «Automatic» | 80×26, testo a +4 | 17 px, senza testo | 80×26 |
| Spinner 100% | 80×24, campo 56, addon 19 | 80×24 senza cornice propria | 80×24, cornice 1 px, due pulsanti 18×11 |
| Barre verticali Sheet Options | 2×17 a y 67.75 | 2×76.5 | 2×17 a y 67.75 |
| Differenza di pixel (1280 / 1024 / 640) | — | 4.400 % / 4.033 % / 1.714 % | 0.164 % / 0.206 % / 0.047 % |

Altre schede (differenza di pixel con le maschere di `adaptive.spec.ts`, DPR 1):

| Scheda | 1280 prima → dopo | 1024 prima → dopo | 640 prima → dopo |
|---|---|---|---|
| Home | 0.241 → 0.241 | 0.314 → 0.314 | 0.357 → 0.041 |
| Insert | 0.391 → 0.002 | 0.506 → 0.003 | 0.338 → 0.039 |
| Page Layout | 4.400 → 0.164 | 4.033 → 0.206 | 1.714 → 0.047 |
| Formulas | 1.158 → 0.002 | 0.003 → 0.003 | 0.334 → 0.039 |
| Data | 0.962 → 0.049 | 5.246 → 0.064 | 0.338 → 0.039 |
| Review | 0.428 → 0.002 | 0.545 → 0.003 | 1.163 → 0.337 |
| View | 0.637 → 0.142 | 0.816 → 0.182 | 0.339 → 0.044 |
| Settings | 1.180 → 0.002 | 2.817 → 0.003 | 4.661 → 0.036 |

(«Prima» = prima esecuzione completa di `adaptive.spec.ts`, fatta dopo le prime correzioni dei pulsanti grandi e delle caselle: quella esecuzione falliva 21 prove su 24 (tutte tranne le tre di Home); a inizio tranche Insert a 1280 era 1.44 % e le schede avevano pulsanti sovrapposti e gruppi di larghezza sbagliata. Review a 640 resta 0.337 % invece di 0.04 % perché, con le frecce della riga visibili, il riferimento rasterizza il testo dei controlli disabilitati in scala di grigi; l'effetto è riprodotto con `will-change: opacity` sui controlli disabilitati finché la riga mostra le frecce, ed è comunque sotto la soglia 0.5 %.)

Schede contestuali (ora confrontate per i controlli `[data-command]` visibili):

| Scheda | Stato |
|---|---|
| Table Design | gruppi, caselle, pulsanti e posizioni a ≤ 1 px (campo nome 110×23 senza freccia, «Binding Source» in riga con il campo da 110 px, `Convert to Data Table` a x 724.9); differenza residua: i due contenitori `label` del riferimento (110×41) sono per noi due elementi separati (etichetta e campo) |
| Chart Design | gruppi e pulsanti a ≤ 1 px (solo `changeChartType` 83 contro 80 px) |
| Shape Format | pulsanti Rotate, Group, Align, Bring Forward, Send Backward, Selection Pane e Format Pane come nel riferimento (grandi, 52/72/74/70 px); Shape Styles: sette tile 60×66 affiancate e colonna da 20 px (prima 24×50 sovrapposte); **non** riprodotte le due gallery in riga del riferimento (forme dentro un riquadro scorrevole con tre frecce, 249 px; stili con frecce, 455 px): da noi «Shapes» è un pulsante a discesa e il gruppo Insert Shapes è largo 133 px contro 249 |
| PivotTable Analyze / Design | campi nome come caselle di testo (110×23), nidificati con la loro etichetta; posizioni a ≤ 2 px (il gruppo Active Field ha 2 px in meno) |
| Sparkline | pulsanti a ≤ 2 px; il riferimento mostra «Sparkline Color» e «Marker Color» senza il riquadro di colore a destra |
| Slicer | non confrontabile: il harness non carica il componente slicer dalla parte del riferimento (`sheet.slicers` non esiste) |

Tema scuro: la causa dei fallimenti era **precedente alla tranche 1**: il commit `978d9a9e` (STD-05, dismissione CSS e tema legacy) ha tolto il blocco `[data-theme="dark"]` dal foglio di stile e `dark.min.css` è identico a `light.min.css`; il harness continuava a non applicare alcun tema JS. Ora il harness (`apps/designer-compare/src/ours.ts`) applica `designer.setConfigProviderTheme({ algorithm: theme.darkAlgorithm })` come farebbe un'app, e il tema del Designer sotto quello del consumer (`resolveDesignerUiTheme`) porta le superfici scure del riferimento con l'algoritmo scuro: host `#141414`, pannello e campi `#292929`, testo bianco, bordi `#666666`, accento `#4a98e8`, barra attiva `#60bd81`, ombra del pannello più marcata. I menu contestuali restano chiari (superficie bianca, testo `#444`) come nel riferimento. Casella nome e cornice della dimensione carattere ora hanno lo sfondo del contenitore.

| Prova (`dark-theme.spec.ts`) | Prima | Dopo |
|---|---|---|
| ribbon (colori calcolati, schede, pixel) | host `rgb(245,245,245)` invece di `rgb(20,20,20)` | colori e schede uguali; pixel 4.77 % (cornice del pannello) → 0.286 % |
| ogni scheda a 1440 px | Home 4.5 % | Home 0.272 %, Insert 0.002 %, Page Layout 0.196 %, Formulas 0.002 %, Data 0.043 %, Review 0.002 %, View 0.131 %, Settings 0.002 % |
| banda inferiore (schede foglio + barra di stato) | passava | passa (0.165 %) |
| menu contestuale della cella | scuro | chiaro, 0.440 % |
| Format Cells, Find and Replace, backstage File | falliti | **ancora falliti**: dialoghi e backstage sono superfici Ant Design (`ant-modal`) la cui cornice e il titolo non stanno dentro `.gc-designer-dialog`; tranche dei dialoghi |

### Verifiche eseguite (Chromium, `DESIGNER_URL=http://127.0.0.1:6111`)

Build finale; un file alla volta, ripetuto da solo dove il carico ha causato un timeout casuale.

| Spec | Esito | Note |
|---|---|---|
| `adaptive.spec.ts`, DPR 1, tutte le schede a 1280 / 1024 / 640 + resize | 25/25 | soglia 0.5 % invariata; massimo 0.337 % (Review a 640) |
| `adaptive.spec.ts`, DPR 2 | 3/24 (Review 1280 e 1024, Settings 1280) | 0.27–1.92 %; vedi sotto |
| `shell`, `home`, `formula-bar-t91`, `task150-iconsize` (tranche 1) | 2/2, 4/4, 2/2, 1/1 | invariati |
| `context-menu-placement`, `context-reopen`, `context-single`, `context-tag`, `context-tab-position`, `menus-dismiss`, `group-flyout`, `galleries` (tranche 2) | tutti verdi | invariati |
| `contextual.spec.ts` | 4/4 | solo locator (schede `.ant-tabs-tab`, finestra messaggio `.ant-modal-*`) |
| `page-layout-model.spec.ts` | 5/5 | solo locator; le prove hanno trovato due difetti veri: i pulsanti «Colors» e «Fonts» non aprivano la galleria (eseguivano un comando che mostrava «protected sheet») e la riga «Custom Margins…» / le opzioni di formato carta non esponevano la classe di riga delle prove |
| `general-fit-t91.spec.ts`, `task112-dpr.spec.ts`, `task123-win-laptop.spec.ts` | 2/2, 3/3, 10/10 | |
| `precision.spec.ts` | 3/10 | la prova delle frecce della riga schede (clic freccia destra, clic su Settings, freccia sinistra, clic su Home) passa; le altre 7 sono dialoghi (Format Cells, Name Manager, Data Validation, Font/Alignment/Number), undo/redo e il menu Conditional Formatting (due `.gc-designer-ribbon-dropdown[role="menu"]`): fuori perimetro, non toccate |
| `icon-menus.spec.ts` | 12/23 prima dei locator, poi non rieseguito per intero | erano 7/23 a fine tranche 2; restano falliti i menu (Number Format, Conditional Formatting, Named Cell Templates, Paste, menu contestuali) che usano estrattori del vecchio DOM: tranche dei menu |
| `dark-theme.spec.ts` | 4/7 | ribbon 0.286 %, ogni scheda ≤ 0.209 %, menu contestuale 0.440 %, banda inferiore 0.165 %; **falliti**: Format Cells, Find and Replace e backstage File (superficie `ant-modal` / backstage: cornice, titolo e colori non stanno nei nodi che la prova legge) |

Test unitari: `npm test -w @opensheets/spread-sheets-designer` 1486 prove (211 file); `designer-react` 11/11; `designer-resources-it` 126/126; core 6769 (+1 saltata); `npm run typecheck -w @opensheets/spread-sheets-designer` e `npm run lint` puliti.

**DPR 2**: il riferimento e noi calcoliamo gli stessi rettangoli di testo (identici al 4° decimale, stessa famiglia effettiva «Liberation Sans» per il testo dei controlli e dei titoli) e ogni gruppo di titoli di 10 px è identico al pixel, ma il testo da 12 px dentro pulsanti, caselle e campi è rasterizzato con uno scarto verticale di circa un decimo di pixel fisico (riga di inchiostro in più in cima ai glifi). Provati senza effetto (differenza di pixel invariata): `button` sostituiti da `div` e `span` da `div`, posizioni statiche, `display: block`, `transition: none`, `text-rendering`, `-webkit-font-smoothing`, `overflow` e `contain` degli antenati, `transform: translateZ(0)` (peggiora); spostamenti verticali del testo da −0.3 a +0.4 px non cambiano nulla (la linea di base si aggancia al pixel) e +0.5 px peggiora. Resta aperto: nessuna modifica proposta senza una causa misurata.

### Scelte e deroghe

- `designerRenderApp` monta il tema `resolveDesignerUiTheme` (tema di default + superfici scure con `darkAlgorithm`); `resolveDefaultUiTheme` resta com'era (test di tranche 1).
- Gli id classe `rb-*` legacy (`rb-sheet-options`, `rb-page-setup`, …) restano la leva per le misure dei gruppi; le regole a posizione relativa con spostamenti in pixel (`[data-command="ribbon.printTitles"] { top: -1.75px }`, `printLineVisible { left/top }`, trasformazioni delle etichette di Sheet Options) sono state tolte perché con il nuovo DOM spostavano elementi sbagliati; le altre restano.
- Il gruppo Properties/PivotTable usa un contenitore annidato `rb-nested` (etichetta + campo) con margini misurati (3.833 px = (76.5 − 65) / 3) invece di tre contenitori distribuiti, per ripetere la struttura a blocco del riferimento.
- Dati misurati e non copiati: i colori dei tile Data Bars, il verde delle schede contestuali, le ombre scure.

## Tranche 4 — dialoghi

Misure sulla pagina `apps/designer-compare` (riferimento `?side=official`, il nostro `?side=ours`, 1440×800, DPR 1, Chromium), stesso gesto sui due iframe (comando `getCommand(...).execute(designer)` o menu contestuale); script in `.probe/gui/t4/` (`dcmp.mjs`: cornice, posizione di ogni testo con `Range`, rettangoli dei controlli per tipo; `dump2.mjs`: albero con rettangoli e stili; `sbs.mjs`/`montage.mjs`: immagini affiancate; `scan2.mjs`/`scan3.mjs`: dimensione finale della cornice di ~130 finestre sui due lati). Nessun file del riferimento è stato aperto e nessun raster copiato: i numeri vengono dal DOM e dai pixel in esecuzione.

### Cause trovate

- **`.gc-designer-dialog` era il corpo, non la cornice**: con la migrazione ad Ant Design il nodo `.gc-designer-dialog` conteneva solo il contenuto del modale, mentre titolo, chiusura e pulsanti OK/Annulla stavano fuori (nel riferimento la cornice contiene tutto). Le prove (`dialogs.spec`, `dark-theme.spec`, `context-dialogs.spec`, `precision.spec`) leggono `.gc-designer-dialog` come cornice: ora `.gc-designer-dialog` è l'elemento `role="dialog"` (Modal Ant Design e Card del dialogo non modale) e il corpo si chiama `.gc-dialog-surface`. Aggiunte classi di compatibilità: `gc-designer-dialog-header`, `-title`, `-close-button`, `-footer`, `-overlay`, `gc-dialog-tab` (nessuna regola nuova collegata ai nomi del riferimento oltre alla geometria).
- **Cornice**: bordo 1 px `#d1d1d1`, raggio 8 px, ombra a due livelli, titolo 34 px (14.5 px, peso 500, centrato con 5 px a sinistra), pulsante di chiusura 35×34 con croce 16×16 disegnata da noi, piede 45.7 px con pulsanti 29.66 px (minimo 80 px, testo 13.33 px, margine 5 px, verde `#217346` per il primario), velo `#f0f0f0` a opacità 0.3 invece del nero 0.45 di Ant Design.
- **Altezza dei controlli**: `controlHeight` passa da 32 a 24 px nel tema di default (misurato: campi, combo e spinner del riferimento sono alti 24 px); `fontSizeLG` resta 16 perché il titolo e le icone dei dialoghi non lo usano più (titolo da `Modal.titleFontSize` 14.5, icone da costanti). Le larghezze «compatte» (`compact-template-widths.ts`, in unità di `controlHeight` del consumer) sono ora misurate sul riferimento (`px(...)`) oppure convertite per restare agli stessi pixel di prima (`legacy(...)`).
- **Dimensioni**: i dialoghi del riferimento hanno dimensioni esplicite (es. Insert 228×256.7, Row Height 231.4×121.7, Name Manager 610×374.7); `dialog-frame-sizes.ts` porta la dimensione esterna di ogni cornice misurata (50 modelli; Find e Replace per scheda) e il corpo la riempie (`.gc-dialog-sized`). Restano a contenuto libero i modelli con più dimensioni per variante (regole rapide di formattazione condizionale, impostazioni dei grafici sparkline).
- **Format Cells**: il layout «a flusso» introdotto dalla migrazione (`.gc-format-flow`) è stato tolto e sostituito dalla geometria assoluta misurata prima della migrazione (le classi `gc-num-*`, `gc-align-*`, `gc-font-*`, `gc-bd-*`, `gc-fill-*`, `gc-prot-*` sono ancora nel markup); i contenitori Flex intermedi usano `display: contents`. Le schede sono bottoni Ant Design con aspetto di schede di testo (altezza 30, sottolineatura verde 2 px a 10 px dai bordi). Corretti: lista dei caratteri (voci 30 px, font dell'interfaccia e non il proprio), pallino «T e x t» orizzontale, legenda del gruppo Orientation, caselle e radio.
- **Controlli condivisi dei dialoghi** (`styles.css`, blocco tranche 4): casella 16×16 con bordo `#767676` e segno sottile, radio rotondo scuro, combo con scatola freccia 20 px e triangolo disegnato, spinner con due pulsanti 19×12 e triangoli, gruppi `fieldset` (padding 10/5, legenda 14 px), campi senza anello di focus colorato (`Input.activeBorderColor`), selezione `#ebebeb` (`controlItemBgActive`).

### Prima / dopo (px, riferimento = `?side=official`)

Cornice e piede, uguali su ogni dialogo:

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Cornice Format Cells | 381,111.7 678×576.7 | 344,146 752×508 (il nodo `.gc-designer-dialog` era il corpo, 704×382) | 381,111.7 678×576.7 |
| Titolo | 14.5 px peso 500, x 681.4, y 121.7 | 12 px peso 600, a sinistra | stesso corpo e peso, x 681.4 (≤ 0.1 px) |
| Chiusura | 35×34 a (1023,112.7), croce 16×16 | 32×32 a (1053,157) | 35×34 a (1023,112.7) |
| Piede / OK / Annulla | 45.7 px; 80×29.7 e 82.2×29.7 a (872.8,649.7) | 32 px di altezza; OK 35.3 px, Annulla 55.4 px, blu `#367fc9` | identici, OK `#217346` (hover `#1e683f`) |
| Velo | `#f0f0f0` a opacità 0.3 | `rgba(0,0,0,.45)` | `#f0f0f0` a 0.3 |
| Bordo / raggio / ombra | 1 px `#d1d1d1` / 8 px / `0 0 2px, 0 4px 8px` | nessun bordo, 4 px, ombra Ant Design | uguali (variabili `--ant-*`, segue il tema scuro) |

Format Cells (schede, testi misurati con `Range`, tolleranza 1 px):

| Scheda | Prima | Dopo |
|---|---|---|
| Barra delle schede | bottoni Ant Design 52.7×24 su due righe, `Number` selezionato in blu pieno | 30 px, larghezze 60 / 69.8 / 60 / 60 / 60 / 74.7 / 61.1 / 74.1 / 70.4 / 60, sottolineatura verde 2 px, 10 px dai bordi |
| Number | testi da −42 a +115 px, lista 704 px di larghezza, voci da 35 px | 29 testi su 29 entro 0.1 px (voci 28 px, selezione `#ebebeb`, riquadro categorie 152×382) |
| Alignment | etichette sopra i campi, combo 118 px + caret, caselle 12 px | 28 testi su 30 entro 1 px; scarti residui: casella «Orientation» 1.5 px e `Text ———` 0.8 px |
| Font | voci nel proprio carattere (`Arial Black` in serif), 3 voci visibili | voci in carattere dell'interfaccia come il riferimento, righe 30 px; scarto residuo di 2 px in y sulle voci |
| Protection | caselle a 8–18 px dalla posizione | etichette entro 1 px (resta il testo della nota: «… 'Protect Sheet' button» senza «in Format drop-down list») |
| Fill | — | tre pulsanti a 11 px come il riferimento; resta uno scarto di 3 px in y sui pulsanti e la tavolozza ha passo 21 contro 18 |
| Border, Cell Button, Padding, Decoration, Mask | non misurate in questa sessione | **non riallineate** (geometria assoluta ripristinata ma i contenitori intermedi del markup migrato sovrappongono i gruppi: vedi Differenze residue) |

Dialoghi di una sola colonna (frame, testi entro 1–2 px):

| Dialogo | Riferimento | Prima | Dopo |
|---|---|---|---|
| Insert / Delete | 228×256.7, gruppo 196×160, radio a passo 24 | 200.2×235.7, gruppo a contenuto | 228×256.66 identico, radio a 0–1 px |
| Row Height / Column Width | 231.4×121.7 / 244×121.7, campo 120×24 a 20 px dall'etichetta | 322×120.7 (larghezza `10 × controlHeight 32`), campo 100 | 231.38×121.66 / 244×121.66, testi 0 px di scarto |
| Find / Replace | 508×204.7 / 527×240.7 | 562×267 / 562×299 | 508×204.66 / 527×240.66; schede, campo 380×24, pulsanti del piede a 0 px; etichette +2 px in y |
| New Name | 388×290.7 | 450×210 | 388×290.69; etichette −3 px in y (riga a 28 px come il riferimento) |
| Move or Copy | 328×253.7, lista 300×60 | 386×238.7, lista 52 px con bordo | 328×253.66, 8 testi su 8 entro 1.5 px |
| More Colors | 338×361.7, spettro 200×160, barra 10×160 | 386×336.7, spettro 320×120, barra con 120 px | 338×361.66, spettro 200×160, barra 160, caselle RGB 102×22; la prova «spectrum and lightness» passa (la barra della luminosità sceglie ora passi di 0.5 %) |
| Cornici a dimensione fissa | 50 modelli (`dialog-frame-sizes.ts`) | larghezza `N × controlHeight` o contenuto | dimensione esterna del riferimento (Name Manager 610×374.7, Insert Function 548×532.7, Data Validation 598×526.7, Sort 788×416.7, Go To 332×333.7, …) |

### Verifiche eseguite (Chromium, `DESIGNER_URL=http://127.0.0.1:6111`)

| Spec | Prima (inizio tranche) | Dopo |
|---|---|---|
| `dialogs.spec` | 2/5 | 5/5 |
| `format-cells-tabs.spec` | 2/53 (baseline misurata con la build del commit di partenza) | 33/53 (restano falliti: scritture di modello diverse dal riferimento già prima, vecchi selettori `.gc-custom-select.open`, geometria Border/Fill/Protection, immagini Font/Border/Fill) |
| `context-dialogs.spec` | 0/4 | 2/4 (Paste Special 520×336 contro 401×328; «apply result» non trova la voce «Link...» nel menu contestuale) |
| `dark-theme.spec` | 4/7 (Format Cells, Find e backstage falliti) | 6/7: Format Cells (geometria e colori uguali, pixel 1.05 % su soglia 5 %) e Find and Replace (4.7 % su 5 %) passano; il backstage File appartiene alla tranche 5 |
| `context-tab-color.spec` | 4/7 | 6/7 (resta «Tab Color submenu pixels» 0.94 %, icone nostre; e il test di trascinamento della barra luminosità) |
| `context-tab-move-copy.spec` | 4/5 | 5/5 |
| `cell-styles-tiles.spec` | 2/3 | 3/3 (solo locator: «OK» del nostro lato nel `.gc-designer-dialog`) |
| `precision.spec` | 3/10 | 3/10: «dialog launchers…» chiede `aria-selected` sulla scheda di Format Cells, ma la prova unitaria `task121-keyboard` (misura sul riferimento: nessun `aria-selected`, la classe `selected` marca la scheda) lo vieta; non cambiato. Restano «Format Cells DOM and 0.5 % pixel gate» a **0.562 %** (soglia 0.5 %: ogni glifo della barra delle schede è rasterizzato con uno scarto di circa mezzo pixel, geometria uguale al decimo), il menu Conditional Formatting (due `.gc-designer-ribbon-dropdown[role=menu]`, tranche dei menu), undo/redo, Name Manager (`.gc-name-list`, `tr[role=option]`) e Data Validation (`.gc-custom-select`): markup del riferimento che la nostra tabella/lista non espone |
| `pivot-designer.spec` | 0/4 (le prove aspettavano `.gc-insert-pivot-dialog`) | 0/4 ma la prova 1 ora arriva al confronto geometrico: cornice «Create PivotTable» 338×258.66 uguale, resta una didascalia a 4 px contro tolleranza 2; le altre tre falliscono su pannello campi e schede contestuali (altre tranche) |
| `adaptive.spec` DPR 1 | 24/24 | 24/24 (DPR 2 invariato, 3/24) |
| `shell`, `home`, `formula-bar-t91`, `task150-iconsize`, `context-menu-placement`, `context-reopen`, `context-single`, `context-tag`, `context-tab-position`, `menus-dismiss`, `group-flyout`, `galleries` (tranche 1–2) | verdi | 47/47 verdi dopo il cambio di `controlHeight` |

### Scelte e deroghe (tranche 4)

- `controlHeight` 24 (misurato: campi, combo e spinner del riferimento) e `fontSizeLG` invariato a 16 (nessun dialogo lo usa più: titolo da `Modal.titleFontSize` 14.5, icone da costanti). Le larghezze compatte restano espresse in unità di `controlHeight` del consumer; nei dialoghi con cornice a dimensione fissa il CSS le sovrascrive con `width: 100% !important` (la cornice è già del riferimento).
- Il colore del pulsante primario dei dialoghi viaggia in `--designer-brand` (verde `#217346`, più chiaro `#60bd81` su superficie scura, hover al 90 %), scelto da `useDialogBrandStyle` dalla luminosità di `colorBgBase`: un consumer lo ridefinisce con la variabile, non con `colorPrimary` (che resta il blu delle icone).
- `.gc-dialog-surface` è il vecchio corpo (`.gc-designer-dialog` prima della tranche); le regole `.gc-dialog-template-body[data-template=…]` continuano a puntare al corpo.
- Padding e margine dei `fieldset` dei gruppi usano `!important` perché `TemplateGroupBox` li scrive inline dai token (`paddingSM`); la geometria del riferimento (10/5 px) non è esprimibile con un solo token.
- La barra della luminosità di «More Colors» passa a passi di 0.5 % (prima 0.01 %): il riferimento ha una barra di 160 livelli e la prova «spectrum and lightness» richiede che un clic a metà dia esattamente 50 %.
- La colorazione e le dimensioni delle regole portate dal CSS precedente alla migrazione usano ora le variabili di Ant Design (`--ant-color-bg-container`, `--ant-color-text`, `--ant-color-border`) invece di esadecimali chiari: senza questo la lista delle categorie restava bianca nel tema scuro (pixel 14.5 % → 1.05 %).
- Se Vite mostra un CSS vecchio dopo aver ricostruito il Designer (succede dopo un `git stash`), riavviare il server di sviluppo: i risultati di questa tranche sono stati misurati con un server riavviato.

### Differenze residue (tranche 4)

- **Format Cells, schede Border, Cell Button, Padding, Decoration, Mask**: la geometria assoluta del riferimento è stata ripristinata (classi `gc-bd-*`, `gc-format-label-*`, …) ma il markup migrato annida i gruppi in contenitori Flex con il proprio gap e fieldset con legenda in flusso: i gruppi si sovrappongono (per esempio i pulsanti piccoli di Border finiscono sotto l'anteprima). Non riallineate; la prova `format-cells-tabs` di geometria per Border e Fill resta fallita.
- **Format Cells, pixel**: la scheda Number a 1440×800 dà 0.77 % (soglia della prova `precision` 0.5 %): il testo ha geometria uguale al decimo di pixel ma ogni glifo della barra delle schede è rasterizzato con uno scarto di circa mezzo pixel (provati line-height 29/30/31 px: 30 è il migliore); il dialogo ha l'ombra su un pseudo-elemento come il riferimento per mantenere il testo sul percorso LCD.
- **Paste Special** (cornice «sheet», 520×336 contro 401×328) e le altre finestre `chrome: 'sheet'`: la cornice del Modal «sheet» non ha ancora titolo centrato né piede del riferimento (la finestra del riferimento è un `ui-dialog` diverso, non misurato).
- **Cornici a contenuto libero**: regole rapide di formattazione condizionale (419–681 px per tipo di regola), Nuova regola (5 varianti), impostazioni degli sparkline (298–578 px): hanno più dimensioni per modello, quindi non sono nella tabella; restano 514×155 / 458×636 contro il riferimento.
- **Dialoghi misurati solo come cornice**: Go To, Go To Special, Hyperlink, Protect Sheet, Zoom, Remove Duplicates, Goal Seek, Name Manager, Data Validation, Sort, Insert Function, Page Setup, Text to Columns, Cell Styles/Table Style, Chart: la dimensione esterna coincide, il contenuto interno no (esempi: Hyperlink etichette +4…+13 px, Protect Sheet voci +25…+195 px, Zoom voci a passo 30 invece di 24, Go To senza il riquadro vuoto della lista fino a questa tranche). Le regole di riga generiche dei dialoghi a cornice fissa (etichette da 80 px, righe a passo 28) sono pronte ma non sono state misurate dialogo per dialogo.
- **Anello di focus**: nessun anello di colore (come il riferimento); la navigazione da tastiera resta visibile solo dal bordo del campo.
- `context-dialogs.spec` «apply result»: non trova la voce «Link...» nel menu contestuale (menu, non dialogo); «Tab Color submenu pixels» 0.94 % (icone nostre, tranche 2); «More Colors updates while dragging» ottiene 255,15,15 invece di 255,0,0 (la barra a trascinamento da una posizione fuori dalla maniglia).

## Tranche 4b — interno dei dialoghi

Misure con gli stessi strumenti della tranche 4 (script in `.probe/gui/t4b/`: `pd.mjs` = differenza in pixel riferimento/nostro della cornice con pannello triplo, `leaves.mjs`/`dump3.mjs` = posizioni di testi e controlli relative alla cornice, `zoomcmp.mjs` = ritagli affiancati ingranditi, `survey.mjs` = riepilogo di molti dialoghi, `rules.mjs` = quale regola CSS imposta una proprietà). Tutto osservazione black-box del DOM in esecuzione e dei pixel; nessun file del riferimento aperto, nessun raster copiato (le icone nuove — griglia con cella evidenziata, gomma, frecce, lente, catena, riquadri di allineamento — sono disegni nostri in SVG/CSS).

### Cause trovate

- **Elenco categorie del tab Number tagliato**: `FormatOptionList` scrive `max-height: 240px` in linea sul `Listy` (10 × `controlHeight`) e la regola `.gc-format-flow .ant-listy { max-height: none }` non poteva batterla (la riga in linea vince). Ora `.gc-num-cat-list .ant-listy { max-height: none !important }`: tutte le 12 voci (da «General» a «Custom») stanno nel riquadro di 382 px come nel riferimento.
- **Gruppi sovrapposti nelle schede Border / Padding / Decoration / Cell Button / Mask**: il markup migrato annidava controlli dentro `fieldset` (con la legenda in flusso un figlio assoluto parte 14 px sotto il bordo) e dentro contenitori assoluti trasparenti che coprivano i controlli vicini (con effetto di **bloccare il clic**: i tre campi della scheda Padding non erano raggiungibili con il mouse). Ora ogni gruppo è un `fieldset` vuoto (solo bordo e legenda) e i controlli sono fratelli posizionati nello stesso sistema di coordinate (`at(left, top, w, h)` in `lib/dialogs/at.ts`); i contenitori intermedi sono `display: contents`.
- **Blocco CSS generico del refactoring** («Format Cells Border and Fill: wrap groups…», 74 righe: `display: flex; gap` su `.gc-bd-presets-area`, righe di stile con `min-height`…) in conflitto con la geometria assoluta: rimosso; Border e Fill tornano alla geometria misurata.
- **`.ant-flex:empty { display: none }`** nascondeva ogni campione colore disegnato come `Flex` vuoto (combo colore di Border / Font / Decoration): ora `display: block !important` sul campione.
- **Etichette 80 px**: la regola generica dei dialoghi a cornice fissa limitava ogni `.gc-dialog-label` a 80 px; Hyperlink (colonna etichette da 100 px) la supera con una regola più specifica.
- **Tabelle del tab Mask** (Pattern Example e Keyword List): erano elenchi filtrati dal testo del pattern; il riferimento mostra sempre le due tabelle complete (intestazione Name/Pattern e Keyword/Explanation, righe da 17 px, doppia riga per le voci lunghe). Ora `MaskTable` + dati in `mask-tab-data.ts` (testi trascritti dall'interfaccia in esecuzione; la risorsa `maskExamples.idCard` diventa «Id Card» come nel riferimento).

### Format Cells — prima / dopo (differenza in pixel della cornice 678×577 a 1440×800, DPR 1)

| Scheda | Prima | Dopo | Note |
|---|---|---|---|
| Number | 0.77 % (9 voci su 12 visibili) | 0.58 % | 12 voci visibili; focus senza anello sulla voce attiva |
| Alignment | 1.30 % | 1.33 % | invariata (scarti di 0.5 px già registrati) |
| Font | 3.14 % | 1.55 % | voci da 28 px a passo 30, «Strikethrough» a (7,272), gruppo Preview 346×96 |
| Border | 3.25 % | 1.97 % | gruppi Presets / Line / Radius / angoli ad arco / catena blu / icone di «Apply to» 16 px; testi entro 1 px (restano 2 px sulle etichette dei tre gruppi) |
| Fill | 4.44 % | 0.73 % | tavolozza a passo 18 (era 21), testo dei pulsanti a 3 px dal bordo |
| Cell Button | 1.34 % | 0.35 % (1.85 % con un pulsante aggiunto) | barra Add / Delete / ▲ / ▼ con icone nostre, riquadri 132×377 e 490×377, campi a 24 px |
| Padding | 4.55 % | 1.31 % | gruppo Label 286×383, riquadri di allineamento 26×29 con icona nostra, anteprima 270×160 |
| Decoration | 4.39 % | 1.68 % | tabella icone 620×204 con colonne 300/101/101/100 |
| Protection | 0.32 % | 0.30 % | invariata (la casella è alta 19 px come il contenitore del riferimento) |
| Mask | 7.18 % | 4.60 % | scarto residuo = testo delle due tabelle (il riferimento le disegna su canvas con un altro carattere) |

Controlli condivisi: la casella a 14×14 px con margine di 1 px dentro il controllo da 16 (prima disegnata a 16×16), segno più sottile; tutti i dialoghi senza anello di focus colorato sui pulsanti/combo (`.ant-btn:focus-visible`).

### Altri dialoghi (interni) — differenza in pixel della cornice e testi entro 2 px

| Dialogo | Prima (testi entro 2 px / pixel) | Dopo | Che cosa è cambiato |
|---|---|---|---|
| Data Validation (4 schede) | 8/14 / 2.35 % | 14/14 / 0.76 % | gruppo «Validation Criteria» a riga, Allow/Data 250×24 con Ignore Blank a (285,136.7), anello di focus tolto; schede Input Message / Error Alert con etichetta a riga e campi a 400×24, 406×156, 240×24, 250×24, 256×156; Highlight Style con righe da 24 px |
| Hyperlink | 4/17 / 7.21 % | 15/17 / 2.96 % | colonna etichette 100 px, campi 240×24, Reset 82×24; resta 3 px di scarto sul testo «Reset»; swatch con i colori del tema |
| Name Manager | 2/7 / 8.49 % | 7/7 / 1.46 % | barra pulsanti 102/70/60×26, filtro 150×24, tabella 582×242 con intestazione grigia di 30 px, riga verde e pulsante-filtro 18 px; intestazione sempre visibile |
| Insert Function | 3/498 / 7.31 % | 30/30 (tutte le etichette misurabili) / 2.48 % | ricerca 510×30 con lente, elenchi 250×272 con righe da 24 px a passo 26, firma e descrizione ai punti del riferimento |
| Go To | 5/6 / 3.02 % | 6/6 / 0.62 % | elenco 304×176 e campo a (14,258) |
| Zoom | 3/12 / 5.91 % | 11/12 / 2.60 % | gruppo a riga, radio a passo 24, campo Custom 75×24; resta il «%» a 9 px |
| Protect Sheet | 4/23 / 8.99 % | 23/23 / 4.13 % | riquadro 244×382 con i permessi a passo 20, caselle a x=24 |
| Sort | 3/15 / 4.10 % | 8/15 / 3.68 % | barra di pulsanti da 26 px con icone, tabella 760×284 con intestazione chiara; restano da riallineare le intestazioni e i combo delle righe (scarti fino a 25 px) |
| Goal Seek | 4/8 / 7.52 % | 8/8 / 3.36 % | colonna etichette 130 px, campi 180×24 e riquadro dei campi cella, riga separatrice |
| Remove Duplicates | 4/14 / 6.08 % | 13/14 / 3.04 % | riquadro dei pulsanti 480×38, elenco colonne con righe da 20 px; resta «Unselect All» a 7 px |
| Page Setup | frame 506×(458…559) / 7.03 % (Sheet) | frame 564×551.66 su ogni scheda; Page 1.08 %, Margins 1.55 %, Header/Footer 1.87 %, Sheet 1.97 % | cornice fissa e le quattro schede a coordinate assolute (gruppi a riga, riquadri dei campi intervallo 420×28, frecce degli spinner 19 px, anteprima dei margini 93×128) |
| Regole rapide CF (Greater/Less, Between, Equal To, Text, Date, Duplicate, Top/Bottom, Average) | 386×156…188 per ogni tipo / Between 10.62 %, Equal To 15.38 % | cornice per tipo (460.3, 681.4, 464.3, 419.3, 389.3, 442.3, 456.3, 388.8 × 155.7…158.7) / Between 1.04 %, Equal To 1.08 % | riga unica con campo intervallo 185×28, «and», «with» e combo 200×24 alle posizioni misurate; il campione di anteprima non c'è più (il riferimento non lo mostra) |
| CF Rules Manager | 5/9 / 5.01 % | 6/9 / 2.63 % | etichetta a (14,50), combo 150×24, barra 96/92.7/96.7/32/32×28, tabella 735×240 con intestazione a 21 px; scarto residuo di 6 px sui testi dei pulsanti (icone nostre) |
| Paste Special | 520×336, titolo a sinistra, piede in Ant Design / non misurabile | 401×328, titolo centrato 14 px, chiusura «×» 50×30, piede 40 px con pulsanti 26 px, radio a passo 19 / 4.76 % | cornice con bordo `#707070`, raggio 8 px e ombra `2px 2px 10px` |

### Prove Playwright (apps/designer-compare, `DESIGNER_URL=http://127.0.0.1:6111`, Chromium)

| Spec | Prima (inizio tranche 4b) | Dopo |
|---|---|---|
| `format-cells-tabs.spec` | 33/53 | **50/53**; restano «Cell Button dialog fields…», «Cell Button command click…» e «family + style + size write like the trial»: valori attesi in conflitto con comportamenti misurati sul riferimento e coperti da prove unitarie (vedi `gui-test-ledger.md`) |
| `precision.spec` «Format Cells DOM and 0.5 % pixel gate» | 0.562 % su 0.5 % | **0.405 %** (passa) |
| `precision.spec` Name Manager (2 prove) | locator vecchi | passano (classe di compatibilità `gc-name-list` sulla lista, voci del filtro come `[data-dialog-combo-options] [role=option]`) |
| `precision.spec` Data Validation | locator vecchi | arriva fino alla fine: l'ultima asserzione (`getDataValidator(1,1)` deve valere `null`, vale `undefined`) è comportamento del core, non un locator |
| `precision.spec` altre 4 | falliscono | invariate: «conditional-formatting DOM…» (due menu `.gc-designer-ribbon-dropdown[role=menu]`, tranche dei menu), «dialog launchers…» (chiede `aria-selected` sulla scheda: la prova `task121-keyboard`, misurata sul riferimento, lo vieta; lasciate entrambe), «undo and redo…» |
| `shell`, `home`, `formula-bar-t91`, `dialogs`, `context-tab-move-copy`, `cell-styles-tiles` | verdi | verdi (28/28 con le due prove di `precision` verdi) |
| `adaptive.spec` DPR 1 | 24/24 | 24/24 (DPR 2 invariato: 3/24 verdi) |
| `context-dialogs.spec` | 2/4 | 3/4: Paste Special ora ha la cornice 401×328; resta «apply result» che non trova «Link...» nel menu contestuale (menu, non dialogo) |

### Scelte e deroghe (tranche 4b)

- **Posizioni in linea (`at()`)**: i controlli delle schede Format Cells posizionate a pixel portano `style={at(left, top, w, h)}` invece di classi CSS per ciascuno: i numeri misurati stanno accanto al controllo che posizionano.
- **Cell Button**: il campo di testo «Image Src» resta nel DOM (un'origine digitata o incollata continua a funzionare) ma non è disegnato, perché il riferimento mostra solo «Select File».
- **Colore dei campioni «BackColor» / «Hover BackColor»** nella scheda Cell Button: bianco e `#d3d3d3` finché il valore è vuoto (solo visualizzazione).
- **Colori di Hyperlink**: `defaultPickerColor` legge `currentTheme().getColor('hyperlink' | 'followedHyperlink')` dall'API pubblica; il valore scritto resta vuoto (come prima) finché l'utente non sceglie.
- **Locator delle prove Playwright** (solo locator, nessuna soglia, tolleranza o valore atteso toccati): `pickCombo` in `helpers.ts` guida anche le combo Ant Design (`[role=combobox]` + `[data-dialog-combo-options] [role=option]`); `format-cells-tabs.spec` cerca il pulsante del colore (`button[role=combobox]`), la tavolozza (`.gc-num-palette`), lo stile del motivo (`.gc-fill-patstyle button[role=combobox]`, `[role=option]`) e le caselle di Protection (`.ant-checkbox`).

### Differenze residue (tranche 4b)

- **New Rule (Conditional Formatting), tutte le varianti**: non riallineata. Il riferimento ha cornici fisse diverse per variante (464×575.7 «Format all cells based on their values», 675×529.7 «Format only cells that contain», 430×529.7 le altre cinque); la nostra è a contenuto (458×443…636). Elenco dei tipi di regola con righe da 28 px a passo 30 e area «Edit the Rule Description» a griglia (etichette a x=20, campi a x=100 e 290): da rifare per ogni variante (`CfValueRuleEditor`, `CfStyleRuleEditor`).
- **Go To Special** (24 testi su 27 fuori di 2 px; passo irregolare di 14.85 px nel riferimento), **Text to Columns** (3 passi), **New Cell Style**, **Table Style**, **chart dialogs** (Insert/Change Chart, Move Chart), **sparkline dialogs** e gli altri dialoghi a contenuto libero: non riallineati in questa tranche (solo la cornice, già misurata nella tranche 4).
- **Sort**: barra e tabella a misura, ma intestazioni (`SortBy` / `SortOn` / `SortOrder`) e combo delle righe fino a 25 px fuori (colonne a larghezza uguale contro 281/231/231 del riferimento); **Insert Function**: i testi di descrizione delle funzioni sono i nostri; **Remove Duplicates**: «Unselect All» a 7 px.
- **Find / Replace**: testi entro 1 px già dalla tranche 4, la differenza in pixel (4.05 % / 5.84 %) non è stata analizzata in questa tranche.
- **Format Cells**: Mask 4.60 % per il carattere delle tabelle (canvas nel riferimento); Border 1.97 % (angolo superiore sinistro dei gruppi Border / Radius disegnato con la riga ottenuta da `::before`, icone di Presets/Inside disabilitato più scure, linee di esempio dello stile); Number 0.58 % nel confronto della cornice a 1440×800 (il gate di `precision.spec` a 1280×720 dà 0.405 %).
- **Icone**: le icone nuove (griglia con cella gialla, gomma, triangoli, lente, catena, riquadri di allineamento) sono disegni nostri approssimati; le icone della barra del Rules Manager e di Sort sono quelle già presenti.
- **Test non modificabili che restano rossi** (valori attesi in conflitto con la misura sul riferimento): tre in `format-cells-tabs.spec` (sopra), `precision.spec` «dialog launchers…» (`aria-selected`), `getDataValidator` `null`/`undefined`.

## Tranche 5 — backstage File, pannelli laterali, tooltip, gallerie inline di Shape Format

Misure sulla pagina `apps/designer-compare` (riferimento `?side=official`, il nostro `?side=ours`, 1440×800, DPR 1, Chromium), stesso gesto sui due iframe; script in `.probe/gui/t5/` (`bscmp.mjs`: posizione di ogni testo con `Range`, campi e riquadri del backstage per pagina; `pcmp.mjs` / `pdom.mjs` / `cpdom.mjs` / `pvdom.mjs`: pannelli; `shp.mjs`, `shpstate.mjs`, `galbeh.mjs`, `galend.mjs`: scheda Shape Format; `titlesall.mjs`: attributi `title`), immagini affiancate `sbs-*.png` nella stessa cartella. Nessun file del riferimento è stato aperto e nessun raster copiato: le miniature e le icone nuove sono disegni nostri (SVG, canvas, CSS).

### Cause trovate

- **Tooltip**: il riferimento non disegna alcun popup: ogni controllo (pulsanti del ribbon, galleria, barra di stato) porta l'attributo nativo `title` (48 elementi sulla scheda Home, nessun nodo DOM «tooltip», nemmeno dopo 1,5 s di permanenza). Ritardo, dimensione, carattere, colori e posizione sono quindi quelli del sistema. Il Designer usava il `Tooltip` di Ant Design (popup scuro, zero attributi `title`: le prove `[title=…]` non trovavano nulla). Ora `lib/native-tooltip.tsx` espone un `Tooltip` con la stessa firma che mette il titolo nell'attributo `title` del controllo (un controllo che ha già il proprio `title` lo conserva); i 28 file che usavano `Tooltip` di antd lo importano da lì. Tolti i suggerimenti che il riferimento non ha (caselle combinate del ribbon, pulsanti × ✓ fx della barra formula, pulsante di compressione del ribbon).
- **Scheda Shape Format**: la scheda mostrava 7 tile e un pulsante «Shapes» a discesa al posto delle due gallerie inline del riferimento; i comandi Bring Forward / Send Backward si limitavano ad aprire il menu (nel riferimento sono pulsanti «split» che eseguono l'azione); «Alt Text», «Align» e «Size» restavano disabilitati con un grafico selezionato perché lo stato guardava solo `hasSelectedShapes()` (le forme), non i grafici; Bring Forward / Send Backward erano abilitati anche con una sola forma sul foglio (nel riferimento servono almeno due).
- **Backstage**: il markup migrato era un `Menu` verticale di antd (voci da 26 px, pulsante «← Back» con testo, titolo h2 da 26 px grassetto, flag con `gap="small"`, azioni 152×30); mancavano i ganci del riferimento (`gc-designer-fileMenuButton` sul pulsante File, `back-button-container`, `gc-designer-new-template`, `gc-designer-file-menu-new-title`), quindi `file.spec` non trovava neppure il pulsante File.
- **Pannelli**: titoli da 14 px invece di 16, riempimento 12 invece di 10, sfondo bianco invece del grigio `#f5f5f5`, pulsante di chiusura 24×24 nel posto sbagliato, pannello campi pivot a 314 invece di 315 px con l'host più alto del contenitore (20 px di scarto verticale a 720 px di altezza), menu chevron dei campi pivot a voci da 26 px con testo a x 8.

### Scheda Shape Format (forma o grafico selezionato)

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Gruppo Insert Shapes | 8,39 249×100 | 8,39 133×100 («Shapes» + Change Shape) | 8,39 249×100 |
| Galleria forme inline | 150×66 (bordo 1 px, 4 px), tile 24×30 (linee, glifo 16) e 28×30 (glifo 20) a flusso, 3 pulsanti 15×22 (su, giù, mostra tutto) a x 160 | assente | stesse coordinate; scorre di 66 px a clic (1110 → 1044 → … → 846 come il riferimento), fine corsa a 1044 |
| Gruppo Shape Styles | 257,39 455×100, galleria 430×66 con tile 60×66 (bordo bianco 6 px, campione 44×45 raggio 8) | 141,39 445×100, 7 tile 60×50, spinner 20×30 | 257,39 455×100, 21 tile in 3 righe da 7, una riga visibile, corsa massima 132 px (come il riferimento) |
| Pulsante «mostra tutto» / popup «Theme Styles» | popup a 259,43: titolo 12 px 700, lista 420×198, tile a (264,68.3) | popup con 7 tile da 42 px | popup ancorato all'angolo della galleria, tile ai pixel del riferimento (campione a 272,79.8) |
| Stile applicato | riga 1: riempimento bianco, linea del colore; riga 2: riempimento del colore, linea più scura; riga 3: riempimento del colore, linea bianca | un solo set di 7 stili | 21 comandi `shapeStyle1…21` con i colori misurati |
| Gruppo Size | 1112.5,44 52×74, senza titolo (gruppo compresso) | 1111.5 con titolo «Size» e larghezza 63 | 1111.5,44.3 52×74, titolo nascosto, larghezza 55 |
| Alt Text | una riga | due righe («Alt / Text»: arrotondamento a 1/64 px) | una riga |
| Stato con un grafico selezionato | Alt Text, Align, Size, Selection Pane, Format Pane abilitati; Change Shape, Rotate, Group, Bring/Send disabilitati | tutti disabilitati salvo Selection/Format Pane | identico; Alt Text apre il dialogo del testo alternativo del grafico, Size e Align aprono i loro menu (come nel riferimento le voci Align Left … Distribute restano disabilitate per un grafico, Snap to Grid / Shape abilitate) |
| Stato con una forma | Group, Bring Forward, Send Backward disabilitati | Bring/Send abilitati | disabilitati; con 3 forme e una selezionata abilitati, Group richiede 2 forme selezionate |
| Bring Forward / Send Backward | pulsanti split: il clic sull'icona esegue l'azione | apriva il menu | eseguono l'azione (`shape-format.spec` ora passa) |

### Backstage File — prima / dopo (testi entro 1 px dal riferimento in tutte le pagine tranne dove indicato)

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Colonna di navigazione | 180 px, sfondo `#f5f5f5`, bordo destro 1 px | 180 px bianca, riempimento 12 | 180 px `#f5f5f5` |
| Pulsante indietro | cerchio 40×40 a (15,5), bordo nero 2 px, freccia, nessun testo | pulsante 155×24 «← Back» a (12,12) | cerchio 40×40 a (15,5), freccia disegnata in CSS, `aria-label` «Back» invariato |
| Voci | 170×40 a x 5, 14 px, testo a x 25, selezionata `#e0e0e0` | 154×26 a x 12, 12 px, selezionata testo blu su `#ebebeb` | 170×40, 14 px, `#e0e0e0` |
| Separatori | linea 1 px `#d1d1d1` larga 146 a x 17, blocco da 12,7 px | divisore antd da 1 px largo 154 | identici |
| Titolo pagina | 36 px/400 a (230,50) | 26 px/600 a (204,45.6) | 36 px/400 a (230,50) |
| Intestazione di sezione | 22 px/400 verde `#217346` a (280,112) | 16 px/600 nero a (204,129.8) | identica |
| Flag (Open, Save, Import, Export) | passo 20 px, 20 px tra i gruppi, casella 16 px con segno, etichetta 12 px a +21,3, intermedio = quadrato grigio | passo 26 px, caselle blu piene | passo 20, gruppi come il riferimento, casella 14×14 in 16 con segno scuro |
| Azione grande | 122×122, icona 30, didascalia 12 px | pulsante 152×30, 14 px | 122×122 |
| Save | campo 180×24 a (280,393) con «.sjs» fuori a x 465, pulsante 72×32 | campo con suffisso interno, pulsante 152×30 | come il riferimento |
| Import / Export | elenco formati 300×50 per voce (riga vuota disabilitata al posto del formato non disponibile), impostazioni a x 580 | radio in colonna | stesse coordinate |
| New | miniatura 200×150 (immagine) con «Blank» 12 px/600 a (230,266) | pulsante «Blank» con icona | miniatura disegnata da noi (SVG) a (230,116), didascalia identica |
| Info | righe da 28 px (didascalia 100 px, campo 162×24 con bordo solo al passaggio), intestazioni 16 px | colonna di campi con didascalia sopra | righe, intestazioni e colori dei segnaposto come il riferimento |
| Print | titolo 40 px/300 a (220,25), pulsante 80×86, «Settings» 20 px verde, 5 riquadri 232×45 (icona 30, testo 12/10 px, freccia), pagine 60×24, anteprima a destra con bordo a 572,8 e barra pagine da 32 px | titolo 26 px, pulsante 152×30, riquadri a larghezza piena, anteprima centrata con padding 24 | stesse coordinate (anteprima: pagina alta come l'area, 11 px d'aria in alto) |

La differenza di pixel di `file.spec` (maschere dello spec: miniatura, icone) sta sotto la soglia dello 0,5 %.

### Pannelli laterali

| Elemento | Riferimento | Prima | Dopo |
|---|---|---|---|
| Selection Pane: sfondo, titolo | `#f5f5f5`, «Selection» 16 px/600 a (1135,191) | bianco, 14 px a (1138,193) | `#f5f5f5`, 16 px/600 a (1135,191) |
| Selection Pane: chiusura | 26×26 a (1398,189) | 24×24 a (1404,191) | 26×26 a (1398,189) |
| Selection Pane: pulsanti | Show All 80×26 a (1135,219), Hide All 80×26 a (1220,219), △ ▽ 20×26 a 1384 / 1409, 14 px | 56×24 / 51×24 / 19×24, 12 px | stesse coordinate (classi `gc-tab-selection-pane-show/-hide/-up/-down` ripristinate) |
| Selection Pane: righe | 27 px, nome 14 px a x 1161, occhio 16×16 a x 1398 | 24 px, nome 12 px centrato a x 1250, occhio 24×24 | 27 px, nome a x 1161, occhio a 1398 |
| Threaded Comments | titolo 16 px, «New» 75×30 (13,33 px, bordo `#cbcbcb`, raggio 2), avatar verde 24 px, nome 14 px | titolo 14 px, «New» 58×24, avatar grigio 22 px | come il riferimento (struttura delle risposte in linea: vedi differenze) |
| Format Shape (forma selezionata) | sfondo `#f5f5f5`, titolo 16 px a (1135,189) | bianco, 12 px | sfondo e titolo come il riferimento (struttura: vedi differenze) |
| Campi pivot: pannello | 315 px, host alto quanto il contenitore | 314 px, host 20 px più alto (scarto verticale di 20 px a 720 px) | 315 px, host dentro il contenitore |
| Campi pivot: menu chevron | 173,7×244, righe da 24 px, testo a x 27,5, `#444` / `#b1b1b1`, separatori 1 px | 142×266, righe da 26 px, testo a x 8 | 174×243, righe a ±1 px, stessi colori |
| Palette comandi | voci `gc-command-palette-list-item` (nessuna classe sui titoli di gruppo per questo selettore) | classe assente sulle voci | classe ripristinata sulle voci (elenco e larghezza coincidono) |

### Verifiche eseguite (Chromium, `DESIGNER_URL=http://127.0.0.1:6111`)

Vedi la sezione «Esito delle prove Playwright» in fondo a questa tranche.

### Scelte e deroghe (tranche 5)

- **Tooltip nativi**: scelta registrata. Il riferimento non ha un tooltip disegnato, quindi ogni misura di dimensione, colore, ritardo non è osservabile nel DOM; la parità si ottiene con lo stesso meccanismo (`title`). Chi voleva il popup di antd per una personalizzazione non lo ha più; le prove unitarie non lo asserivano.
- **Stile del tema ancora per token, geometria fissata al riferimento**: i riempimenti dei pannelli e del backstage restano in `style` inline per token (`paddingSM`, `paddingLG`, `colorBgContainer`, …) perché le prove di tema (`backstage-theme`, `dock-theme`) li asseriscono; la geometria del tema di default è imposta da regole CSS con `!important` (colonna di navigazione, contenuto, area anteprima, pannelli dock). Conseguenza: un consumer che cambia `paddingSM` / `paddingLG` non sposta più la geometria di questi pannelli (cambiano ancora colori, font e bordi).
- **Galleria forme**: l'elenco è piatto (connettori da 24 px e forme da 28 px nelle stesse righe, come il riferimento) costruito da `shapeGalleryGroups`; il clic arma lo strumento di disegno (`drawTool`) come il menu «Shapes» della scheda Insert. «Mostra tutto» riusa il popup `ShapeGalleryMenu`.
- **Stili rapidi**: `shapeStyle1…7` cambiano effetto (riga 1: riempimento bianco e linea del colore, come misurato nel riferimento; prima riempimento del colore); `shapeStyle8…21` sono nuovi (stessi nomi di comando con numeri successivi, la loro didascalia riusa quella della prima riga con il numero).
- **Locator delle prove Playwright** (solo locator o flusso allineato al comportamento del riferimento, nessuna soglia/tolleranza/valore atteso toccato): `context-dialogs.spec` (sulla cella con un link il menu mostra «Edit Hyperlink…» al posto di «Link…», come il riferimento: il secondo passaggio cerca la voce giusta), `file.spec` (le voci di navigazione e lo stato selezionato di antd; il modale «modificato, salvare?» del riferimento si risponde «No»), `shape-format.spec` (i campi Altezza/Larghezza sono `.ant-input-number-input`), `comments.spec` (le schede del ribbon sono `.ant-tabs-tab`), `pivot-designer.spec` (schede e scheda attiva come `.ant-tabs-tab`; le didascalie del menu chevron si misurano sulla foglia di testo come nel ramo del riferimento).
- Il blocco «GUI parity, tranche 5» di `lib/styles.css` è aggiunto in coda (nessun riformattamento).

### Differenze residue (tranche 5)

- **Slicer**: con `@mescius/spread-sheets-slicers` caricato prima del Designer nella pagina di confronto, `sheet.slicers.add` esiste e lo slicer si seleziona, ma il Designer del riferimento non mostra alcuna scheda «Slicer» (la configurazione dichiara `slicerDesign` e `timelineDesign`, ma selezionando lo slicer il Designer lancia un `TypeError` interno «Right-hand side of 'instanceof' is not an object» e la scheda non compare). Il riferimento in questa harness non ha quindi una scheda Slicer da confrontare; **il nostro Designer non ha le schede contestuali `slicerDesign`, `timelineDesign`, `pictureDesign`, `pictureShapeDesign`, `barcodeDesignId`** (sono nella configurazione del riferimento): manca anche il comando. Da fare in una traccia di funzionalità, non di parità visiva.
- **Page Layout «Background»**: la didascalia non è tagliata né a 1440, 1280, 1024 px né a DPR 1,25 / 1,5 / 2 (testo e riquadro identici al decimo di pixel nei due lati); non riprodotto il «Backgrounc» segnalato.
- **Pannello Threaded Comments**: il riferimento usa il componente `sjs-threaded-comment` (risposte annidate, campo «@mention or reply», scheda attiva con bordo viola, data `12/5/2026 16:49:27`); il nostro mostra la prima risposta con «See more comments» e la data «4:49 PM». Cornice, titolo, pulsante «New» e colori sono allineati, la struttura delle schede no.
- **Format Shape**: la struttura del riferimento è un albero a sezioni richiudibili (Fill / Line con pulsanti di opzione, combo colore, scheda a icone); il nostro è un elenco di proprietà. Solo cornice e titolo sono allineati.
- **Pannello Formula Editor**: nella pagina di confronto il riferimento non apre alcun pannello (`panels.spec` lo conosce come `test.fixme`): niente da misurare.
- **Campi pivot**: l'altezza dell'elenco campi e delle quattro aree a 800 px di altezza non coincide con il riferimento (elenco più alto di ~38 px; aree da 65 px contro 85) perché il pannello è quello del core (`PivotPanel`); a 720 px la prova `pivot-designer` (voce 2) passa. Le icone dei titoli delle aree sono di linee, nel riferimento piene.
- **Anteprima di stampa**: manca il pulsante «Zoom to page» (20×20 a destra della barra pagine); il riferimento ha anche un campo password nell'esportazione Excel che non c'è (la nostra esportazione non cifra: non si mostra un campo che non fa nulla); icone del backstage e dei riquadri di stampa sono disegni nostri; «Print Active Sheets» e le altre due righe hanno testo a ±1 px.
- **Menu Size della scheda Shape Format**: contiene ancora la casella «Lock aspect ratio» (comportamento coperto da prova unitaria) che il riferimento non ha: 158,7×134 contro 175×81.
- **Connettori della galleria forme**: le frecce e le curve dei connettori sono disegnate da `shapePainter` (il disegno già usato dal menu Insert): senza punte di freccia a 16 px.
- **Stile delle tile con un grafico selezionato**: nel riferimento sono abilitate, da noi no (applicare uno stile a un grafico non ha equivalente nel nostro modello).
- **Barra di stato**: i tre `title` «Zoom» della traccia e del cursore non sono riprodotti.
- Prove Playwright ancora rosse: vedi «Esito delle prove Playwright».

### Esito delle prove Playwright (tranche 5, Chromium, `DESIGNER_URL=http://127.0.0.1:6111`, un file alla volta)

| Spec | Esito | Note |
|---|---|---|
| `shell`, `home`, `formula-bar-t91` (tranche 1) | 2/2, 4/4, 2/2 | invariati |
| `context-menu-placement`, `context-reopen`, `context-single`, `context-tag`, `context-tab-position`, `menus-dismiss`, `group-flyout`, `galleries` (tranche 2) | 2/2, 3/3, 16/16, 2/2, 4/4, 4/4, 5/5, 2/2 | invariati |
| `file` | 4/4 | layout e pixel della backstage entro la soglia 0,5 % (maschere dello spec), New / Save / Open |
| `panels` | 6/6 (1 `fixme`) | Selection Pane, Command Palette, Focus Cell, Zoom to Selection, password |
| `shape-format` | 1/1 | selezione, titoli dei controlli, rotazione, ordine Z, dimensione |
| `context-dialogs` | 4/4 | erano 3/4: «apply result» (voce «Edit Hyperlink…» sulla cella con link) |
| `comments` | 3/4 | resta «classic comments»: `comment.commentState()` vale 2 dopo il clic fuori, il riferimento 3 (modello del core, non della GUI) |
| `pivot-designer` | 1/4 | voce 2 (pannello campi, aree, trascinamento, menu chevron) passa; voce 1: le etichette del dialogo «Create PivotTable» sono 4 px più a destra (dialogo, tranche 4); voce 3: la didascalia «Change Data Source» del gruppo Data è su due righe nel riferimento, su una nel nostro; voce 4: la prova pilota un `<select>` nativo (`selectOption`) dove il dialogo usa il `Select` di antd |
| `task112-dpr`, `task112-shortcuts`, `task112-wheel`, `task112-excel-clipboard` | 3/3, 13/13, 4/4, 3/3 | invariati |

Test unitari: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 1493/1493 (213 file: 2 file e 7 prove nuove in questa tranche), `designer-react` 11/11, `designer-resources-it` 126/126; `npm run typecheck -w @opensheets/spread-sheets-designer` e `npm run lint` puliti.

## Tranche 6 — dialoghi rimasti, controlli pivot, ripasso finale

Misure sulla pagina `apps/designer-compare` (riferimento `?side=official`, il nostro `?side=ours`, 1440×800, DPR 1, Chromium), stesso gesto sui due iframe; script in `.probe/gui/t6/` e `.probe/gui/t4/` (`rcmp.mjs`: cornice, posizione di ogni testo con `Range` e rettangolo di ogni controllo **relativi alla cornice** — così il confronto regge anche quando il riferimento non ricentra il dialogo; `refdump.mjs`, `dump3.mjs`: albero con rettangoli e stili; `pdiff.mjs`: differenza di pixel; `sweep.sh`: ripasso di tutte le prove; `tour.mjs`: giro di schermate affiancate in `.probe/gui/t6/tour/`). Nessun file del riferimento è stato aperto e nessun raster copiato.

### Strategia comune dei dialoghi a griglia fissa

Il riferimento posiziona questi dialoghi su una cornice di dimensione fissa. Il corpo del dialogo ha ora `padding: 0` e un antenato posizionato; i contenitori intermedi del markup (`Flex`, fieldset, `.gc-cf-editor`, …) sono `display: contents` e ogni controllo ha le coordinate del riferimento (cornice meno l'origine del corpo, 1×35 px). I numeri stanno in blocchi di `lib/styles.css` marcati `/* >>> t6-… */` (nuovi blocchi in coda, nessun riformattamento). Dove l'elemento del riferimento ha uno stile inline (es. testi con `display: block; line-height: 1.5`) la regola usa `!important`.

### New Formatting Rule (tutte le varianti)

| Variante | Cornice riferimento | Prima | Dopo | Testi / controlli |
|---|---|---|---|---|
| Format all cells… / 2-Color Scale | 464×575.66 | 458×(443…636), a contenuto | 464×575.66 | 23/23 testi a 0 px, combo e campi alle coordinate del riferimento |
| 3-Color Scale | 650×575.66 | idem | 650×575.66 | idem (colonna MidPoint, barra anteprima 530 px) |
| Data Bar | 650×700.66 | idem | 650×700.66 | Show Bar Only, tipo e valore di Minimum/Maximum, «Bar Appearance:» con Fill e Color a 0 px; **mancano** Border/Color del bordo, «Negative value and Axis…», «Bar Direction:» e l'anteprima (il modello non ha quelle opzioni) |
| Icon Sets | 670×609.66 | idem | 670×609.66 | etichetta e combo «Icon style:», «Show Icon Only» a 0 px; **mancano** la tabella delle soglie, «Reverse Icon Order» |
| Sparkline | 575×766.72 | idem | 575×766.72 | solo tipo e colore; mancano le impostazioni complete dello sparkline (Data, DataOrientation, DateAxis…) |
| Format only cells that contain | 675×529.66 | 458×… | 675×529.66 | 18/18 testi a 0 px (combo 140/160, due campi intervallo 140×25, «and», anteprima 202×42, «Format…» 80×26) |
| Top/bottom, average, unique/duplicate, formula, state | 430×529.66 | 458×… | 430×529.66 | tutti i testi a 0 px; l'elenco dei tipi (28 px a passo 30, riquadro 647/402×228), la riga separatrice e l'anteprima ai pixel del riferimento |

Altre correzioni: testo del titolo del tipo («Format cells that rank in the:», «Format all:», …), «Top»/«Bottom», «row»/«column», stato predefinito «hover», `►` nello stesso nodo di testo dell'etichetta, campioni colore delle combo (`.ant-flex:empty` li nascondeva), spinner con frecce da 19×11.5. Lo stile di Data Bar parte da «Automatic» (come il comando che applica la regola).
Non riprodotto: dopo un cambio di tipo/stile il riferimento **non ricentra** il dialogo (resta dov'era e cresce a destra/in basso); il nostro dialogo è centrato da Ant Design a ogni dimensione.

### Go To Special, Sort, Text to Columns, Find/Replace, New Cell Style, New Table Style, grafici, sparkline, Create PivotTable

| Dialogo | Prima | Dopo |
|---|---|---|
| Go To Special | 24/27 testi fuori di 2 px, elenco scorrevole 355 px | 27/27 testi a 0 px (passo irregolare 14.83 px riprodotto, radio e caselle a 0–1 px, disabilitati a opacità 0.6) |
| Sort | intestazioni e righe a larghezza uguale, fino a 25 px di scarto | colonne 281/231/231 + striscia da 16 px, intestazione 21 px, righe da 31 px, combo 180/210/207 a 0–1.5 px; resta «Q1»: il riferimento preseleziona la prima colonna, il nostro modello no |
| Text to Columns | cornice 548×524.7 fissa su tutti i passi, 10–14 testi fuori | cornice per passo (524.66 / 516.66 / 524.66); passo 1: 7/9 testi a 0 px, passo 2: 16/16, passo 3: 14/17 (resta «Next >» abilitato nel colore del testo e l'anteprima a canvas) |
| New Cell Style | «Format…» nel piede, riga 24 px | riga 25 px con etichetta da 70 px, campo 190×24, «Format…» 80×26 nel corpo: 5/5 testi a 0 px |
| New Table Style | elenco a righe bordate, anteprima 96×72 | 21/21 testi a 0 px, elenco 394×208 a righe da 24 px, pulsanti 70×26, anteprima 121×101 |
| Insert Chart | elenco da 47 px, 7 voci visibili | 17/17 testi a 0 px, elenco da 28 px a passo 30, divisore verticale, anteprime 202×126 a passo 212 |
| Move Chart | testi fino a 56 px fuori | colonne icone / radio / controlli come il riferimento (6/7 testi a 0 px) |
| Create Sparklines | campo 201×24 con pulsante a parte | 8/8 testi a 0 px, campo intervallo 185×28 con pulsante dentro |
| Create PivotTable | etichette 4 px a destra, flusso | 7/7 testi a 0 px (cornice 338×258.66) |
| Find / Replace | pixel 4.05 % / 5.84 %, **dialogo in fondo alla pagina (y 595)** | pixel 0.43 % / 1.03 %, campo 2 px più in basso, centrato (466, 297.67) |

Causa del difetto di Find/Replace: la regola di cornice non modale della tranche 4 dava `position: relative` al posto di `fixed`, per cui il dialogo cadeva in coda al flusso dell'host.

### Voci della supervisione (dopo la tranche 5)

- **pivot-designer**: voce 1 (etichette di Create PivotTable) e voce 3 (didascalia «Change Data / Source» su due righe; poi la galleria PivotTable Styles: intestazioni da 21.6 px, tile 69×57 a passo 59, popup fino a 576 px: tutte le tile a 0 px) ora passano; voce 4: l'interazione guida la nostra combo (`Select` di Ant Design) fino alla stessa voce «% of Grand Total» (solo flusso, vedi `gui-test-ledger.md`); il «Format Cells» impilato dal pannello è un `Modal` di Ant Design che non portava le classi di cornice dei dialoghi (ora le porta). La prova si ferma poi sulla larghezza di «Field Settings» (402 contro 374 del riferimento): i modelli `pivotFieldSettingsDialogTemplate` / `pivotValueFieldSettingsDialogTemplate` non hanno una cornice fissa. Non allineata.
- **comments «classic comments»**: `commentState()` vale 2, il riferimento 3, dopo il clic fuori. Verifica: tra il commit 549e7fa2 e HEAD **nessun file del core** (`git diff 549e7fa2..HEAD -- packages/spread-sheets` vuoto) né i file del Designer che inserisce e conferma un commento (`designer-commands/comments.ts`, `commands/registry/context-commands.ts`, `designer-events/comment-history.ts`) sono cambiati: non è una regressione di questo ramo. Il valore lo imposta il core (`comment-ui-pointer.ts`) alla chiusura dell'editor. Resta da decidere nella traccia core.
- **Shape Format, stili rapidi con un grafico**: ora abilitati e applicano al grafico `backColor` e colore del bordo del riferimento (misurato: dopo lo stile 2 il riferimento ha `backColor rgb(255,255,255)`, `color rgb(0,0,0)`, bordo `rgb(68,114,196)`); il nostro `chartArea().color` resta «text 1 35» perché il core non memorizza `color` dell'area del grafico (`chart-area-style.ts` lo ignora e lo restituisce fisso): traccia core.
- **Anteprima di stampa «Zoom to page»**: non aggiunto. La nostra anteprima non ha uno stato di zoom (la pagina è sempre adattata all'area); il pulsante del riferimento alterna adattamento e dimensione reale, quindi richiede un comportamento nuovo, non solo il bottone.

### Test unitari (tranche 6)

`npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` 1493/1493 (213 file); `designer-react` 11/11; `designer-resources-it` 126/126 (nuove chiavi `ruleCaption*`, `ruleRank*`, `ruleScope*`, `showBarOnly`, `barAppearance`, `solidFill`, `gradientFill`, `colorNoColon` anche in italiano); `npm run typecheck -w @opensheets/spread-sheets-designer` e `npm run lint` puliti.
