// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 159 (live both-sides probe `.probe/f159/w10-nm-crud.json`, apps/designer-compare): the trial's
 * Edit Name dialog is titled "Edit Name" but its refer-to field keeps the accessibility name
 * "New Name - Refer to:" (the New Name dialog: the same text). Ours used the dialog title
 * ("Edit Name - Refer to:").
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
const roots: any[] = [];
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  host.remove();
});

describe('TASK 159 Edit Name dialog accessibility name (trial parity)', () => {
  for (const [title, label] of [
    ['New Name', 'New Name - Refer to:'],
    ['Edit Name', 'New Name - Refer to:'],
  ] as const) {
    it(`the "${title}" dialog's refer-to field is named "${label}"`, () => {
      const template = extraTemplates.find(
        (entry) => entry.templateName === 'newNameTemplate',
      )!;
      expect(template).toBeTruthy();
      const designer: any = {
        dialog: {
          name: 'newName',
          template,
          data: {
            name: 'Sales',
            scope: 'Workbook',
            scopes: ['Workbook'],
            refersTo: '=Data!$A$1',
            comment: '',
            dialogTitle: title,
          },
        },
        resources: englishResources,
        closeDialog: vi.fn(),
        invalidate: vi.fn(),
      };
      const root = createRoot(host);
      roots.push(root);
      act(() => root.render(React.createElement(DialogHost, { designer })));
      const input = host.querySelector(
        'input.gc-name-refers, .gc-name-refers input, .gc-range-picker-editor input',
      ) as HTMLInputElement;
      expect(input).toBeTruthy();
      expect(input.getAttribute('aria-label')).toBe(label);
    });
  }
});
