// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, StrictMode, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import { Designer } from '../lib/main.tsx';

const bridge = vi.hoisted(
  (): { consumerSetter?: (theme?: object) => void } => ({}),
);

vi.mock('@mescius/spread-sheets-designer', () => ({
  Designer: class {
    destroy = vi.fn();
    setConfig = vi.fn();
    setConfigProviderTheme = vi.fn();
    setConsumerConfigProviderTheme = bridge.consumerSetter;
  },
}));

beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true));
afterEach(() => vi.unstubAllGlobals());

const light: ThemeConfig = { token: { fontSize: 16 } };
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { fontSize: 20 },
};

it.each([false, true])(
  'forwards the effective ConfigProvider theme without recreating the control (StrictMode: %s)',
  (strict) => {
    const root = createRoot(document.createElement('div'));
    const observedTheme = vi.fn();
    const initialized = vi.fn<(designer: DesignerComponent) => void>(
      (designer) => {
        expect(designer.setConfigProviderTheme).toHaveBeenCalledExactlyOnceWith(
          observedTheme.mock.lastCall![0],
        );
      },
    );
    function ObserveTheme() {
      observedTheme(useContext(ConfigProvider.ConfigContext).theme);
      return null;
    }
    function render(consumerTheme: ThemeConfig) {
      const subtree = (
        <ConfigProvider theme={consumerTheme}>
          <ConfigProvider
            theme={{ components: { Button: { controlHeight: 40 } } }}
          >
            <ObserveTheme />
            <Designer designerInitialized={initialized} />
          </ConfigProvider>
        </ConfigProvider>
      );
      act(() =>
        root.render(strict ? <StrictMode>{subtree}</StrictMode> : subtree),
      );
    }
    try {
      render(light);
      const instance = initialized.mock.lastCall![0];
      const mounts = initialized.mock.calls.length;
      expect(observedTheme.mock.lastCall![0]).toMatchObject({
        token: light.token,
        components: { Button: { controlHeight: 40 } },
      });
      for (const [earlier] of initialized.mock.calls.slice(0, -1)) {
        expect(earlier.destroy).toHaveBeenCalledTimes(1);
      }

      render(dark);
      expect(instance.setConfigProviderTheme).toHaveBeenCalledTimes(2);
      expect(instance.setConfigProviderTheme).toHaveBeenLastCalledWith(
        observedTheme.mock.lastCall![0],
      );
      expect(observedTheme.mock.lastCall![0]).toMatchObject({
        algorithm: theme.darkAlgorithm,
        token: dark.token,
      });

      // Nested providers can recreate an equal effective theme on re-render.
      render({ ...dark, token: { ...dark.token } });
      expect(instance.setConfigProviderTheme).toHaveBeenCalledTimes(2);
      expect(initialized).toHaveBeenCalledTimes(mounts);
      expect(instance.destroy).not.toHaveBeenCalled();
    } finally {
      act(() => root.unmount());
    }
  },
);

it.each([false, true])(
  'forwards undefined to restore defaults on the same mounted control (StrictMode: %s)',
  (strict) => {
    const root = createRoot(document.createElement('div'));
    const initialized = vi.fn<(designer: DesignerComponent) => void>();
    // Keep the provider hierarchy stable: ConfigProvider itself changes its child
    // tree when its theme prop goes from defined to undefined, independently of the wrapper.
    const { ConfigContext } = ConfigProvider;
    function render(consumerTheme?: ThemeConfig) {
      const subtree = (
        <ConfigContext.Provider
          value={{
            iconPrefixCls: 'anticon',
            getPrefixCls: (suffix) => (suffix ? `ant-${suffix}` : 'ant'),
            theme: consumerTheme,
          }}
        >
          <Designer designerInitialized={initialized} />
        </ConfigContext.Provider>
      );
      act(() =>
        root.render(strict ? <StrictMode>{subtree}</StrictMode> : subtree),
      );
    }
    try {
      render();
      const instance = initialized.mock.lastCall![0];
      const mounts = initialized.mock.calls.length;
      expect(instance.setConfigProviderTheme).toHaveBeenCalledExactlyOnceWith(
        undefined,
      );
      render(light);
      render();
      expect(instance.setConfigProviderTheme).toHaveBeenCalledTimes(3);
      expect(instance.setConfigProviderTheme).toHaveBeenNthCalledWith(2, light);
      expect(instance.setConfigProviderTheme).toHaveBeenLastCalledWith(
        undefined,
      );
      expect(initialized).toHaveBeenCalledTimes(mounts);
      expect(instance.destroy).not.toHaveBeenCalled();
    } finally {
      act(() => root.unmount());
    }
  },
);

it('uses the separate consumer theme channel when the Designer supports it', () => {
  const root = createRoot(document.createElement('div'));
  const initialized = vi.fn<(designer: DesignerComponent) => void>();
  const consumerSetter = vi.fn();
  bridge.consumerSetter = consumerSetter;
  const { ConfigContext } = ConfigProvider;
  function render(consumerTheme?: ThemeConfig) {
    act(() =>
      root.render(
        <ConfigContext.Provider
          value={{
            iconPrefixCls: 'anticon',
            getPrefixCls: (suffix) => (suffix ? `ant-${suffix}` : 'ant'),
            theme: consumerTheme,
          }}
        >
          <Designer designerInitialized={initialized} />
        </ConfigContext.Provider>,
      ),
    );
  }
  try {
    render(light);
    const instance = initialized.mock.lastCall![0];
    render(dark);
    render();
    expect(consumerSetter.mock.calls).toEqual([[light], [dark], [undefined]]);
    expect(instance.setConfigProviderTheme).not.toHaveBeenCalled();
    expect(initialized).toHaveBeenCalledOnce();
  } finally {
    act(() => root.unmount());
    bridge.consumerSetter = undefined;
  }
});
