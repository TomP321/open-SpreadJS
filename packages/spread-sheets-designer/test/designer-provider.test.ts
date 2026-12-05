// @vitest-environment jsdom
import { act, createElement, StrictMode, useContext, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  Designer,
  DesignerContext,
  DesignerProvider,
  useDesignerControls,
  useDesignerVersion,
} from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('public Designer provider and hooks', () => {
  it('throws when either hook is used outside a provider', () => {
    const Controls: FC = () => {
      useDesignerControls();
      return null;
    };
    const Revision: FC = () => {
      useDesignerVersion();
      return null;
    };
    expect(() => renderToString(createElement(Controls))).toThrow(
      'Designer context is missing',
    );
    expect(() => renderToString(createElement(Revision))).toThrow(
      'Designer context is missing',
    );
  });

  it('scopes controls, subscribes only on request and releases the subscription in StrictMode', async () => {
    stubCanvas2d();
    const firstHost = document.createElement('div');
    const secondHost = document.createElement('div');
    const consumerHost = document.createElement('div');
    document.body.append(firstHost, secondHost, consumerHost);
    const root = createRoot(consumerHost);
    let first!: Designer;
    let second!: Designer;
    await act(async () => {
      first = new Designer(firstHost);
      second = new Designer(secondHost);
      await Promise.all([
        first.waitForDefaultTemplateLoaded(),
        second.waitForDefaultTemplateLoaded(),
      ]);
    });

    const originalSubscribe = first.subscribe;
    const releases = vi.fn();
    const subscribe = vi
      .spyOn(first, 'subscribe')
      .mockImplementation((callback) => {
        const unsubscribe = originalSubscribe(callback);
        return () => {
          releases();
          unsubscribe();
        };
      });
    const outerRender = vi.fn();
    const controlsRender = vi.fn();
    const revisionRender = vi.fn();
    const Outer: FC = () => {
      outerRender(useDesignerControls(), useContext(DesignerContext));
      return null;
    };
    const Controls: FC = () => {
      const controls = useDesignerControls();
      controlsRender(controls);
      return createElement(
        'button',
        {
          onClick: () =>
            controls.getWorkbook().getActiveSheet().setValue(0, 0, 'Scoped'),
        },
        'Write',
      );
    };
    const Revision: FC = () => {
      const revision = useDesignerVersion();
      revisionRender(revision);
      return createElement('output', null, revision);
    };
    try {
      // Installing the spy changes the subscription function identity. Let the
      // already mounted imperative shell rebind before counting consumer subscriptions.
      await act(async () => first.invalidateNow());
      const shellSubscriptions =
        subscribe.mock.calls.length - releases.mock.calls.length;
      await act(async () =>
        root.render(
          createElement(
            StrictMode,
            null,
            createElement(
              DesignerProvider,
              { designer: second },
              createElement(Outer),
              createElement(
                DesignerProvider,
                { designer: first },
                createElement(Controls),
                createElement(Revision),
              ),
            ),
          ),
        ),
      );
      expect(outerRender).toHaveBeenLastCalledWith(second, second);
      expect(controlsRender).toHaveBeenLastCalledWith(first);
      expect(subscribe.mock.calls.length - releases.mock.calls.length).toBe(
        shellSubscriptions + 1,
      );
      await act(async () => consumerHost.querySelector('button')!.click());
      expect(first.getWorkbook().getActiveSheet().getValue(0, 0)).toBe(
        'Scoped',
      );
      expect(second.getWorkbook().getActiveSheet().getValue(0, 0)).not.toBe(
        'Scoped',
      );

      const controlsRenders = controlsRender.mock.calls.length;
      const revisionRenders = revisionRender.mock.calls.length;
      await act(async () => first.invalidateNow());
      expect(controlsRender).toHaveBeenCalledTimes(controlsRenders);
      expect(revisionRender.mock.calls.length).toBeGreaterThan(revisionRenders);
      expect(consumerHost.querySelector('output')?.textContent).toBe(
        String(first.getVersion()),
      );

      await act(async () => root.unmount());
      expect(subscribe.mock.calls.length - releases.mock.calls.length).toBe(
        shellSubscriptions,
      );
      // The provider is not the owner of the Designer or its workbook.
      expect(firstHost.contains(first.sheetHost)).toBe(true);
      expect(first.getWorkbook().getActiveSheet().getValue(0, 0)).toBe(
        'Scoped',
      );
      const rendersAfterUnmount = revisionRender.mock.calls.length;
      await act(async () => first.invalidateNow());
      expect(revisionRender).toHaveBeenCalledTimes(rendersAfterUnmount);
    } finally {
      await act(async () => {
        root.unmount();
        subscribe.mockRestore();
        first.destroy();
        second.destroy();
      });
      firstHost.remove();
      secondHost.remove();
      consumerHost.remove();
    }
  });
});
