# Sheetsmith examples

Minimal runnable applications showing the drop-in switch from the reference component 19.x —
each imports only the reference package names; Sheetsmith is installed
underneath via npm aliases ([docs/MIGRATION.md](../docs/MIGRATION.md)).

| Example                            | Shape                                               | Shows                                                                    |
| ---------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------ |
| [`vite-core`](vite-core)           | plain Vite + TypeScript                             | `new GC.Spread.Sheets.Workbook(host)`, formulas, formats, styles, events |
| [`vite-react`](vite-react)         | React + the reference `spread-sheets-react` package | `<SpreadSheets><Worksheet dataSource><Column/>` official props           |
| [`vite-designer`](vite-designer)   | the reference `spread-sheets-designer` package      | the full Designer with seeded workbook + English resources               |
| [`script-tag-umd`](script-tag-umd) | `<script>` tags, no bundler                         | `window.GC`, IO add-in (XLSX import/export), chart                       |

Inside this npm workspace the aliased names are `file:` specs onto the workspace
packages (identical keys and import paths to the registry `npm:` recipe). Each
example additionally lists the same packages under their real `@sheetsmith/…`
names as devDependencies. The root workspace list orders builds with packages
before their examples.

```sh
npm ci          # at the repo root, once
npm run build         # builds the packages and these examples
```

Each example README carries the exact registry alias block to copy into a real
application.
