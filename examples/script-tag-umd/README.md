# example: script-tag-umd — no bundler, just `<script>` tags

Reference component usage exactly as the official script-tag docs: the `*.all.min.js`
bundles read the `window.GC` global, no `import` statements anywhere. OpenSheets
drops in under the same package names and the same bundle file names — see
[docs/MIGRATION.md](../../docs/MIGRATION.md).

## In your own app (registry install)

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```json
{
  "dependencies": {
    "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0",
    "<existing spread-sheets-io package name>": "npm:@opensheets/spread-sheets-io@^0.1.0"
  }
}
```

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

```html
<link rel="stylesheet" href="./node_modules/@opensheets/spread-sheets/styles/<file-prefix>.sheets.css" />
<link rel="stylesheet" href="./node_modules/@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css" />
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-io/dist/<file-prefix>.sheets.io.min.js"></script>
<script>/* your code against window.GC */</script>
```

## In this workspace (offline)

```sh
npm ci                    # repo root (links node_modules)
npm run build                   # assembles dist/: index.html + app.js + vendored bundles
# then open dist/index.html (serve it, e.g. `npx serve dist`)
```

`npm run build` (`build.mjs`) copies the exact bundles/stylesheets referenced
from `index.html` into `dist/` so the result is self-contained — no bundler,
no network. `npm run typecheck` only checks that every referenced file exists.

## What it demonstrates

`window.GC` from `<file-prefix>.sheets.all.min.js`; the IO add-on (`…io.min.js`)
patching `Workbook.prototype.import/export` afterwards; a chart from the core;
`workbook.export(cb, cb, { fileType: GC.Spread.Sheets.FileType.excel })`
downloading an .xlsx and an import `<input type=file>` reading it back.

Script-tag React is also supported (same official file names):
`dist/<file-prefix>.sheets.react.min.js` (React/ReactDOM/GC globals →
`GC.Spread.Sheets.React`). The official 19.2.5 wrapper's global branch throws,
so this path works **only** on OpenSheets (docs/STATUS.md, GAP-52-3).
