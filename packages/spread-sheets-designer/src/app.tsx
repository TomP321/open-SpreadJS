/* The designer shell: mounts the ribbon, formula bar, sheet host, the dock
 * panels, the status bar and the floating hosts (menus, dialogs, overlays).
 * Every control lives in its own module (ribbon/, context-menu, panels); this
 * file only wires them together and keeps the historical re-exports. */
import React, { useEffect } from 'react';
import { DesignerContext, useDesignerVersion } from './store.js';
import type { DesignerApi as Designer } from './designer-api.js';
import { DialogHost } from './dialogs/DialogHost.js';
import { MessageBoxHost } from './dialogs/MessageBoxHost.js';
import { SaveFileHost } from './dialogs/SaveFileHost.js';
import { DrawOverlay, ShapeFormatPanel } from './insert-ui.js';
import { Ribbon } from './ribbon/ribbon.js';
import { RibbonMenu } from './ribbon/menus.js';
import { DesignerContextMenu } from './context-menu.js';
import { DockStack } from './dock-stack.js';
import { FormulaBar } from './formula-bar.js';
import { SheetArea } from './sheet-area.js';
import { StatusBar } from './status-bar.js';
import { Backstage } from './backstage.js';
import { PivotItemMenu } from './pivot-panel.js';
import { CommandPalette } from './command-palette.js';
import { FormulaEditorPanel } from './formula-editor-panel.js';
import { designerKeyChord, designerOutlineChord, designerRibbonAccessKey } from './app-helpers.js';

export function DesignerApp({ designer }: { designer: Designer }): React.ReactElement {
  return (
    <DesignerContext.Provider value={designer}>
      <DesignerShell designer={designer} />
    </DesignerContext.Provider>
  );
}

function DesignerShell({ designer }: { designer: Designer }): React.ReactElement {
  useDesignerVersion();
  // Trial parity: F9 recalculates the workbook, Shift+F9 the active sheet;
  // Ctrl+F / Ctrl+H open the Find and Replace dialog; Cmd+1 / Ctrl+1 opens the
  // Format Cells dialog (the trial handles the chords even while the cell editor
  // has focus, so only our own dialog inputs keep the keystroke). The chord table
  // itself lives in `designerKeyChord` (unit-tested in task111-shortcuts).
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => { designerKeyChord(designer, event); };
    // TASK 121: F10 (ribbon access key) must be seen BEFORE the core grid swallows it;
    // some embedders deliver F10 only as a keypress, so listen to both in capture phase.
    const onCapture = (event: KeyboardEvent): void => { if (!designerOutlineChord(designer, event)) designerRibbonAccessKey(designer, event); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('keydown', onCapture, true);
    document.addEventListener('keypress', onCapture, true);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('keydown', onCapture, true); document.removeEventListener('keypress', onCapture, true); };
  }, [designer]);
  return (
    <div className="gc-designer-panel-container-vertical gc-designer-host" role="main">
      <Ribbon />
      {!designer.collapsed && <FormulaBar />}
      <div className="gc-designer-dock-row">
        <SheetArea />
        <DockStack />
      </div>
      {designer.formulaEditorOpen && <FormulaEditorPanel />}
      <StatusBar />
      {designer.fileMenuOpen && <Backstage />}
      {designer.openMenu && <RibbonMenu />}
      {designer.contextMenu && <DesignerContextMenu />}
      <PivotItemMenu />
      {designer.stackedDialogs.map((entry) => <DialogHost key={`${entry.name}:${entry.nonce}`} designer={designer} entry={entry} />)}
      {designer.messageBox && <MessageBoxHost designer={designer} />}
      {designer.saveFileDialog && <SaveFileHost key={`${designer.saveFileDialog.kind}:${designer.saveFileDialog.nonce}`} designer={designer} />}
      {designer.commandPaletteOpen && <CommandPalette />}
      <DrawOverlay />
      <ShapeFormatPanel />
    </div>
  );
}

/* Historical public surface of app.tsx, kept for existing imports. */
export { Ribbon, FormulaBar, StatusBar };
export { columnName } from './app-helpers.js';
