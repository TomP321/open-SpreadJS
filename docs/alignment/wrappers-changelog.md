# [Unreleased] — wrappers

### Changed

- **BREAKING (major)** — `SpreadSheets`, `Worksheet`, `Column` and React `Designer` are now functional components. Existing JSX, prop names/types and initialization callbacks are unchanged, but the React class instance is no longer available via `new`/class refs. Access the underlying Workbook/Designer via the existing initializer callbacks or the new provider hooks.

  Before (class wrapper instance):

  ```tsx
  const wrapper = React.createRef<SpreadSheets>();
  <SpreadSheets ref={wrapper}>
    <Worksheet>
      <Column width={120} />
    </Worksheet>
  </SpreadSheets>;
  const designerWrapper = React.createRef<Designer>();
  <Designer ref={designerWrapper} />;
  ```

  After (access to the actual control):

  ```tsx
  <SpreadSheetsProvider>
    <SpreadSheets>
      <Worksheet>
        <Column width={120} />
      </Worksheet>
    </SpreadSheets>
    <WorkbookConsumer />
  </SpreadSheetsProvider>;
  function WorkbookConsumer() {
    const workbook = useSpreadSheets(); // Workbook | null
    // Use workbook when initialized.
    return null;
  }

  <DesignerProvider>
    <Designer />
    <DesignerConsumer />
  </DesignerProvider>;
  function DesignerConsumer() {
    const designer = useDesigner(); // Designer instance | null
    // Use designer when initialized.
    return null;
  }
  ```

  Alternatively use `workbookInitialized={workbook => …}` or `designerInitialized={designer => …}` without a provider. Do not instantiate marker components manually: use JSX.

- `SpreadSheets` and React `Designer` now initialize and destroy their controls on host ref attachment/detachment, rather than layout-effect mount/cleanup. In React 18 development StrictMode, effect replay no longer creates an extra control; React 19 can replay host refs. Consumers keep the same JSX and callbacks (`workbookInitialized`, `designerInitialized`); no migration is required, and prop updates still preserve the live instance.

### Added

- `@sheetsmith/spread-sheets-react`: `SpreadSheetsContext`, `SpreadSheetsProvider`, `SpreadSheetsProviderProps`, `useSpreadSheets()`.
- `@sheetsmith/spread-sheets-designer-react`: `DesignerContext`, `DesignerProvider`, `DesignerProviderProps`, `useDesigner()`.

  Each provider exposes one host instance to descendants; the hook returns null before mount or after unmount and throws outside the corresponding provider.
