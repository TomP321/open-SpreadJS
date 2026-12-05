# Designer — istruzioni per chi modifica la UI

Leggi [AGENTS.md](../../../AGENTS.md), [CLAUDE.md](../../../CLAUDE.md)
(in particolare clean-room Designer) e le decisioni B5, B6 e B9 di
[ALIGNMENT-PLAN.md](../../../docs/ALIGNMENT-PLAN.md).

## Mappa del codice

- `main.ts`, `install.ts`, `designer.ts`, `designer-api.ts`: entry point,
  registrazione nel namespace, API e ciclo di vita del Designer.
- `config.ts`, `config-merge.ts`, `names-generated.ts`, `types.ts`:
  struttura configurabile e contratti di comandi/template.
- `designer-commands.ts`, `commands/index.ts`, `commands/*-actions.ts`,
  `designer-undo.ts`: esecuzione, stato dei comandi e bridge undo.
- `app.tsx`, `ribbon/`, `dialogs/`, `backstage.tsx`, `formula-bar.tsx`,
  `sheet-area.tsx`, `dock-*.ts*`: superfici UI.
- `designer-registry.ts`, `dialogs/templates.ts`, `dialogs/DialogHost.tsx`:
  registrazione di template, apertura e rendering dei dialoghi.
- `store.ts`: context e sottoscrizione al Designer con
  `useSyncExternalStore`. `resources.ts`: risorse e risoluzione delle label.

## Come aggiungere un comando o dialogo

1. Individua ID, contratto e risorsa testuale; definisci il comando nella
   tabella esistente e inseriscilo nella configurazione solo dove richiesto.
   Non importare o serializzare config/template del prodotto ufficiale.
2. Collega l'azione al modello Workbook/Worksheet, riusa il dispatch
   dei comandi e preserva selezione, focus, stato di abilitazione e undo/redo.
3. Per un dialogo aggiungi il template e il rendering nel percorso
   esistente; mantieni lifecycle, callback, tastiera e nome accessibile.
   Per la UI applica gli standard antd, token del consumer e
   `destroyOnHidden` secondo B5/B6/B9; rispetta le eccezioni deliberate.
4. Mantieni il core indipendente dalla UI e la sottoscrizione tramite
   store/context. Non introdurre nuovi effect; pulisci listener, mount
   React e risorse nel lifecycle esistente, anche in StrictMode.
5. Testa effetti sul workbook, comandi/config, dialoghi, tastiera e
   distruzione in `../test/` (es. `commands.test.ts`, `config.test.ts`,
   `dialog-template.test.ts`, `task121-keyboard.test.ts`,
   `task127-destroy.test.ts`, `task139-undo-bridge.test.ts`).
   Nessuna modifica alle asserzioni fuori dalle autorizzazioni del piano.

Dalla radice: `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`
e gate comuni sequenziali. Se tocchi il contratto React, verifica anche
`@sheetsmith/spread-sheets-designer-react`.
