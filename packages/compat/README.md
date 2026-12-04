# @opensheets/compat

Development-only conformance tooling (not published, no runtime code).

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

- **Type-level conformance**: compile-time tests comparing our public declarations against the
  the reference `spread-sheets` package (19.2.6) declarations installed as a devDependency
  (`node_modules/<existing spread-sheets package name>/dist/<file-prefix>.sheets.d.ts`). Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.
- **API coverage report**: `npm run coverage:api` (from the repo root) reflects our built runtime and
  declarations against the official inventory and regenerates `docs/API_COVERAGE.md`.
- **Generators**: `npm run generate:enums` regenerates the enum facts used by the core from the public
  declarations.

Clean-room rule: only the public `.d.ts` files are read here — never the official `*.min.js`
implementations or `styles/*.css` contents. See the repository `AGENTS.md`.
