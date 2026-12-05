import { Button, Flex, Tooltip } from 'antd';
import type { FC } from 'react';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';

interface FormulaBarActionsProps {
  editing: boolean;
  onCancel: () => void;
  onCommit: () => void;
}

/** Cancel / commit are live while editing; Insert Function is live otherwise (dimmed, never disabled, like the reference). */
export const FormulaBarActions: FC<FormulaBarActionsProps> = ({ editing, onCancel, onCommit }) => {
  const designer = useDesigner();
  const label = (key: string, fallback: string): string => resolveText(`\${res.panels.${key}}`, designer.resources) || fallback;
  const cancel = resolveText('${res.cancel}', designer.resources) || 'Cancel';
  const insert = label('insertFunction', 'Insert Function');
  const dim = (idle: boolean): string => `gc-designer-formula-bar-button${idle ? ' gc-designer-formula-bar-button-disabled' : ''}`;
  return (
    <Flex className="gc-designer-formula-bar-button-group" align="center">
      <Tooltip title={cancel}>
        <Button type="text" size="small" className={`${dim(!editing)} gc-designer-formula-bar-cancel`} aria-label={label('cancelEdit', 'Cancel Edit')} onClick={onCancel}><span className="gc-designer-formula-glyph-cancel" aria-hidden="true" /></Button>
      </Tooltip>
      <Tooltip title={label('enter', 'Enter')}>
        <Button type="text" size="small" className={`${dim(!editing)} gc-designer-formula-bar-ok`} aria-label={label('commitEdit', 'Commit Edit')} onClick={onCommit}><span className="gc-designer-formula-glyph-ok" aria-hidden="true" /></Button>
      </Tooltip>
      <Tooltip title={insert}>
        <Button type="text" size="small" className={`${dim(editing)} gc-designer-formula-bar-func`} aria-label={insert} onClick={() => designer.showInsertFunction()}><span className="gc-designer-formula-glyph-fx" aria-hidden="true">fx</span></Button>
      </Tooltip>
    </Flex>
  );
};
