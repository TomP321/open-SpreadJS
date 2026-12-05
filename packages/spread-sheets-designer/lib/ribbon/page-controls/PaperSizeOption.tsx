import { Button, Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { localizedText } from '../../resolve.ts';
import { PaperPreview } from './PaperPreview.tsx';

interface PaperSizeOptionProps {
  name: string;
  size: string;
  selected: boolean;
}

export const PaperSizeOption: FC<PaperSizeOptionProps> = ({
  name,
  size,
  selected,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const label = localizedText(designer.resources, name, 'ribbon.papers');
  return (
    <Button
      block
      role="menuitem"
      className="gc-designer-ribbon-list-item-container"
      aria-label={`${label} ${size}`}
      title={`${label} ${size}`}
      data-command={`menu.paperKind.${name}`}
      aria-current={selected ? 'true' : undefined}
      color={selected ? 'primary' : 'default'}
      variant={selected ? 'outlined' : 'text'}
      style={{
        height: 'auto',
        padding: token.paddingXS,
        justifyContent: 'flex-start',
        whiteSpace: 'normal',
      }}
      onClick={(event) => {
        event.stopPropagation();
        designer.executeCommand('paperKindSelector', 'paperKindSelector', name);
        designer.openMenu = null;
        designer.invalidate();
      }}
    >
      <Flex align="center" gap="small">
        <PaperPreview name={name} size={size} />
        <Flex
          vertical
          align="start"
          style={{ minWidth: 0, overflowWrap: 'anywhere' }}
        >
          <Typography.Text>{label}</Typography.Text>
          <Typography.Text type="secondary">{size}</Typography.Text>
        </Flex>
      </Flex>
    </Button>
  );
};
