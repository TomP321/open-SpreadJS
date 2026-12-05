// @vitest-environment jsdom
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('Designer shell keyboard lifecycle', () => {
  let host: HTMLDivElement;
  let designer: Designer;

  beforeEach(async () => {
    stubCanvas2d();
    host = document.createElement('div');
    document.body.append(host);
    await act(async () => {
      designer = new Designer(host);
      await designer.waitForDefaultTemplateLoaded();
    });
  });

  afterEach(async () => {
    await act(async () => designer.destroy());
    host.remove();
  });

  it('keeps one global shortcut listener across renders and releases it on destroy', async () => {
    const calculate = vi.spyOn(designer, 'calculate');
    const sheetHost = designer.sheetHost;
    const recalculate = (shiftKey = false) =>
      act(() => {
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'F9',
            shiftKey,
            bubbles: true,
            cancelable: true,
          }),
        );
      });

    expect(host.contains(sheetHost)).toBe(true);
    recalculate();
    expect(calculate).toHaveBeenCalledExactlyOnceWith(true);

    await act(async () =>
      designer.setConfigProviderTheme({ token: { fontSize: 20 } }),
    );
    expect(host.contains(sheetHost)).toBe(true);
    recalculate(true);
    expect(calculate.mock.calls).toEqual([[true], [false]]);

    await act(async () => designer.destroy());
    expect(host.contains(sheetHost)).toBe(false);
    recalculate();
    expect(calculate.mock.calls).toEqual([[true], [false]]);
  });

  it('handles F10 in both capture phases before the target and releases both listeners', async () => {
    const target = document.createElement('button');
    document.body.append(target);
    const onTarget = vi.fn();
    target.addEventListener('keydown', onTarget);
    target.addEventListener('keypress', onTarget);
    const press = (type: string) => {
      const event = new KeyboardEvent(type, {
        key: 'F10',
        bubbles: true,
        cancelable: true,
      });
      act(() => target.dispatchEvent(event));
      return event;
    };
    try {
      expect(press('keydown').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(host);
      expect(press('keypress').defaultPrevented).toBe(true);
      expect(onTarget).not.toHaveBeenCalled();

      await act(async () => designer.destroy());
      // Keep an eligible shell target so a leaked capture listener would still act.
      host.classList.add('gc-designer-container');
      expect(press('keydown').defaultPrevented).toBe(false);
      expect(press('keypress').defaultPrevented).toBe(false);
      expect(onTarget).toHaveBeenCalledTimes(2);
    } finally {
      target.remove();
    }
  });
});
