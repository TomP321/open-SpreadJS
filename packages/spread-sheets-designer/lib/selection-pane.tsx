import { useState, type FC } from 'react';
import { Button, Flex, theme } from 'antd';
import { useDesigner, useDesignerVersion } from './store.ts';
import { shapesOf, type Worksheet } from './core-internals.ts';
import { type SelectableObject } from './app-helpers.ts';
import { useDockPanelText } from './use-dock-panel-text.ts';
import { SelectionPaneRow } from './selection-pane-row.tsx';
import { PanelFrame, PanelTitle } from './panel-frame.tsx';

/* Selection Pane ------------------------------------------------------------ */

export function selectionItems(sheet: Worksheet): SelectableObject[] {
  try {
    return [
      ...sheet.floatingObjects.all(),
      ...sheet.pictures.all(),
      ...shapesOf(sheet).all(),
    ];
  } catch {
    return [];
  }
}

export const SelectionPanePanel: FC = () => {
  const designer = useDesigner();
  const panelText = useDockPanelText();
  useDesignerVersion();
  const { token } = theme.useToken();
  const sheet = designer.getWorkbook().getActiveSheet();
  const [renaming, setRenaming] = useState<string | null>(null);
  const items = selectionItems(sheet);
  const rows = [...items].reverse(); // front-most first, like the official pane
  const deselectAll = (): void => {
    for (const item of items) if (item.isSelected()) item.isSelected(false);
  };
  const handleClose = (): void => {
    designer.executeSpecial('selectionPaneButton', null);
  };
  const handleToggleAll = (visible: boolean): void => {
    for (const item of items)
      if (item.isVisible() !== visible) item.isVisible(visible);
    designer.invalidate();
  };
  const handleMove = (item: SelectableObject, step: number): void => {
    if (!item.isSelected()) return;
    const name = String(item.name());
    const collection = sheet.pictures.get(name)
      ? sheet.pictures
      : sheet.floatingObjects;
    const index = Number(collection.zIndex(name)) - 700;
    const next = Math.max(
      0,
      Math.min(collection.all().length - 1, index + step),
    );
    if (next === index) return;
    collection.zIndex(name, next);
    designer.invalidate();
  };
  const handleCommitRename = (item: SelectableObject, text: string): void => {
    setRenaming(null);
    const name = text.trim();
    if (name && name !== item.name()) {
      try {
        item.name(name);
      } catch {
        /* keep the old name on conflict */
      }
    }
    designer.invalidate();
  };
  return (
    <PanelFrame
      pane="gc-designer-selection-pane"
      closeLabel={panelText('close', 'Close')}
      onClose={handleClose}
    >
      <div
        className="gc-designer-selection-side-panel gc-designer-component-container gc-designer-component-container-vertical gc-designer-flex-default"
        style={{ padding: token.paddingSM }}
      >
        <PanelTitle>{panelText('selection', 'Selection')}</PanelTitle>
        <Flex
          className="gc-tab-selection-buttons"
          gap="small"
          align="center"
          wrap
          style={{ marginBottom: token.marginXS }}
        >
          <Button
            size="small"
            className="gc-tab-selection-pane-show"
            onClick={() => handleToggleAll(true)}
          >
            {panelText('showAll', 'Show All')}
          </Button>
          <Button
            size="small"
            className="gc-tab-selection-pane-hide"
            onClick={() => handleToggleAll(false)}
          >
            {panelText('hideAll', 'Hide All')}
          </Button>
          <Button
            size="small"
            className="gc-tab-selection-pane-up"
            title="△"
            onClick={() => {
              for (const item of items)
                if (item.isSelected()) handleMove(item, 1);
            }}
          >
            △
          </Button>
          <Button
            size="small"
            className="gc-tab-selection-pane-down"
            title="▽"
            onClick={() => {
              for (const item of items)
                if (item.isSelected()) handleMove(item, -1);
            }}
          >
            ▽
          </Button>
        </Flex>
        <div
          className="gc-designer-selection-panel"
          style={{ paddingTop: token.paddingXS }}
        >
          {rows.map((item) => (
            <SelectionPaneRow
              key={String(item.name())}
              item={item}
              renaming={renaming === String(item.name())}
              onRename={() => setRenaming(String(item.name()))}
              onCancel={() => setRenaming(null)}
              onCommit={(text) => handleCommitRename(item, text)}
              deselectAll={deselectAll}
            />
          ))}
        </div>
      </div>
    </PanelFrame>
  );
};
