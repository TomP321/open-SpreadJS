# example: vite-react — OpenSheets in a React app (official wrapper props)

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

React application using `<SpreadSheets>`, `<Worksheet>` and `<Column>` from
the reference `spread-sheets-react` package — the exact props of the official wrapper
(`<file-prefix>.sheets.react.d.ts` contract). Nothing in the source mentions
OpenSheets; the alias does the switch — see
[docs/MIGRATION.md](../../docs/MIGRATION.md).

## In your own app (registry install)

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```json
{
  "dependencies": {
    "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0",
    "<existing spread-sheets-react package name>": "npm:@opensheets/spread-sheets-react@^0.1.0",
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
npm run build --workspace opensheets-example-vite-react
```

Both aliased names are `file:` specs onto the workspace packages, so the React
wrapper and your code resolve **one** core instance (`instanceof` /
`findControl` identity holds).

## What it demonstrates

A `dataSource`-bound `<Worksheet>` with `<Column dataField headerText
formatter width>` — the exact official `ColumnProp` — plus
`workbookInitialized` / `cellClick` handlers. Cell edits never re-render React.
Script-tag (`<script>` UMD) usage of the same wrapper is in
`examples/script-tag-umd`.
