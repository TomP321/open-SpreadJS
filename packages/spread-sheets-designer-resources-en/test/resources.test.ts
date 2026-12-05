/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { resources } from '../lib/main.ts';
import { getResources } from '@mescius/spread-sheets-designer';

describe('English resources package', () => {
  it('exposes the visible Home labels', () => {
    expect(resources.ribbon.home.bold).toBe('Bold');
    expect(resources.ribbon.home.paste).toBe('Paste');
    // Test both accepted legacy label keys; the alternate need not exist in today's static tree.
    const home: { conditionalFormat?: string; conditionFormat: string } =
      resources.ribbon.home;
    expect(home.conditionalFormat ?? home.conditionFormat).toBe(
      'Conditional Format',
    );
  });
  it('registers itself with the designer resource store', () => {
    expect((getResources().ribbon as any).home.bold).toBe('Bold');
  });
});
