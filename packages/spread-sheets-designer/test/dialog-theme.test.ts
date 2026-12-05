// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, useRef, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StandardDialogFrame } from '../lib/dialogs/StandardDialogFrame.tsx';
import { ModelessDialogFrame } from '../lib/dialogs/ModelessDialogFrame.tsx';
import { SheetDialogFrame } from '../lib/dialogs/SheetDialogFrame.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

type FrameKind = 'standard' | 'modeless' | 'sheet';

interface ThemedFrameProps {
  kind: FrameKind;
  consumerTheme: ThemeConfig;
  onCancel: () => void;
}

const ThemedFrame: FC<ThemedFrameProps> = ({
  kind,
  consumerTheme,
  onCancel,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const common = {
    name: 'themeTest',
    title: 'Theme test',
    dialogRef,
    onCancel,
    onKeyDown: () => {},
  };
  const drag = {
    onPointerDown: () => {},
    onPointerMove: () => {},
    onPointerUp: () => {},
    closeLabel: 'Close',
    footer: null,
  };
  let frame;
  switch (kind) {
    case 'standard':
      frame = createElement(
        StandardDialogFrame,
        { ...common, ...drag },
        'Content',
      );
      break;
    case 'modeless':
      frame = createElement(
        ModelessDialogFrame,
        { ...common, ...drag },
        'Content',
      );
      break;
    case 'sheet':
      frame = createElement(SheetDialogFrame, {
        ...common,
        resources: {},
        buttons: [],
        onButtonClick: () => {},
        children: 'Content',
      });
      break;
  }
  return createElement(ConfigProvider, { theme: consumerTheme }, frame);
};

describe('consumer-themed dialog frames', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    host = document.createElement('div');
    host.className = 'gc-designer-container';
    host.dataset.theme = 'dark';
    host.style.setProperty('--sjs-color-background', '#ffffff');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it.each<FrameKind>(['standard', 'modeless', 'sheet'])(
    '%s uses local consumer tokens and updates without replacing content',
    (kind) => {
      const onCancel = vi.fn();
      const render = (consumerTheme: ThemeConfig) =>
        act(() => {
          root.render(
            createElement(ThemedFrame, { kind, consumerTheme, onCancel }),
          );
        });
      render({
        token: {
          colorPrimary: '#2457ab',
          colorBgElevated: '#fafafa',
          fontSize: 17,
          fontFamily: 'serif',
          margin: 20,
        },
      });
      const surface = host.querySelector<HTMLElement>(
        '.gc-dialog-token-surface',
      )!;
      expect(surface).not.toBeNull();
      expect(
        surface.style.getPropertyValue('--sjs-color-brand-background'),
      ).toBe('#2457ab');
      expect(surface.style.getPropertyValue('--sjs-color-background')).toBe(
        '#fafafa',
      );
      expect(surface.style.fontSize).toBe('17px');
      expect(surface.style.fontFamily).toBe('serif');
      const frame = host.querySelector<HTMLElement>(
        kind === 'standard'
          ? '.gc-designer-modal'
          : kind === 'modeless'
            ? '.gc-designer-modeless'
            : '.gc-designer-sheet-dialog',
      )!;
      expect(frame.style.maxWidth).toBe('calc(100vw - 40px)');

      render({
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#bc7424',
          colorBgElevated: '#212121',
          fontSize: 19,
          margin: 12,
        },
      });
      expect(host.querySelector('.gc-dialog-token-surface')).toBe(surface);
      expect(surface.style.getPropertyValue('--sjs-color-background')).toBe(
        '#212121',
      );
      expect(surface.style.fontSize).toBe('19px');
      expect(frame.style.maxWidth).toBe('calc(100vw - 24px)');
      expect(host.style.getPropertyValue('--sjs-color-background')).toBe(
        '#ffffff',
      );
      expect(host.dataset.theme).toBe('dark');
      const close = frame.querySelector<HTMLButtonElement>(
        'button[aria-label="Close"]',
      )!;
      expect(close).not.toBeNull();
      act(() => close.click());
      expect(onCancel).toHaveBeenCalledOnce();
    },
  );
});
