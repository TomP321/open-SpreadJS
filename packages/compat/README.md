# @opensheets/compat

Development-only conformance tooling (not published, no runtime code).

- **Type-level conformance**: compile-time tests comparing our public declarations against the
  reference core declarations (version 19.2.5) installed as a devDependency
  (public core type declarations in that dependency).
- **API coverage report**: `pnpm coverage:api` (from the repo root) reflects our built runtime and
  declarations against the official inventory and regenerates `docs/API_COVERAGE.md`.
- **Generators**: `pnpm generate:enums` regenerates the enum facts used by the core from the public
  declarations.

Clean-room rule: only the public `.d.ts` files are read here — never the official `*.min.js`
implementations or `styles/*.css` contents. See the repository `AGENTS.md`.
