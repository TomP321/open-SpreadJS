/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 149 round-4 battery fixes (dialog-option battery, apps/designer-compare `?side=official`
 * vs `?side=ours`, battery key cited per test).
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { applyDataValidation } from '../lib/commands/data-actions.ts';
import { validationDefaults } from '../lib/dialogs/extra-templates.ts';
import { ValidationCriteria } from '../lib/dialogs/DialogHost.tsx';
import { ValidationHighlightBody } from '../lib/dialogs/DataDialogs.tsx';
import { PaletteGrid, PATTERN_STYLES } from '../lib/dialogs/FormatDialog.tsx';
import { CfQuickRuleBody } from '../lib/dialogs/CfQuickRuleDialog.tsx';
import { resolveText } from '../lib/resolve.ts';
import { englishResources } from '../lib/resources.ts';

function context(): { d: any; wb: any; sheet: any } {
  const wb = new GC.Spread.Sheets.Workbook();
  const sheet = wb.getActiveSheet();
  sheet.name('Data');
  const rows = [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ];
  rows.forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
  sheet.setActiveCell(1, 1);
  sheet.setSelection(1, 1, 4, 2);
  const d = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    getWorkbook: () => wb,
    invalidate: () => undefined,
    resources: englishResources,
  });
  return { d, wb, sheet };
}
const validationsOf = (wb: any): string =>
  JSON.stringify(wb.toJSON().sheets.Data.validations ?? null);
const body = (node: React.ReactElement): string => renderToString(node);

describe('DV dialog draft defaults (ex/dv-highlight hl-dogear-ok / hl-icon-ok)', () => {
  it('the draft carries no highlight position — the combo default (4) is display-only', () => {
    expect('highlightPosition' in validationDefaults).toBe(false);
  });
  it('the dog-ear highlight stores position 0 when the combo was never touched', () => {
    const { d, wb } = context();
    applyDataValidation(d, {
      ...validationDefaults,
      highlightType: 1,
      highlightColor: '#FF0000',
    });
    expect(JSON.parse(validationsOf(wb))[0].highlightStyle).toBe(
      '{"type":1,"color":"#FF0000","position":0}',
    );
  });
  it('the icon highlight keeps its displayed default position 4 and an empty image', () => {
    const { d, wb } = context();
    applyDataValidation(d, {
      ...validationDefaults,
      highlightType: 2,
      highlightColor: '#FF0000',
    });
    expect(JSON.parse(validationsOf(wb))[0].highlightStyle).toBe(
      '{"type":2,"color":"#FF0000","position":4,"image":""}',
    );
  });
});

describe('DV Select Icon gallery (ex/dv-highlight hl-icon-cancel, official)', () => {
  it('the gallery has no own OK/Cancel button — only icon items and the X', () => {
    const { d } = context();
    const html = body(
      React.createElement(ValidationHighlightBody, {
        designer: d,
        data: { highlightType: 2, iconPickerOpen: true },
        update: () => undefined,
      }),
    );
    expect(html).toContain('Select Icon');
    expect(html).not.toContain('Cancel');
    expect(html).not.toContain('OK');
  });
});

describe('DV Settings "Data:" operator combo (ex/dv-settings allow-custom-ok / allow-list-ok, official)', () => {
  it('stays visible for Allow=Custom (showing "between") next to the Formula: field', () => {
    const { d } = context();
    const html = body(
      React.createElement(ValidationCriteria, {
        designer: d,
        data: { validationType: 'Custom' },
        update: () => undefined,
      }),
    );
    expect(html).toContain('Data:');
    expect(html).toContain('between');
    expect(html).toContain('Formula:');
  });
  it('stays visible for Allow=List next to the Source: field', () => {
    const { d } = context();
    const html = body(
      React.createElement(ValidationCriteria, {
        designer: d,
        data: { validationType: 'List' },
        update: () => undefined,
      }),
    );
    expect(html).toContain('Data:');
    expect(html).toContain('between');
    expect(html).toContain('Source:');
  });
});

describe('Format Cells color dropdown (ex/fc-border color-nocolor-ok / -cancel, official)', () => {
  it('lists Theme Colors / Standard Colors groups and the No Color + More Colors... footer', () => {
    const html = body(
      React.createElement(PaletteGrid, {
        gc: GC as any,
        onPick: () => undefined,
        onNoColor: () => undefined,
        onMoreColors: () => undefined,
      }),
    );
    expect(html).toContain('Theme Colors');
    expect(html).toContain('Standard Colors');
    expect(html).toContain('No Color');
    expect(html).toContain('More Colors...');
    // the "No Color" item is the accessible target the battery clicks
    expect(html).toContain('aria-label="No Color"');
  });
});

describe('Format Cells Fill pattern combo (enum/format-cells Fill "Pattern Style:", ex/fc-fill pattern-gray125-ok)', () => {
  it('names the gray patterns like the trial: "12.5% Gray" / "6.25% Gray" (5th option = pattern type 5)', () => {
    expect(PATTERN_STYLES[4].name).toBe('12.5% Gray');
    expect(PATTERN_STYLES[4].type).toBe(5);
    expect(PATTERN_STYLES[5].name).toBe('6.25% Gray');
    const en = (key: string): string =>
      resolveText(`\${res.dialogs.${key}}`, englishResources);
    expect(en('n125Gray')).toBe('12.5% Gray');
    expect(en('n625Gray')).toBe('6.25% Gray');
  });
});

describe('CF quick-rule value editor (enum/cf-greater (single) controls, official)', () => {
  it('names the value input and its range button with the dialog caption, and the format-style combo has NO accessible name', () => {
    const { d } = context();
    const html = body(
      React.createElement(CfQuickRuleBody, {
        designer: d,
        data: { kind: 'greaterThan' },
        update: () => undefined,
      }),
    );
    expect(html).toContain('aria-label="Greater Than"');
    expect(html).not.toContain('aria-label="with"');
  });
});
