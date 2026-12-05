# Fixture dei test

File SSJSON prodotti dall'API pubblica `Workbook.toJSON()` del componente di riferimento 19.2.5, eseguito in Chromium come riferimento black-box.

## Rigenerare le fixture

Dalla root, dopo aver compilato il core:

```bash
UPDATE_REFERENCE=1 pnpm --filter @sheetsmith/compare test:visual m1-fixtures
```

Lo scenario è in `apps/compare/src/scenarios/m1.ts`. I tre file vanno rigenerati insieme: gli ID degli utenti Guest cambiano a ogni esecuzione.

| File | Contenuto |
| --- | --- |
| `official-blank.json` | Workbook iniziale |
| `official-model.json` | Scenario M1 |
| `official-formulas.json` | Scenario con formula valutata e nota |

Il replay indipendente carica il workbook iniziale per conservare i metadati, poi esegue lo scenario separatamente.
I test Node elencano ogni differenza JSON e richiedono zero differenze nei round-trip e nel replay. Il calcolo delle formule non fa parte di M1: i risultati in cache importati devono sopravvivere alla serializzazione. Playwright verifica anche la tabella dei formati Excel.

## f17-sample-regular.ttf / f17-sample-bold.ttf

Due font TrueType generati con fontTools per i test dei font incorporati nel PDF (nessun font di terze parti).
Contengono 15 glifi rettangolari: lettere, cifre, `?`, `.`, `-`, `é ö`, `Σ Ω` e `U+1F600` (tabelle cmap 4 e 12).
La variante bold aggiunge 60/1000 em alla larghezza di ciascun glifo per verificare selezione e metrica.
unitsPerEm 1000, hhea 800/-200, OS/2 capHeight 700; nomi PostScript `OpenSheetsF17` / `OpenSheetsF17-Bold`, famiglia `OpenSheets F17`.

```bash
.probe/pdfvenv/bin/python .probe/f17/make-font.py   # pip install fonttools
```

## f17-sample-composite.ttf

Terzo font TrueType generato per i test di subsetting PDF. ID: .notdef 0, A 1, grave 2, acute 3, bar 4 (nessun code point, raggiungibile solo come componente), Agrave 5 = composite(A, acute), Acaron 6 = composite(Agrave, bar).
Disegnare soltanto Ȁ/U+1E00 verifica la chiusura transitiva dei compositi, il componente senza mapping Unicode e lo slot vuoto del grave non referenziato.
Advance rispettivamente 600/300/300/250/600/600 per 1000 em, unitsPerEm 1000, hhea 800/-200, OS/2 capHeight 700; PostScript `OpenSheetsF17-Composite`, famiglia `OpenSheets F17 C`.

```bash
.probe/pdfvenv/bin/python .probe/f22/make-composite-font.py   # pip install fonttools
```

Gli script sono in `.probe/`; nel repository sono salvati solo i font generati.
