// @vitest-environment jsdom
import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { TabColorEditor } from '../lib/dialogs/DialogHost.tsx';
import { hslChannels } from '../lib/dialogs/hsl-channels.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('starts with empty channels and selects a color using lightness and spectrum', () => {
  const host = document.createElement('div');
  const root = createRoot(host);
  function Editor(): React.ReactElement {
    const [data, setData] = useState<Record<string, unknown>>({
      red: '',
      green: '',
      blue: '',
    });
    return React.createElement(TabColorEditor, {
      data,
      update: (key, value) =>
        setData((previous) => ({ ...previous, [key]: value })),
    });
  }
  act(() => root.render(React.createElement(Editor)));
  const inputs = Array.from(host.querySelectorAll('input'));
  expect(inputs.map((input) => input.value)).toEqual(['', '', '']);
  const handle = host.querySelector<HTMLElement>(
    '[role=slider][aria-label=Lightness]',
  )!;
  const slider = handle.closest<HTMLElement>('.gc-tab-color-lightness')!;
  const spectrum = host.querySelector<HTMLElement>(
    '[aria-label="Color spectrum"]',
  )!;
  slider.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      width: 10,
      height: 160,
      right: 10,
      bottom: 160,
    }) as DOMRect;
  spectrum.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 160 }) as DOMRect;
  act(() =>
    slider.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, clientY: 80 }),
    ),
  );
  act(() =>
    document.dispatchEvent(
      new MouseEvent('mouseup', { bubbles: true, clientY: 80 }),
    ),
  );
  act(() =>
    spectrum.dispatchEvent(
      new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }),
    ),
  );
  expect(inputs.map((input) => input.value)).toEqual(['255', '0', '0']);
  act(() =>
    spectrum.dispatchEvent(
      new MouseEvent('pointermove', {
        bubbles: true,
        buttons: 1,
        clientX: 100,
        clientY: 0,
      }),
    ),
  );
  expect(inputs.map((input) => input.value)).toEqual(['0', '255', '255']);
  act(() =>
    handle.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, clientY: 80 }),
    ),
  );
  act(() =>
    document.dispatchEvent(
      new MouseEvent('mousemove', { bubbles: true, buttons: 1, clientY: 160 }),
    ),
  );
  expect(inputs.map((input) => input.value)).toEqual(['0', '0', '0']);
  act(() =>
    document.dispatchEvent(
      new MouseEvent('mouseup', { bubbles: true, clientY: 160 }),
    ),
  );
  act(() => root.unmount());
});

it('keeps HSL sectors, hue wrap, and integer channel rounding', () => {
  expect(
    [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1].map((h) =>
      hslChannels({ h, s: 1, l: 0.5 }),
    ),
  ).toEqual([
    [255, 0, 0],
    [255, 255, 0],
    [0, 255, 0],
    [0, 255, 255],
    [0, 0, 255],
    [255, 0, 255],
    [255, 0, 0],
  ]);
  expect(hslChannels({ h: 0.3, s: 0, l: 0.5 })).toEqual([128, 128, 128]);
  expect(hslChannels({ h: 0.3, s: 1, l: 0 })).toEqual([0, 0, 0]);
  expect(hslChannels({ h: 0.3, s: 1, l: 1 })).toEqual([255, 255, 255]);
});

it('preserves manual RGB strings and empty values independently of picker values', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  let data: Record<string, unknown> = {
    red: '',
    green: '',
    blue: '',
    pickerSelected: true,
  };
  const render = () =>
    root.render(
      React.createElement(TabColorEditor, {
        data,
        update: (key, value) => {
          data = { ...data, [key]: value };
          render();
        },
      }),
    );
  act(render);
  const edit = (label: string, value: string) => {
    const input = host.querySelector<HTMLInputElement>(
      `input[aria-label="${label}:"]`,
    )!;
    expect(input.type).toBe('number');
    expect(input.min).toBe('0');
    expect(input.max).toBe('255');
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  edit('Red', '18');
  edit('Green', '52');
  edit('Blue', '86');
  expect(data).toEqual({
    red: '18',
    green: '52',
    blue: '86',
    pickerSelected: false,
  });
  edit('Red', '');
  expect(data.red).toBe('');
  expect(
    host.querySelector<HTMLInputElement>('input[aria-label="Red:"]')!.value,
  ).toBe('');
  act(() => root.unmount());
  host.remove();
});
