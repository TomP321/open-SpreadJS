# example: vite-core — OpenSheets core in a plain Vite app

Minimal **non-React** reference component application. The code imports only the official
reference package names; OpenSheets is installed underneath through the npm alias —
see [docs/MIGRATION.md](../../docs/MIGRATION.md).

## In your own app (registry install)

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```json
{
  "dependencies": {
    "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0"
  }
}
```

```sh
npm install
npm run dev      # vite dev server
npm run build    # production bundle in dist/
```

## In this workspace (offline)

This example is an npm workspace member whose dependency is a `file:` spec
onto the workspace package — the alias key and every import path are identical
to the registry recipe, the right-hand side is local:

```json
{ "<existing spread-sheets package name>": "file:../../packages/spread-sheets" }
```

```sh
npm ci                         # at the repo root (links node_modules)
npm run build                        # the packages themselves must be built once
npm run build --workspace opensheets-example-vite-core
```

## What it demonstrates

`new GC.Spread.Sheets.Workbook(host)` through the aliased name, the base +
excel2013white theme CSS imports, values/formulas (`SUM`, `SUMPRODUCT`),
number formatter, styles, selection and the `SelectionChanged` event.
