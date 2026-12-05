/* The designer shell: mounts the ribbon, formula bar, sheet host, the dock
 * panels, the status bar and the floating hosts (menus, dialogs, overlays).
 * Every control lives in its own module (ribbon/, context-menu, panels); this
 * file only wires them together and keeps the historical re-exports. */
import { useCallback, useRef, type FC } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { DesignerProvider } from './DesignerProvider.tsx';
import { DesignerShellSurface } from './DesignerShellSurface.tsx';
import type { Designer } from './designer.ts';
import { DialogHost } from './dialogs/DialogHost.tsx';
import { MessageBoxHost } from './dialogs/MessageBoxHost.tsx';
import { SaveFileHost } from './dialogs/SaveFileHost.tsx';
import { DrawOverlay, ShapeFormatPanel } from './insert-ui.tsx';
import { Ribbon } from './ribbon/ribbon.tsx';
import { RibbonMenu } from './ribbon/menus.tsx';
import { DesignerContextMenu } from './context-menu.tsx';
import { DockStack } from './dock-stack.tsx';
import { FormulaBar } from './formula-bar.tsx';
import { SheetArea } from './sheet-area.tsx';
import { StatusBar } from './status-bar.tsx';
import { Backstage } from './backstage.tsx';
import { PivotItemMenu } from './pivot-panel.tsx';
import { CommandPalette } from './command-palette.tsx';
import { FormulaEditorPanel } from './formula-editor-panel.tsx';
import {
  designerKeyChord,
  designerOutlineChord,
  designerRibbonAccessKey,
} from './app-helpers.ts';

interface DesignerAppProps {
  designer: Designer;
}

export const DesignerApp: FC<DesignerAppProps> = ({ designer }) => (
  <DesignerProvider designer={designer}>
    <DesignerShell />
  </DesignerProvider>
);

const DesignerShell: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  // Trial parity: F9 recalculates the workbook, Shift+F9 the active sheet;
  // Ctrl+F / Ctrl+H open the Find and Replace dialog; Cmd+1 / Ctrl+1 opens the
  // Format Cells dialog (the trial handles the chords even while the cell editor
  // has focus, so only our own dialog inputs keep the keystroke). The chord table
  // itself lives in `designerKeyChord` (unit-tested in task111-shortcuts).
  const releaseKeyboard = useRef<(() => void) | null>(null);
  const bindShell = useCallback(
    (element: HTMLDivElement | null): void => {
      releaseKeyboard.current?.();
      releaseKeyboard.current = null;
      if (!element) return;
      const handleKey = (event: KeyboardEvent): void => {
        designerKeyChord(designer, event);
      };
      // TASK 121: F10 (ribbon access key) must be seen BEFORE the core grid swallows it;
      // some embedders deliver F10 only as a keypress, so listen to both in capture phase.
      const handleCapture = (event: KeyboardEvent): void => {
        if (!designerOutlineChord(designer, event))
          designerRibbonAccessKey(designer, event);
      };
      document.addEventListener('keydown', handleKey);
      document.addEventListener('keydown', handleCapture, true);
      document.addEventListener('keypress', handleCapture, true);
      releaseKeyboard.current = () => {
        document.removeEventListener('keydown', handleKey);
        document.removeEventListener('keydown', handleCapture, true);
        document.removeEventListener('keypress', handleCapture, true);
      };
    },
    [designer],
  );
  return (
    <DesignerShellSurface shellRef={bindShell}>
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
      {designer.stackedDialogs.map((entry) => (
        <DialogHost
          key={`${entry.name}:${entry.nonce}`}
          designer={designer}
          entry={entry}
        />
      ))}
      {designer.messageBox && <MessageBoxHost designer={designer} />}
      {designer.saveFileDialog && <SaveFileHost designer={designer} />}
      {designer.commandPaletteOpen && <CommandPalette />}
      <DrawOverlay />
      <ShapeFormatPanel />
    </DesignerShellSurface>
  );
};

/* Historical public surface of app.tsx, kept for existing imports. */
export { Ribbon, FormulaBar, StatusBar };
export { columnName } from './app-helpers.ts';
