import { Button, Flex, Modal, theme } from 'antd';
import {
  useCallback,
  type FC,
  type KeyboardEventHandler,
  type ReactNode,
  type RefObject,
} from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { resolveText } from '../resolve.ts';
import type { IComponentDialogButtonOption } from '../types.ts';

interface SheetDialogFrameProps {
  title: string;
  name: string;
  resources: Record<string, unknown>;
  dialogRef: RefObject<HTMLDivElement | null>;
  onDialogRoot?: (root: HTMLDivElement | null) => void;
  onKeyDown: KeyboardEventHandler;
  onCancel: () => void;
  buttons: IComponentDialogButtonOption[];
  onButtonClick: (button: IComponentDialogButtonOption) => void;
  children: ReactNode;
}

/** Sheet dialogs are modal, non-draggable and retain their separate command group. */
export const SheetDialogFrame: FC<SheetDialogFrameProps> = ({
  title,
  name,
  resources,
  dialogRef,
  onDialogRoot,
  onKeyDown,
  onCancel,
  buttons,
  onButtonClick,
  children,
}) => {
  const surfaceStyle = useDialogSurfaceStyle();
  const { token } = theme.useToken();
  const closeLabel = resolveText('${res.close}', resources) || 'Close';
  const bindDialog = useCallback(
    (element: HTMLDivElement | null) => {
      const dialog =
        element?.closest<HTMLDivElement>('[role="dialog"]') ??
        element?.querySelector<HTMLDivElement>('[role="dialog"]');
      dialogRef.current = dialog ?? element;
      if (dialog) {
        dialog.dataset.template = name;
        // The sheet chrome had no close/footer Tab stops; keep that keyboard order.
        const close = [
          ...dialog.querySelectorAll<HTMLButtonElement>('button[aria-label]'),
        ].find((button) => button.getAttribute('aria-label') === closeLabel);
        if (close) close.tabIndex = -1;
      }
      onDialogRoot?.(dialog ?? element);
    },
    [dialogRef, name, closeLabel, onDialogRoot],
  );
  const focusBody = () => {
    const root = dialogRef.current;
    const first = root?.querySelector<HTMLElement>(
      '.gc-dialog-content :is(input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex="0"])',
    );
    if (first && !root?.contains(document.activeElement)) first.focus();
    else if (first && document.activeElement === root) first.focus();
  };
  const isConfirmation = (button: IComponentDialogButtonOption) =>
    button.buttonType === 'Ok' || button.buttonType === 'Cancel';
  const renderButton = (
    button: IComponentDialogButtonOption,
    index: number,
  ) => (
    <Button
      key={index}
      tabIndex={-1}
      type={button.buttonType === 'Ok' ? 'primary' : 'default'}
      aria-label={resolveText(button.text, resources)}
      autoInsertSpace={false}
      className={isConfirmation(button) ? undefined : button.className}
      onClick={() => onButtonClick(button)}
    >
      {resolveText(button.text, resources)}
    </Button>
  );
  return (
    <Modal
      open
      centered
      destroyOnHidden
      getContainer={false}
      className="gc-designer-sheet-dialog gc-designer-dialog"
      style={{ maxWidth: `calc(100vw - ${token.margin * 2}px)` }}
      title={title}
      keyboard={false}
      scrollLock={false}
      focusable={{ trap: false, focusTriggerAfterClose: false }}
      mask={{ closable: false }}
      closable={{ 'aria-label': closeLabel }}
      onCancel={onCancel}
      afterOpenChange={(open) => {
        if (open) focusBody();
      }}
      modalRender={(node) => (
        <div ref={bindDialog} onKeyDown={onKeyDown}>
          {node}
        </div>
      )}
      // Keep the existing sheet-dialog layer until the remaining dialog stack is migrated.
      zIndex={11000}
      footer={
        buttons.length ? (
          <Flex justify="space-between" align="center" wrap gap="small">
            <Flex gap="small" wrap>
              {buttons
                .filter((button) => !isConfirmation(button))
                .map(renderButton)}
            </Flex>
            <Flex gap="small" wrap>
              {buttons.filter(isConfirmation).map(renderButton)}
            </Flex>
          </Flex>
        ) : null
      }
    >
      <div className="gc-dialog-token-surface" style={surfaceStyle}>
        {children}
      </div>
    </Modal>
  );
};
