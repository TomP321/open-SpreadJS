import { Button } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC, ReactNode } from 'react';
import { useDesigner } from '../../store.ts';

interface ConditionalRuleButtonProps {
  command: string;
  label: string;
  preview?: ReactNode;
}

export const ConditionalRuleButton: FC<ConditionalRuleButtonProps> = ({
  command,
  label,
  preview,
}) => {
  const designer = useDesigner();
  return (
    <Tooltip title={label} zIndex={10002}>
      <Button
        variant="text"
        color="default"
        block={!preview}
        role="menuitem"
        aria-label={label}
        title={label}
        data-command={`menu.${command}`}
        className={preview ? 'os-cf-tile' : 'os-cf-more'}
        styles={
          preview ? undefined : { content: { flex: 1, textAlign: 'start' } }
        }
        onClick={(event) => {
          event.stopPropagation();
          designer.executeCommand(command, command);
          designer.openMenu = null;
          designer.invalidate();
        }}
      >
        {preview ?? label}
      </Button>
    </Tooltip>
  );
};
