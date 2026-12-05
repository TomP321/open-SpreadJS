import { useRef, type FC } from 'react';
import { Button, Flex, Input, Typography, theme } from 'antd';
import { useDesigner } from './store.ts';
import type { SelectableObject } from './app-helpers.ts';
import { useDockPanelText } from './use-dock-panel-text.ts';

interface SelectionPaneRowProps {
  item: SelectableObject;
  renaming: boolean;
  onRename: () => void;
  onCancel: () => void;
  onCommit: (name: string) => void;
  deselectAll: () => void;
}

interface SelectionEyeIconProps {
  visible: boolean;
}

const SelectionEyeIcon: FC<SelectionEyeIconProps> = ({ visible }) => {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden="true"
    >
      <path d="M1.6 8C3.1 5.4 5.3 4.1 8 4.1s4.9 1.3 6.4 3.9c-1.5 2.6-3.7 3.9-6.4 3.9S3.1 10.6 1.6 8Z" />
      <circle cx="8" cy="8" r="1.9" />
      {!visible && <path d="M2.4 13.6 13.6 2.4" strokeWidth="1.3" />}
    </svg>
  );
};

export const SelectionPaneRow: FC<SelectionPaneRowProps> = ({
  item,
  renaming,
  onRename,
  onCancel,
  onCommit,
  deselectAll,
}) => {
  const designer = useDesigner();
  const panelText = useDockPanelText();
  const { token } = theme.useToken();
  const cancelRename = useRef(false);
  const name = String(item.name());
  const selected = !!item.isSelected();
  const visible = !!item.isVisible();
  const visibilityLabel = visible
    ? panelText('hide', 'Hide')
    : panelText('show', 'Show');
  const handleSelect = (): void => {
    deselectAll();
    item.isSelected(true);
    designer.invalidate();
  };
  const handleCommit = (text: string): void => {
    cancelRename.current = false;
    onCommit(text);
  };
  return (
    <div className="gc-designer-selection-panel-container">
      <Flex
        className="gc-designer-shape-node"
        align="center"
        gap="small"
        style={{ marginInlineStart: token.marginXS }}
        onClick={handleSelect}
        onDoubleClick={() => {
          cancelRename.current = false;
          onRename();
        }}
      >
        {renaming ? (
          <Input
            className="gc-designer-shape-node-shape-name-edit"
            size="small"
            aria-label={name}
            autoFocus
            defaultValue={name}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Enter')
                handleCommit(event.currentTarget.value);
              else if (event.key === 'Escape') {
                cancelRename.current = true;
                onCancel();
              }
            }}
            onBlur={(event) => {
              if (cancelRename.current) {
                cancelRename.current = false;
                onCancel();
              } else handleCommit(event.target.value);
            }}
          />
        ) : (
          <Button
            type={selected ? 'primary' : 'text'}
            aria-pressed={selected}
            className="gc-designer-shape-node-shape-name"
          >
            <Typography.Text
              ellipsis={{ tooltip: name }}
              style={{ color: 'inherit' }}
            >
              {name}
            </Typography.Text>
          </Button>
        )}
        <Button
          type="text"
          size="small"
          aria-label={visibilityLabel}
          title={visibilityLabel}
          onClick={(event) => {
            event.stopPropagation();
            item.isVisible(!visible);
            deselectAll();
            designer.invalidate();
          }}
          icon={<SelectionEyeIcon visible={visible} />}
        />
      </Flex>
    </div>
  );
};
