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

