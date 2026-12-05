import { Button, theme } from 'antd';
import type { FC } from 'react';
import type { IComponentDialogButtonOption } from '../types.ts';
import { resolveText } from '../resolve.ts';

function isPrimary(
  button: IComponentDialogButtonOption,
  data: Record<string, unknown>,
  activeTab?: string,
): boolean {
  if (button.primaryWhen !== undefined) return !!button.primaryWhen(data);
  if (button.buttonType === 'Ok') return true;
  if (Array.isArray(button.primaryWhenTab))
    return button.primaryWhenTab.includes(activeTab ?? '');
  return (
    button.primaryWhenTab !== undefined && button.primaryWhenTab === activeTab
  );
}

interface DialogFooterButtonProps {
  button: IComponentDialogButtonOption;
  data: Record<string, unknown>;
  resources: Record<string, unknown>;
  activeTab?: string;
  onClick: (button: IComponentDialogButtonOption) => void;
}

export const DialogFooterButton: FC<DialogFooterButtonProps> = ({
  button,
  data,
  resources,
  activeTab,
  onClick,
}) => {
  const { token } = theme.useToken();
  const hidden =
    button.visibleWhen !== undefined && button.visibleWhen !== activeTab;
  const primary = isPrimary(button, data, activeTab);
  const caption = resolveText(button.text, resources);
  // styledDisabledWhen is visual only: unlike disabledWhen it must keep the
  // control focusable and operable (e.g. Back on the first wizard step).
  const styledDisabled = button.styledDisabledWhen?.(data);
  return (
    <Button
      type={primary ? 'primary' : 'default'}
      autoInsertSpace={false}
      className={button.className}
      aria-label={caption}
      aria-hidden={hidden || undefined}
      data-dialog-primary={primary ? '' : undefined}
      disabled={!!button.disabled || !!button.disabledWhen?.(data)}
      style={{
        fontFamily: token.fontFamily,
        display: hidden ? 'none' : undefined,
        color: styledDisabled ? token.colorTextDisabled : undefined,
        background: styledDisabled ? token.colorBgContainerDisabled : undefined,
        cursor: styledDisabled ? 'not-allowed' : undefined,
      }}
      onClick={() => onClick(button)}
    >
      {caption}
    </Button>
  );
};
