// @vitest-environment jsdom
import React, { act, useState, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { formatThreadTimestamp } from '../lib/ui-date-format.ts';
import { ThreadReplyRow } from '../lib/thread-reply-row.tsx';
import { PivotGroupingBody } from '../lib/pivot-ui/grouping.tsx';
import type { DesignerApi, DialogData } from '../lib/designer-api.ts';
import { DesignerContext } from '../lib/store.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const manager = GC.Spread.Common.CultureManager;
const cases = [
  {
    culture: 'en-US',
    timestamp: '2/29/2024 1:05 PM',
    start: '2/29/2024',
    end: '3/5/2024',
  },
  {
    culture: 'it-IT',
    timestamp: '29/02/2024 13:05',
    start: '29/02/2024',
    end: '05/03/2024',
  },
];

describe('Designer UI dates', () => {
  let previousCulture: string;
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let data: DialogData;

  beforeEach(() => {
    previousCulture = manager.culture();
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    manager.culture(previousCulture);
  });

  function renderGrouping(initial: DialogData): void {
    // The grouping body only consumes the fixture's namespace from this context.
    const designer = { gc: GC } as unknown as DesignerApi;
    const Harness: FC = () => {
      const [state, setState] = useState(initial);
      data = state;
      return React.createElement(
        DesignerContext.Provider,
        { value: designer },
        React.createElement(PivotGroupingBody, {
          data: state,
          update: (key, value) => {
            if (key) setState((previous) => ({ ...previous, [key]: value }));
          },
        }),
      );
    };
    act(() => root.render(React.createElement(Harness)));
  }

  it.each(cases)(
    'formats a local reply timestamp in $culture',
    ({ culture, timestamp }) => {
      manager.culture(culture);
      const createdAt = new Date(2024, 1, 29, 13, 5);
      expect(formatThreadTimestamp(createdAt, GC)).toBe(timestamp);
      expect(formatThreadTimestamp(createdAt.toISOString(), GC)).toBe(
        timestamp,
      );
      // ThreadReplyRow reads the injected namespace and resource lookups from the context.
      const designer = { gc: GC, resources: {} } as unknown as DesignerApi;
      const reply: GC.Spread.Sheets.ThreadedComments.IReply = {
        createdAt,
        authorId: 'Tester',
        message: [
          {
            type: GC.Spread.Sheets.ThreadedComments.ContentType.text,
            value: 'Note',
          },
        ],
      };
      act(() =>
        root.render(
          React.createElement(
            DesignerContext.Provider,
            { value: designer },
            React.createElement(ThreadReplyRow, { reply }),
          ),
        ),
      );
      expect(host.textContent).toContain(timestamp);
      expect(createdAt.getTime()).toBe(new Date(2024, 1, 29, 13, 5).getTime());
    },
  );

  it.each(cases)(
    'shows and edits pivot dates in $culture without changing the canonical binding',
    async ({ culture, start, end }) => {
      manager.culture(culture);
      renderGrouping({
        kind: 'date',
        start: '2/29/2024',
        end: '3/5/2024',
        bys: [],
      });
      const startInput =
        host.querySelector<HTMLInputElement>('#gc-grouping-start')!;
      const endInput =
        host.querySelector<HTMLInputElement>('#gc-grouping-end')!;
      expect(startInput.value).toBe(start);
      expect(endInput.value).toBe(end);
      expect(data.start).toBe('2/29/2024');
      expect(data.end).toBe('3/5/2024');
      await act(async () => {
        startInput.click();
      });
      const day = document.querySelector<HTMLElement>('[title="2024-02-27"]');
      expect(day).not.toBeNull();
      await act(async () => {
        day!.click();
      });
      expect(data.start).toBe('2/27/2024');
      expect(startInput.value).toBe(
        culture === 'it-IT' ? '27/02/2024' : '2/27/2024',
      );
      expect(data.end).toBe('3/5/2024');
    },
  );

  it('leaves numeric grouping values as text bindings', () => {
    manager.culture('it-IT');
    renderGrouping({ kind: 'number', start: '50', end: '200', by: '10' });
    expect(
      host.querySelector<HTMLInputElement>('#gc-grouping-start')?.value,
    ).toBe('50');
    expect(
      host.querySelector<HTMLInputElement>('#gc-grouping-end')?.value,
    ).toBe('200');
    expect(host.querySelector('.ant-picker')).toBeNull();
    expect(data.start).toBe('50');
    expect(data.end).toBe('200');
  });
});
