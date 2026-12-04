# [Unreleased] — docs2

### Changed
- `@opensheets/spread-sheets-react`: document the peer installation (including the core alias), positional Column markers, workbook lifecycle, provider/context and typed events, with migration examples for class refs. The minimum example now uses `<Column width={120} />` instead of the invalid documented `<Column index={0} width={120} />`. Public interfaces and runtime behavior are unchanged; no new migration is required.
- `@opensheets/spread-sheets-designer-react`: document installation with the Designer and core peer aliases, host sizing, construction-only workbook options, the context lifecycle and migration from React class refs. The README example now uses `<Designer styleInfo={{ height: 480 }} />` instead of a host with percentage height and no defined parent size. Public interfaces and runtime behavior are unchanged; no new migration is required.
