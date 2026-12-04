# Esempi

Piccole applicazioni che puoi usare come punto di partenza per integrare Sheetsmith con TypeScript, React, Designer o script tag.
Usano i nomi dei pacchetti del componente di riferimento e installano la libreria attraverso alias.

## Installazione

Dalla root del repository:

```bash
pnpm install
pnpm -r build
```

## Quick start

Scegli un esempio nella tabella. Il suo README contiene gli alias per riprodurlo nel tuo progetto.

| Esempio | Che cosa mostra |
| --- | --- |
| [vite-core](vite-core) | Workbook senza React, formule, formati, stili, eventi |
| [vite-react](vite-react) | SpreadSheets, Worksheet, Column e dataSource |
| [vite-designer](vite-designer) | Designer, workbook esistente e risorse inglesi |
| [script-tag-umd](script-tag-umd) | window.GC senza bundler, grafici e IO XLSX |

## Comportamento da conoscere

Nel workspace gli alias sono specifiche `link:` verso i pacchetti locali; gli stessi pacchetti sono anche devDependencies `workspace:*` per indicare a pnpm l'ordine di build.
Nella tua app usa invece gli alias `npm:` descritti in [MIGRATION.md](../docs/MIGRATION.md).

### Per agenti AI

Segui [AGENTS.md](../AGENTS.md); gli esempi fanno parte del workspace e vengono compilati con i pacchetti.
