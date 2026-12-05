import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import { chartInternals } from '../core-internals.ts';
import type { ContextItem, ContextSubItem, ContextMenuState } from './types.ts';
import { cm } from './labels.ts';

export function chartItems(
  d: Designer,
  sheet: Worksheet,
  menu: ContextMenuState,
): ContextItem[] {
  const chart = sheet.charts.get(String(menu.objectName ?? ''));
  const keep = (): void => {
    for (const item of sheet.charts.all())
      item.isSelected(item.name() === menu.objectName);
  };
  const sub = (
    label: string,
    action: () => void,
    disabled = false,
    icon?: string,
  ): ContextSubItem => ({
    id: label.toLowerCase(),
    label,
    disabled,
    icon,
    action: () => {
      keep();
      action();
    },
  });
  return [
    {
      id: 'cutChart',
      label: cm('cut'),
      menuName: 'floatingObjectCut',
      icon: 'ribbon-button-cut',
      action: () => {
        keep();
        d.executeChartCommand('cut');
      },
    },
    {
      id: 'copyChart',
      label: cm('copy'),
      menuName: 'floatingObjectCopy',
      icon: 'ribbon-button-copy',
      action: () => {
        keep();
        d.executeChartCommand('copy');
      },
    },
    {
      id: 'resetChartStyle',
      label: cm('resetToMatchStyle'),
      menuName: 'resetChartColor',
      icon: 'context-chart-reset',
      action: () => {
        keep();
        chart?.colorScheme(undefined);
        chartInternals(chart)?.chartAreaStyle({
          fill: '#ffffff',
          stroke: '#d9d9d9',
        });
        d.invalidate();
      },
    },
    {
      id: 'changeChartType',
      label: cm('changeChartType'),
      menuName: 'changeChartTypeDialog',
      icon: 'context-chart-type',
      action: () => {
        keep();
        d.showChangeChartTypeDialog(chart);
      },
    },
    {
      id: 'selectChartData',
      label: cm('selectData'),
      menuName: 'selectChartDataDialog',
      icon: 'context-chart-selectdata',
      action: () => {
        keep();
        d.showSelectDataDialog(chart);
      },
    },
    {
      id: 'moveChart',
      label: cm('moveChart'),
      menuName: 'moveChartDialog',
      icon: 'context-chart-move',
      action: () => {
        keep();
        d.showMoveChartDialog(chart);
      },
    },
    // Known gap (docs/STATUS.md T51): the trial names this row per hit zone inside the chart
    // ("Format Chart Area..." / "Format Plot Area..." / "Format Data Series..."); we use the
    // chart-area name (verified against the paired gate's probe zone).
    {
      id: 'formatChartArea',
      label: cm('formatChartArea'),
      menuName: 'formatChart',
      icon: 'context-chart-formatseries',
      action: () => {
        keep();
        d.showFormatChartAreaDialog(chart);
      },
    },
    {
      id: 'chartGroup',
      label: cm('group'),
      menuName: 'groupShape',
      icon: 'context-chart-group',
      submenu: [
        sub('Group', () => d.invalidate(), true, 'ribbon-button-shape-group'),
        sub(
          'Ungroup',
          () => d.invalidate(),
          true,
          'ribbon-button-shape-ungroup',
        ),
      ],
    },
    {
      id: 'bringChartForward',
      label: cm('bringForward'),
      menuName: 'ctxBringShapeForwardGroup',
      icon: 'ribbon-button-shape-bring-forward',
      submenu: [
        sub(
          'Bring Forward',
          () => {
            d.executeChartCommand('bringForward');
          },
          false,
          'context-sub-bring-forward',
        ),
        sub(
          'Bring To Front',
          () => {
            d.executeChartCommand('bringToFront');
          },
          false,
          'context-sub-bring-to-front',
        ),
      ],
    },
    {
      id: 'sendChartBackward',
      label: cm('sendBackward'),
      menuName: 'ctxSendShapeBackwardGroup',
      icon: 'ribbon-button-shape-send-backward',
      submenu: [
        sub(
          'Send Backward',
          () => {
            d.executeChartCommand('sendBackward');
          },
          false,
          'context-sub-send-backward',
        ),
        sub(
          'Send To Back',
          () => {
            d.executeChartCommand('sendToBack');
          },
          false,
          'context-sub-send-to-back',
        ),
      ],
    },
    {
      id: 'saveChartPicture',
      label: cm('saveAsPicture'),
      menuName: 'saveAsPicture',
      action: () => {
        keep();
        d.saveChartAsPicture(chart);
      },
    },
  ];
}
