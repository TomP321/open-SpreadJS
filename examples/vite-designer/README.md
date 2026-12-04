# example: vite-designer — the reference Designer in a Vite app

Full Designer component (ribbon, formula bar, status bar, property panels,
dialogs, context menus) installed under the official names through the npm
alias — the application code is the official designer recipe, unchanged. See
[docs/MIGRATION.md](../../docs/MIGRATION.md).

## In your own app (registry install)

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```json
{
  "dependencies": {
    "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0",
    "<existing spread-sheets-designer package name>": "npm:@opensheets/spread-sheets-designer@^0.1.0",
    "<existing spread-sheets-designer-resources-en package name>": "npm:@opensheets/spread-sheets-designer-resources-en@^0.1.0",
    "antd": "^6.7.2",
    "dayjs": "^1.11.23",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

```sh
npm install && npm run build
```

## In this workspace (offline)

```sh
npm ci                            # repo root
npm run build --workspace opensheets-example-vite-designer
```

All three aliased names are `file:` specs onto the workspace packages. The
Designer imports the core as the reference `spread-sheets` package — the same name your app
installs — so npm resolves **one** core copy and the Designer hosts the
workbooks your `GC` created (no bridge configuration needed; the old
GAP-52-1/GAP-52-2 workarounds are obsolete).

## What it demonstrates

`new Designer(host, config, workbook)` bound to an existing **Workbook instance**
(the official bind pattern — the Designer moves the workbook's host into its
sheet area), the English resources side-effect import, the
designer stylesheet, `designer.getWorkbook()` / `designer.activeRibbonTab()` /
`findControl(host)` and `destroy()` on unload. The React wrapper
(the reference `spread-sheets-designer-react` package `<Designer config initData
designerInitialized/>`) works the same way.
