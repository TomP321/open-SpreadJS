# Eccezioni motivate agli standard Sensei

| File / ambito | Regola | Motivazione |
| --- | --- | --- |
| `packages/spread-sheets*`, `apps/playground` | Playground in `src/` per libreria | Il monorepo condivide un unico playground; replicarlo nei 19 pacchetti pubblicabili duplicherebbe codice e scenari (decisione B2). |
| `packages/spread-sheets-react/lib/browser.tsx`, `packages/spread-sheets-designer-react/lib/browser.tsx` | STD-08: context, provider e hook pubblici | Gli entry script-tag conservano esclusivamente la superficie globale di riferimento (`GC.Spread.Sheets.React`: `Column`, `SpreadSheets`, `Worksheet`; `GC.Spread.Sheets.Designer.React`: `Designer`). Context, provider e hook restano esportati dal barrel npm ESM/CJS, non dal globale script-tag (decisione B9). |
| `packages/spread-sheets-designer/lib/config-provider-theme.ts`, `designer-class/theme.ts` | STD-04: tipi antd solo interni | Il contratto pubblico strutturale accetta `ThemeConfig` senza trascinare le dichiarazioni antd (TS2430, B9); un solo cast al confine con `ConfigProvider`. I peer runtime restano invariati. |
