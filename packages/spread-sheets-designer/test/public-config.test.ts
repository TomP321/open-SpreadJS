// @vitest-environment jsdom
import { act } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  CommandNames,
  DefaultConfig,
  Designer,
  FileType,
  GC,
  ToolBarModeConfig,
  type CommandMap,
  type CommandState,
  type CommandType,
  type IActivationKey,
  type IButtonGroup,
  type ICommand,
  type ICommandGroup,
  type IDesignerCommandContext,
  type IDesignerConfig,
  type IRibbonPanel,
  type IRibbonPanelConfig,
  type ISidePanel,
  type IListItemData,
  type IListSubItemData,
  type IListGroupItemData,
  type IColorGroup,
  type IconType,
  type RuleType,
  type IRegistry,
} from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();

async function withDesigner(
  config: IDesignerConfig,
  run: (designer: Designer) => void,
) {
  const host = document.createElement('div');
  document.body.append(host);
  await act(async () => {
    const designer = new Designer(host, config);
    try {
      await designer.waitForDefaultTemplateLoaded();
      run(designer);
    } finally {
      designer.destroy();
      host.remove();
    }
  });
}

describe('public Designer configuration', () => {
  it('dispatches a custom ribbon command and preserves default configuration', async () => {
    const type: CommandType = 'button';
    const write: ICommand = {
      commandName: 'writeCell',
      text: 'Scrivi',
      type,
      execute: (context: IDesignerCommandContext, _propertyName, value) => {
        context.getWorkbook().getActiveSheet().setValue(0, 0, value);
      },
      getState: (): CommandState => ({ enabled: true, text: 'Scrivi' }),
    };
    const commandMap: CommandMap = { writeCell: write };
    const commandGroup: ICommandGroup = {
      commands: ['writeCell', CommandNames.FontWeight],
    };
    const group: IButtonGroup = { label: 'Azioni', commandGroup };
    const panel: IRibbonPanel = {
      id: 'custom',
      text: 'Azioni',
      buttonGroups: [group],
    };
    const ribbon: IRibbonPanelConfig = { panels: [panel], ribbonHeight: 90 };
    const key: IActivationKey = { key: 'w', ctrlKey: true };
    const sidePanel: ISidePanel = {
      position: 'right',
      uiTemplate: 'customPanel',
    };
    const config: IDesignerConfig = {
      ribbon,
      commandMap,
      sidePanels: [sidePanel],
      keyboard: { commands: [{ ...key, commandName: 'writeCell' }] },
    };
    await withDesigner(config, (designer) => {
      expect(designer.getConfig().ribbon).toEqual(ribbon);
      expect(designer.getConfig().keyboard).toEqual(config.keyboard);
      expect(designer.getConfig().sidePanels).toEqual([sidePanel]);
      expect(designer.getCommand('writeCell')).toMatchObject(write);
      expect(designer.getCommandState('writeCell')).toMatchObject({
        enabled: true,
        text: 'Scrivi',
      });
      expect(designer.executeCommand('writeCell', undefined, 'Pronto')).toBe(
        true,
      );
      expect(designer.getWorkbook().getActiveSheet().getValue(0, 0)).toBe(
        'Pronto',
      );
      expect(designer.getCommand(CommandNames.FontWeight)).toBeDefined();
      expect(designer.executeCommand('unregisteredCustom')).toBe(false);
      expect(DefaultConfig.commandMap?.writeCell).toBeUndefined();
      designer.activeRibbonTab('custom');
      designer.setConfig(ToolBarModeConfig);
      expect(designer.getConfig().ribbon).toEqual(ToolBarModeConfig.ribbon);
      expect(designer.activeRibbonTab()).toBe('home');
      expect(designer.getCommand('writeCell')).toBeUndefined();
    });
  });

  it('preserves nested list values in a configured dropdown', async () => {
    const item: IListItemData = { text: 'Dieci', value: 10, disabled: true };
    const subItem: IListSubItemData = { text: 'Numeri', items: [item] };
    const group: IListGroupItemData = { text: 'Valori', children: [subItem] };
    const config: IDesignerConfig = {
      commandMap: {
        customList: {
          commandName: 'customList',
          type: 'dropdown',
          dropdownList: [group],
        },
      },
    };
    await withDesigner(config, (designer) => {
      expect(designer.getCommand('customList')).toMatchObject({
        dropdownList: [group],
      });
      expect(designer.getCommand('customList')).not.toBe(
        config.commandMap?.customList,
      );
    });
  });

  it('exports file codes on both the module and registered namespace', () => {
    expect(FileType).toMatchObject({
      Json: 1,
      Excel: 2,
      Csv: 3,
      SJS: 4,
      XLSM: 5,
      XLTM: 6,
      XLTX: 7,
    });
    expect(GC.Spread.Sheets).toHaveProperty('Designer.FileType', FileType);
  });

  it('keeps the descriptive palette, format and registry contracts', () => {
    expectTypeOf<IColorGroup>().toEqualTypeOf<{
      name: string;
      colors: string[][];
    }>();
    expectTypeOf<IconType>().toEqualTypeOf<
      'foreColor' | 'backColor' | 'sparklineColor'
    >();
    expectTypeOf<RuleType>().toEqualTypeOf<
      'Defaults' | 'Float' | 'Currency' | 'Percent'
    >();
    expectTypeOf<IRegistry>().toEqualTypeOf<{ values: Map<string, unknown> }>();
  });
});
