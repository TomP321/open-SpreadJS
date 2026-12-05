import { Alert, Button, Flex, Modal, theme } from 'antd';
import { useCallback, useRef, useState, type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  MessageBoxButtons,
  MessageBoxIcon,
  MessageBoxResult,
} from '../types.ts';
import { resolveText } from '../resolve.ts';

interface MessageBoxHostProps {
  designer: Designer;
}

const ok = { text: '${res.ok}', result: MessageBoxResult.ok };
const cancel = { text: '${res.cancel}', result: MessageBoxResult.cancel };
const yes = { text: 'Yes', result: MessageBoxResult.yes };
const no = { text: 'No', result: MessageBoxResult.no };

function getButtons(buttons: MessageBoxButtons) {
  switch (buttons) {
    case MessageBoxButtons.yesNo:
      return [yes, no];
    case MessageBoxButtons.yesNoCancel:
      return [yes, no, cancel];
    case MessageBoxButtons.okCancel:
      return [ok, cancel];
    default:
      return [ok];
  }
}

function getAlertType(icon: MessageBoxIcon) {
  switch (icon) {
    case MessageBoxIcon.warning:
      return 'warning';
    case MessageBoxIcon.error:
      return 'error';
    default:
      return 'info';
  }
}

export const MessageBoxHost: FC<MessageBoxHostProps> = ({ designer }) => {
  const box = designer.messageBox!;
  const { token } = theme.useToken();
  const [previousFocus] = useState(() => document.activeElement);
  const cleanup = useRef<(() => void) | null>(null);
  const bindFooter = useCallback(
    (element: HTMLDivElement | null) => {
      cleanup.current?.();
      cleanup.current = null;
      if (!element) {
        if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
          previousFocus.focus();
        return;
      }
      const focusPrimary = () => element.querySelector('button')?.focus();
      // A portal may attach to document.body just after its children commit.
      if (element.isConnected) focusPrimary();
      else
        queueMicrotask(() => {
          if (element.isConnected) focusPrimary();
        });
      const handleKey = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        designer.closeMessageBox(MessageBoxResult.none);
      };
      // Capture Escape before the underlying dialog or workbook handles it.
      document.addEventListener('keydown', handleKey, true);
      cleanup.current = () =>
        document.removeEventListener('keydown', handleKey, true);
    },
    [designer, previousFocus, box],
  );
  const handleCancel = () => designer.closeMessageBox(MessageBoxResult.none);

  return (
    <Modal
      open
      centered
      destroyOnHidden
      title={resolveText(box.title, designer.resources)}
      className="gc-designer-message-box"
      keyboard={false}
      scrollLock={false}
      focusable={{ focusTriggerAfterClose: false, trap: false }}
      closable={{
        'aria-label':
          resolveText('${res.close}', designer.resources) || 'Close',
      }}
      mask={{ closable: true }}
      onCancel={handleCancel}
      // Above the legacy backstage and dialog stack until their migration.
      zIndex={11000}
      footer={
        <Flex ref={bindFooter} justify="end" gap="small" wrap>
          {getButtons(box.buttons).map((button, index) => (
            <Button
              key={button.result}
              type={index === 0 ? 'primary' : 'default'}
              autoFocus={index === 0}
              onClick={() => designer.closeMessageBox(button.result)}
            >
              {resolveText(button.text, designer.resources)}
            </Button>
          ))}
        </Flex>
      }
    >
      <Alert
        type={getAlertType(box.icon)}
        showIcon
        title={resolveText(box.text, designer.resources)}
        styles={{
          title: {
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            fontSize: token.fontSize,
          },
        }}
      />
    </Modal>
  );
};
