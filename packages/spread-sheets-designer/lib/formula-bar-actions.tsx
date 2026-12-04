import { Button, Flex, Tooltip } from 'antd';
import type { FC } from 'react';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';

interface FormulaBarActionsProps {
  onCancel: () => void;
  onCommit: () => void;
}

export const FormulaBarActions: FC<FormulaBarActionsProps> = ({ onCancel, onCommit }) => {
  const designer = useDesigner();
  const label = (key: string, fallback: string): string => resolveText(`\${res.panels.${key}}`, designer.resources) || fallback;
  const cancel = resolveText('${res.cancel}', designer.resources) || 'Cancel';
  const insert = label('insertFunction', 'Insert Function');
  return (
    <Flex className="gc-designer-formula-bar-button-group" align="center">
      <Tooltip title={cancel}>
        <Button size="small" aria-label={label('cancelEdit', 'Cancel Edit')} onClick={onCancel}>×</Button>
      </Tooltip>
      <Tooltip title={label('enter', 'Enter')}>
        <Button size="small" aria-label={label('commitEdit', 'Commit Edit')} onClick={onCommit}>✓</Button>
      </Tooltip>
      <Tooltip title={insert}>
        <Button size="small" aria-label={insert} onClick={() => designer.showInsertFunction()}>fx</Button>
      </Tooltip>
    </Flex>
  );
};
