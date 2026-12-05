# Registro GUI — Designer

## Tranche 1 — preset di default, shell e navigazione del ribbon

**Perimetro:** miglioramento autonomo di densità, spaziatura e leggibilità. La parità pixel per pixel con altre interfacce non è un criterio adottato per questa modifica.

- Preset Ant Design interno, non esportato. Precedenza invariata: tema esplicito del wrapper React, tema imperativo, preset. Nessun cambiamento a workbook, API o tema storico.
- Il preset usa un accento blu (`#285b9a`), superficie blu-grigia (`#eef2f7`), controlli ordinari di 28 px e voci Menu di 30 px. Font Ant Design mantenuto per evitare regressioni di larghezza nei controlli.
- Schede con padding orizzontale di 12 px e separazione del pannello comandi. Il campo dimensione carattere conserva larghezza sufficiente anche quando si riduce l'altezza dei controlli.
- Rimandati alle tranche dedicate: caption dei pulsanti/gruppi, composizione delle opzioni di incolla, barra formula, stato, zoom e dialoghi.
- Spec di parità esistenti non modificate; misure autonome prima/dopo nel browser a 1440 × 800, DPR 1, sulla pagina `ours`. Artefatti: `.probe/gui/01-theme/`.

### Misure autonome (px)

| Elemento | Prima (x, y, larghezza, altezza) | Dopo (x, y, larghezza, altezza) |
|---|---:|---:|
| File | 8.0, 7.0, 54.6, 32.0 | 8.0, 9.0, 48.6, 28.0 |
| Home | 62.6, 4.0, 37.4, 38.0 | 56.6, 4.0, 61.4, 38.0 |
| Insert | 107.9, 4.0, 35.0, 38.0 | 125.9, 4.0, 59.0, 38.0 |
| Page Layout | 150.9, 4.0, 78.6, 38.0 | 192.9, 4.0, 102.6, 38.0 |
| Formulas | 237.6, 4.0, 58.4, 38.0 | 303.6, 4.0, 82.4, 38.0 |
| Data | 303.9, 4.0, 29.6, 38.0 | 393.9, 4.0, 53.6, 38.0 |
| Review | 341.5, 4.0, 45.9, 38.0 | 455.5, 4.0, 69.9, 38.0 |
| View | 395.4, 4.0, 30.1, 38.0 | 533.4, 4.0, 54.1, 38.0 |
| Settings | 433.5, 4.0, 50.6, 38.0 | 595.5, 4.0, 74.6, 38.0 |
| Ribbon | 0, 0, 1440, 142 | 0, 0, 1440, 150 |

- Tab: padding laterale 0 → 12 px; font 14 px, line-height 22 px invariati.
- Shell: sfondo `#f5f5f5` → `#eef2f7`.
- Verifica isolata dei token Menu (preset vs tema Ant Design esplicito nella stessa build): altezza voce Cut/Copy 40 → 30 px, margine verticale 4 → 2 px; larghezza contenitore 222.2 → 214.2 px. Altezza del contenitore 590 px invariata perché limitata dal viewport. La composizione del menu resta fuori da questa tranche.
- Screenshot prima/dopo affiancati: `.probe/gui/01-theme/before-after.png`.

### Verifiche

- Build Designer e typecheck: OK.
- Lint generale e lint dei file finali: OK.
- Vitest Designer: esecuzione completa 1466/1467 (solo timeout a 5000 ms in `data-dialog-controls.test.ts`); ripetizione isolata senza modifiche alle asserzioni o ai timeout, 8/8 OK. Tutti i test risultano passati considerando il retry.
- Vitest wrapper React: 11/11 OK; risorse EN: 3/3 OK; risorse IT: 126/126 OK.
- Playwright Chromium: `task120-console-clean.spec.ts`, 1/1 OK.
- Nessuna spec modificata. I gate di equivalenza pixel/geometrica non sono stati eseguiti perché il risultato è intenzionalmente visivamente distinto.
- Server Vite avviato solo su 6111 e arrestato (verificato che la porta non risponde).

**Stato:** miglioria autonoma della tranche 1 verificata; non dichiarata parità con un'interfaccia esterna.
