// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 146 dialog parity structure fixes measured by the t146 battery
 * (apps/designer-compare, `?side=official` vs `?side=ours`, dumps .probe/t146/struct-*.json).
 * Each test cites its battery key. Render-level checks reproduce the exact DOM the battery reads.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { FormatDialogContent } from '../lib/dialogs/FormatDialog.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});
// jsdom lacks Range.getClientRects (the tab-strip width probe uses it) — stub one wide-enough rect.
(Range.prototype as any).getClientRects = () =>
  Object.assign([], { item: () => ({ x: 0, y: 0, width: 60, height: 20 }) });

function renderTab(
  tab: string,
  data: Record<string, unknown> = {},
): { host: HTMLElement; cleanup: () => void } {
  const host = document.createElement('div');
  document.body.append(host);
  const designer: any = {
    gc: GC,
    resources: {},
    dialog: { initialTab: tab },
    getWorkbook: () => new GC.Spread.Sheets.Workbook(),
    getCommand: () => ({ bold: {} }),
  };
  const root = createRoot(host);
  act(() => {
    root.render(
      React.createElement(FormatDialogContent, {
        designer,
        data: { ...data },
        update: () => undefined,
      }),
    );
  });
  return {
    host,
    cleanup: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('TASK 146 Format Cells Alignment widget (battery format-cells/formatCells tab "Alignment")', () => {
  it('the orientation dial is an unnamed role=button whose inner text is "Text ———"', () => {
    const { host, cleanup } = renderTab('alignment');
    const dial = host.querySelector('.gc-format-orientation-dial')!;
    expect(dial.getAttribute('role')).toBe('button');
    expect(dial.hasAttribute('aria-label')).toBe(false);
    expect((dial.textContent || '').trim()).toBe('Text \u2014\u2014\u2014');
    cleanup();
  });
  it('the vertical-text preview is one "T e x t" text run (battery line, not four letter lines)', () => {
    const { host, cleanup } = renderTab('alignment');
    const box = host.querySelector('.gc-format-vertical-text')!;
    expect(box.getAttribute('aria-label')).toBe('Text');
    const inner = box.querySelector('.gc-format-vertical-text-inner')!;
    expect(inner.textContent).toBe('T e x t');
    cleanup();
  });
});

describe('TASK 146 Format Cells Cell Button tab (battery format-cells/formatCells tab "Cell Button")', () => {
  it('toolbar buttons carry no disabled/aria-disabled state (trial keeps them plain enabled)', () => {
    const { host, cleanup } = renderTab('cellButton');
    for (const label of ['Move Up', 'Move Down']) {
      const btn = Array.from(host.querySelectorAll('button')).find(
        (b) => b.getAttribute('aria-label') === label,
      )!;
      expect(btn.disabled).toBe(false);
      expect(btn.getAttribute('aria-disabled')).toBeNull();
    }
    cleanup();
  });
  it('the property grid is visibility-hidden without a button, the src editor is display:none and the file input is role="none"', () => {
    const { host, cleanup } = renderTab('cellButton');
    const columns = host.querySelectorAll('.gc-format-buttons-column');
    expect(columns.length).toBe(2);
    for (const col of Array.from(columns))
      expect(col.classList.contains('gc-format-buttons-column-hidden')).toBe(
        true,
      );
    const src = host.querySelector('.gc-format-button-imagesrc')!;
    expect(src.classList.contains('gc-format-button-imagesrc-empty')).toBe(
      true,
    );
    const file = host.querySelector('input[type=file]')!;
    expect(file.getAttribute('role')).toBe('none');
    expect(file.hasAttribute('aria-label')).toBe(false);
    cleanup();
  });
  it('the empty editor defaults Width/ImageWidth/ImageHeight to 0 (battery val 0)', () => {
    const { host, cleanup } = renderTab('cellButton');
    for (const [label, value] of [
      ['Width', '0'],
      ['ImageWidth', '0'],
      ['ImageHeight', '0'],
    ] as const) {
      expect(
        (host.querySelector(`input[aria-label="${label}"]`) as HTMLInputElement)
          .value,
      ).toBe(value);
    }
    cleanup();
  });
});

describe('TASK 146 Format Cells Padding tab (battery format-cells/formatCells tab "Padding")', () => {
  it('Font Family is an editable combo: combobox + named input + caret button', () => {
    const { host, cleanup } = renderTab('padding');
    const combo = host.querySelector(
      '.gc-format-label-font-family-combo [role=combobox]',
    )!;
    const field = host.querySelector('input.gc-format-label-font-family')!;
    const caret = host.querySelector(
      'button[aria-label="Font Family"]:not([role=combobox])',
    );
    expect(combo.getAttribute('aria-label')).toBe('Font Family');
    expect(field.getAttribute('aria-label')).toBe('Font Family');
    expect(caret).toBeTruthy();
    cleanup();
  });
  it('Bold/Italic/Font Color expose named buttons and toggle states', () => {
    const { host, cleanup } = renderTab('padding');
    expect(
      host
        .querySelector('button[aria-label="Bold"]')
        ?.getAttribute('aria-pressed'),
    ).toBe('false');
    expect(
      host
        .querySelector('button[aria-label="Italic"]')
        ?.getAttribute('aria-pressed'),
    ).toBe('false');
    const color = host.querySelector('.gc-format-label-color')!;
    expect(color.tagName).toBe('BUTTON');
    expect(color.getAttribute('aria-label')).toBe('Font Color');
    expect(host.querySelector('.gc-format-label-color-combo')).toBeNull();
    cleanup();
  });
  it('the preview is a canvas (trial paints it; no DOM "Content" line)', () => {
    const { host, cleanup } = renderTab('padding');
    expect(
      host.querySelector('.gc-format-padding-preview canvas'),
    ).toBeTruthy();
    expect(host.textContent).not.toContain('Content');
    cleanup();
  });
});

describe('TASK 146 Format Cells Mask + Decoration tabs (battery tabs "Mask"/"Decoration")', () => {
  it('the Mask tab keeps the trial hidden list-editor textareas after Pattern and in Keyword List', () => {
    const { host, cleanup } = renderTab('mask');
    const hidden = host.querySelectorAll('textarea.gc-format-hidden-editor');
    expect(hidden.length).toBe(2);
    const pattern = host.querySelector('textarea.gc-format-mask-pattern')!;
    const nodes = Array.from(pattern.parentElement!.children);
    expect(nodes.indexOf(hidden[0])).toBe(nodes.indexOf(pattern) + 1); // right after the Pattern field
    expect(hidden[1].closest('.gc-format-mask-keywords')).toBeTruthy(); // the Keyword List panel's editor slot
    cleanup();
  });
  it('Decoration Delete has no disabled/aria-disabled state', () => {
    const { host, cleanup } = renderTab('decoration');
    const del = Array.from(host.querySelectorAll('button')).find(
      (b) => (b.textContent || '').trim() === 'Delete',
    )!;
    expect(del.disabled).toBe(false);
    expect(del.getAttribute('aria-disabled')).toBeNull();
    cleanup();
  });
});

import { PageSetupPage } from '../lib/dialogs/InsertDialogs.tsx';
import { InsertChartBody } from '../lib/dialogs/ChartTypeDialogs.tsx';
import { RuleManagerBody } from '../lib/dialogs/ConditionalFormattingDialogs.tsx';
import { FindOptions } from '../lib/dialogs/FindDialog.tsx';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';
import { showNewName } from '../lib/designer-data-dialogs.ts';
import { FindReplaceController } from '../lib/find.ts';

function renderNode(node: React.ReactElement): {
  host: HTMLElement;
  cleanup: () => void;
} {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  act(() => {
    root.render(node);
  });
  return {
    host,
    cleanup: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

describe('TASK 146 Page Setup page tab (battery page-setup/__pageSetup)', () => {
  it('First page number is a spinner with Increase/Decrease and the trial aria names', () => {
    const designer: any = { gc: GC, resources: {}, print: () => undefined };
    const { host, cleanup } = renderNode(
      React.createElement(PageSetupPage, {
        data: {
          draft: {
            scaling: 'adjust',
            adjust: 100,
            quality: 2,
            firstPage: 'Auto',
            paperName: 'Letter',
            orientation: 1,
          },
        },
        ctx: { designer },
        update: () => undefined,
      }),
    );
    const first = host.querySelector(
      'input[aria-label="First page number:"]',
    ) as HTMLInputElement;
    expect(first).toBeTruthy();
    expect(first.value).toBe('Auto');
    const spinButtons = Array.from(
      first
        .closest('.gc-ps-spin-first')!
        .querySelectorAll('button, [role=button]'),
    ).map((b) => b.getAttribute('aria-label'));
    expect(spinButtons).toContain('Increase');
    expect(spinButtons).toContain('Decrease');
    expect(
      (
        host.querySelector(
          'input[aria-label="% normal size"]',
        ) as HTMLInputElement
      ).value,
    ).toBe('100');
    const wide = host.querySelector(
      'input[aria-label="page wide"]',
    ) as HTMLInputElement;
    const tall = host.querySelector(
      'input[aria-label="tall"]',
    ) as HTMLInputElement;
    expect(wide.value).toBe(''); // trial: disabled fit spinners show empty
    expect(tall.value).toBe('');
    expect(
      host.querySelector('[role=combobox][aria-label="Paper size:"]'),
    ).toBeTruthy();
    cleanup();
  });
});

describe('TASK 146 Insert Chart body (battery table-chart/insertChart)', () => {
  it('tiles are not button controls; the two preview boxes are role=radio named by the selected ChartType', () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const designer: any = { gc: GC, resources: {}, getWorkbook: () => wb };
    const { host, cleanup } = renderNode(
      React.createElement(InsertChartBody, {
        designer,
        data: {},
        update: () => undefined,
      }),
    );
    expect(host.querySelectorAll('button.gc-chart-type-tile').length).toBe(0);
    expect(host.querySelectorAll('div.gc-chart-type-tile').length).toBe(3);
    const radios = Array.from(host.querySelectorAll('[role=radio]'));
    expect(radios.length).toBe(2);
    for (const radio of radios)
      expect(radio.getAttribute('aria-label')).toBe('columnClustered');
    expect(
      host.querySelectorAll('.gc-insert-chart-preview canvas').length,
    ).toBe(2);
    expect(host.textContent).not.toContain('Chart Title');
    cleanup();
  });
});

describe('TASK 146 CF rules manager + Paste Special chrome (battery cf/conditionFormatManageRule, paste/openPasteSpecialDialog)', () => {
  it('Move Up/Move Down carry no disabled/aria-disabled state', () => {
    const designer: any = {
      gc: GC,
      resources: {},
      getWorkbook: () => new GC.Spread.Sheets.Workbook(),
    };
    const { host, cleanup } = renderNode(
      React.createElement(RuleManagerBody, {
        designer,
        data: { rows: [], scope: 'selection' },
        update: () => undefined,
      }),
    );
    for (const label of ['Move Up', 'Move Down']) {
      // Accept the implicit button role as well as its explicit equivalent.
      const btn = Array.from(
        host.querySelectorAll('button, [role=button]'),
      ).find((b) => b.getAttribute('aria-label') === label)!;
      expect(btn.hasAttribute('disabled')).toBe(false);
      expect(btn.getAttribute('aria-disabled')).toBeNull();
    }
    cleanup();
  });
  it('the Paste Special template declares the sheet dialog chrome', () => {
    const tpl = extraTemplates.find(
      (t) => t.templateName === 'pasteSpecialDialogTemplate',
    ) as any;
    expect(tpl.chrome).toBe('sheet');
  });
});

describe('TASK 146 Find dialog Look-in options + WorkBook label (battery find-go/lookin dropdowns)', () => {
  it('Look in lists the trial targets: Values, Formulas, Cell Tags, Comments, Threaded Comments', () => {
    const designer: any = { gc: GC, resources: {} };
    const data: any = {
      optionsOpen: true,
      lookIn: 'formulas',
      within: 'sheet',
      searchOrder: 'rows',
      searchText: '',
      replaceText: '',
    };
    const { host, cleanup } = renderNode(
      React.createElement(FindOptions, {
        data,
        designer,
        update: () => undefined,
      }),
    );
    const combo = host.querySelector(
      '[role=combobox][aria-label="Look in:"]',
    ) as HTMLElement;
    act(() => {
      combo.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    const list = document.getElementById(
      combo.getAttribute('aria-controls') ?? '',
    );
    const options = Array.from(list!.querySelectorAll('[role=option]')).map(
      (o) => (o.textContent || '').trim(),
    );
    expect(options).toEqual([
      'Values',
      'Formulas',
      'Cell Tags',
      'Comments',
      'Threaded Comments',
    ]);
    cleanup();
  });
  it('the Within option reads "WorkBook" like the trial', async () => {
    const { englishResources } = await import('../lib/resources.ts');
    expect(englishResources.findDialog.workBook).toBe('WorkBook');
  });
});

describe('TASK 146 New Name prefill + Find/Replace scope (battery functions/defineName, find-go/replace)', () => {
  it('showNewName prefills the whole selection "=Data!$B$2:$C$5" and names the fields like the trial', () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.name('Data');
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 4, 2);
    let captured: any;
    const d: any = {
      getWorkbook: () => wb,
      dialog: undefined,
      resources: {},
      showDialog: (_n: string, data: any) => {
        captured = data;
      },
      showMessageBox: () => undefined,
      invalidate: () => undefined,
    };
    showNewName(d);
    expect(captured.refersTo).toBe('=Data!$B$2:$C$5');
    // Battery `functions/defineName` compares the VISIBLE title ("New Name" on both sides); the
    // New dialog reaches it through the template title (the TASK 108 probe keeps `dialogTitle`
    // undefined for New — only Edit overrides it with "Edit Name").
    const titleTpl = extraTemplates.find(
      (t) => t.templateName === 'newNameTemplate',
    ) as any;
    expect(captured.dialogTitle).toBeUndefined();
    expect(titleTpl.title).toBe('${res.dialogs.newName}');
    const tpl = extraTemplates.find(
      (t) => t.templateName === 'newNameTemplate',
    ) as any;
    const name = tpl.content
      .flatMap((row: any) => row.children ?? [row])
      .find((n: any) => n.bindingPath === 'name');
    expect(name.placeholder).toBe('${res.dialogs.name2}');
    const scope = tpl.content
      .flatMap((row: any) => row.children ?? [row])
      .find((n: any) => n.bindingPath === 'scope');
    expect(scope.ariaLabel).toBe('${res.dialogs.scope2}');
  });

  it('Replace scans the sheet like Find; both outcomes use the trial boxes', () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    const rows = [
      ['Region', 'Q1', 'Q2'],
      ['North', 120, 135],
      ['South', 90, 105],
      ['East', 75, 80],
      ['West', 110, 115],
    ];
    rows.forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
    const boxes: string[] = [];
    const d: any = {
      getWorkbook: () => wb,
      invalidate: () => undefined,
      resources: {},
      showMessageBox: (text: string) => {
        boxes.push(text);
      },
    };
    const controller = new FindReplaceController(d);
    const options: any = {
      searchText: 'West',
      replaceText: 'Ovest',
      within: 'sheet',
      searchOrder: 'rows',
      lookIn: 'formulas',
      matchCase: false,
      matchExactly: false,
      useWildcards: false,
      ignoreHidden: false,
      results: [],
    };
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 4, 2);
    expect(controller.findAll({ ...options }).length).toBe(1); // Find is not selection-scoped (battery replace OK)
    // TASK 149 (ex/replace replace-all-ok, official): Replace All is NOT selection-scoped — it
    // replaces West at A5 even while B2:C5 is selected (probed change-set `1.0.value West->Ovest`).
    expect(controller.replaceAll({ ...options })).toBe(1);
    expect(boxes[boxes.length - 1]).toBe('All done, We made 1 replacements.');
    expect(sheet.getValue(4, 0)).toBe('Ovest');
    // Replace All with an empty Replace with clears the cell (ex/replace-empty-with-ok: the trial's
    // JSON drops the cell entirely).
    expect(
      controller.replaceAll({
        ...options,
        searchText: 'Ovest',
        replaceText: '',
      }),
    ).toBe(1);
    expect(sheet.getValue(4, 0)).toBe(null);
  });
});
