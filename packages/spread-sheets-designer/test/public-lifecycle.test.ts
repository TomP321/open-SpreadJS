// @vitest-environment jsdom
import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Designer,
  GC,
  Spread,
  Data,
  Pivot,
  Events,
  installDesigner,
  findControl,
  getActiveDesigner,
} from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();
const designers: Designer[] = [];
function host(id: string): HTMLDivElement {
  const element = document.createElement('div');
  element.id = id;
  document.body.append(element);
  return element;
}
function mount(
  element: HTMLDivElement | string,
  workbook?: GC.Spread.Sheets.Workbook,
): Designer {
  const designer = new Designer(element, undefined, workbook);
  designers.push(designer);
  return designer;
}

afterEach(async () => {
  await act(async () =>
    designers
      .splice(0)
      .reverse()
      .forEach((designer) => designer.destroy()),
  );
  document.body.replaceChildren();
});

describe('public Designer lifecycle', () => {
  it('installs on the shared core and preserves namespace identity', () => {
    expect(Spread).toBe(GC.Spread);
    expect(Data).toBe(GC.Data);
    expect(Pivot).toBe(GC.Pivot);
    expect(installDesigner(GC)).toBe(GC);
    expect(GC.Spread.Sheets).toHaveProperty('Designer.Designer', Designer);
    expect(GC.Spread.Sheets).toHaveProperty('Designer.Events', Events);
    expect(installDesigner()).toBe(GC);
  });
  it('resolves the active host only and clears registration when destroyed', async () => {
    const firstHost = host('first-designer');
    const secondHost = host('second-designer');
    await act(async () => {
      mount(firstHost);
      const latest = mount(secondHost.id);
      await latest.waitForDefaultTemplateLoaded();
      expect(getActiveDesigner()).toBe(latest);
      expect(findControl(secondHost.id)).toBe(latest);
      expect(findControl(secondHost)).toBe(latest);
      expect(findControl(firstHost)).toBeUndefined();
      expect(findControl('missing-host')).toBeUndefined();
      latest.destroy();
      expect(getActiveDesigner()).toBeUndefined();
      expect(findControl(secondHost)).toBeUndefined();
    });
    expect(() => new Designer('missing-host')).toThrow(
      'Designer host not found',
    );
  });
  it('keeps a supplied workbook alive and stores data by instance', async () => {
    const workbook = new Spread.Sheets.Workbook(host('existing-workbook'));
    try {
      await act(async () => {
        const designer = mount(host('editor'), workbook);
        await designer.waitForDefaultTemplateLoaded();
        expect(designer.getWorkbook()).toBe(workbook);
        expect(designer.getData('missing')).toBeUndefined();
        designer.setData('selection', { row: 2 });
        expect(designer.getData('selection')).toEqual({ row: 2 });
        workbook.getActiveSheet().setValue(0, 0, 'retained');
        designer.destroy();
        expect(workbook.getActiveSheet().getValue(0, 0)).toBe('retained');
      });
    } finally {
      workbook.destroy();
    }
  });
  it('delivers initialization and file events and removes registered handlers', async () => {
    await act(async () => {
      const designer = mount(host('events-designer'));
      const reset = vi.fn();
      designer.bind(Events.DesignerResetDone, reset);
      designer.bind(Events.DesignerResetDone, reset);
      await designer.waitForDefaultTemplateLoaded();
      expect(reset).toHaveBeenCalledExactlyOnceWith({ designer });
      const loading = vi.fn();
      designer.bind(Events.FileLoading, loading);
      const loaded = vi.fn();
      designer.bind(Events.FileLoaded, loaded);
      designer.getWorkbook().getActiveSheet().setValue(0, 0, 'old');
      const file = new File(
        [JSON.stringify(designer.getWorkbook().toJSON())],
        'book.ssjson',
      );
      // jsdom omits File.text(); read the actual file bytes using its browser FileReader.
      if (!file.text)
        Object.defineProperty(file, 'text', {
          value: () =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = () => reject(reader.error);
              reader.readAsText(file);
            }),
        });
      designer.getWorkbook().getActiveSheet().setValue(0, 0, 'changed');
      await designer.openFile(file);
      expect(loading).toHaveBeenCalledExactlyOnceWith({
        designer,
        fileName: file.name,
      });
      expect(loaded).toHaveBeenCalledExactlyOnceWith({
        designer,
        fileName: file.name,
      });
      expect(designer.getWorkbook().getActiveSheet().getValue(0, 0)).toBe(
        'old',
      );
      loaded.mockClear();
      designer.newWorkbook();
      expect(loaded).toHaveBeenCalledExactlyOnceWith({
        designer,
        fileName: 'New Workbook',
      });
      expect(designer.getWorkbook().getActiveSheet().getValue(0, 0)).toBeNull();
      designer.unbind(Events.FileLoaded, loaded);
      designer.newWorkbook();
      expect(loaded).toHaveBeenCalledOnce();
    });
  });
});
