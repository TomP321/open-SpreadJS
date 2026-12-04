# Registro test — docs2

## STD-11 — spread-sheets-react
- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-react/test/public-exports.test.tsx` (B11.4):
  - `accepts exported prop types and delivers the model event through the typed callback`: verifica prop esplicite dal barrel su workbook/sheet/column effettivi e nome/valore dell'evento dopo il comando editCell.
  - `distinguishes an absent provider, an empty provider and a live host in the exported context`: verifica undefined fuori dal provider, null senza host, identità workbook condivisa tra hook e context, null e distruzione dopo unmount.

## STD-11 — spread-sheets-designer-react
- Nessun test preesistente modificato.
- Aggiunto `packages/spread-sheets-designer-react/test/public-exports.test.tsx` (B11.4):
  - `exposes the typed host and distinguishes absent, empty and live Designer contexts`: usa esplicitamente DesignerProp e DesignerProviderProps dal barrel, verifica inoltro del config e delle opzioni al costruttore, dimensioni e classe CSS, identità del control ricevuto da callback, hook e context, undefined fuori dal provider, null senza host e dopo unmount, distruzione dell'istanza. Come nelle suite preesistenti, il controllo sottostante è simulato per isolare il contratto React.
