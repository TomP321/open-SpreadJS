// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { ConfigProvider, theme } from 'antd';
import { createRoot } from 'react-dom/client';
import { MessageBoxHost } from '../lib/dialogs/MessageBoxHost.tsx';
import { MessageBoxButtons, MessageBoxIcon } from '../lib/types.ts';

describe('dialog close action', () => {
  it('closes via the named action under the light theme', async () => {
    await verifyClose(false, 'click');
  });

  it('message boxes expose an operable named close button', async () => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    const host = document.createElement('div');
    document.body.append(host);
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    const root = createRoot(host);
    const closeMessageBox = vi.fn();
    const designer = {
      resources: { close: 'Close', ok: 'OK' },
      messageBox: {
        title: 'Message',
        text: 'Content',
        buttons: MessageBoxButtons.ok,
        icon: MessageBoxIcon.info,
        nonce: 1,
      },
      closeMessageBox,
    };
    try {
      // A minimal Designer double supplies the state and callback used by this host.
      await act(async () =>
        root.render(
          React.createElement(MessageBoxHost, { designer: designer as never }),
        ),
      );
      const close = document.querySelector<HTMLButtonElement>(
        '[role="dialog"] button[aria-label="Close"]',
      );
      expect(close).not.toBeNull();
      const primary = [
        ...document.querySelectorAll<HTMLButtonElement>(
          '[role="dialog"] button',
        ),
      ].find((button) => button.textContent === 'OK');
      expect(primary).toBeTruthy();
      expect(document.activeElement).toBe(primary);
      act(() => close!.click());
      expect(closeMessageBox).toHaveBeenCalledExactlyOnceWith(0);
      closeMessageBox.mockClear();
      act(() =>
        primary!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            cancelable: true,
          }),
        ),
      );
      expect(closeMessageBox).toHaveBeenCalledExactlyOnceWith(0);
      closeMessageBox.mockClear();
      act(() => primary!.click());
      expect(closeMessageBox).toHaveBeenCalledExactlyOnceWith(1);
      act(() => root.render(null));
      expect(document.activeElement).toBe(trigger);
    } finally {
      act(() => root.unmount());
      host.remove();
      trigger.remove();
    }
  });

  it('closes via the named action under the dark theme', async () => {
    await verifyClose(true, 'click');
  });
  it('exposes a focusable named close button in the dialog', async () => {
    await verifyClose(false, 'focus');
  });
  it('exposes the same focusable close button in dark mode', async () => {
    await verifyClose(true, 'focus');
  });
});

async function verifyClose(
  dark: boolean,
  action: 'focus' | 'click',
): Promise<void> {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const closeMessageBox = vi.fn();
  const designer = {
    resources: { close: 'Close', ok: 'OK' },
    messageBox: {
      title: 'Message',
      text: 'Content',
      buttons: MessageBoxButtons.ok,
      icon: MessageBoxIcon.info,
      nonce: 1,
    },
    closeMessageBox,
  };
  try {
    // Minimal state/callback double, matching the other MessageBoxHost test.
    await act(async () =>
      root.render(
        React.createElement(
          ConfigProvider,
          {
            theme: {
              algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
            },
          },
          React.createElement(MessageBoxHost, { designer: designer as never }),
        ),
      ),
    );
    const close = document.querySelector<HTMLButtonElement>(
      '[role="dialog"] button[aria-label="Close"]',
    )!;
    expect(close).not.toBeNull();
    expect(close.disabled).toBe(false);
    if (action === 'focus') {
      act(() => close.focus());
      expect(document.activeElement).toBe(close);
    }
    act(() => close.click());
    expect(closeMessageBox).toHaveBeenCalledExactlyOnceWith(0);
  } finally {
    act(() => root.unmount());
    host.remove();
  }
}
