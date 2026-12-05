import { Button, Divider, Flex, theme } from 'antd';
import { useState } from 'react';
import type { FC, MouseEvent } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { currentMarginPreset } from '../../designer-state.ts';
import { printInfoInternals, printInfoOf } from '../../core-internals.ts';
import { MARGIN_PRESETS } from '../../page-setup.ts';
import {
  MARGIN_CANVAS_W,
  MARGIN_CARD_H,
  paintMarginsCards,
} from './margins-painter.ts';

export const MarginsMenu: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const [hovered, setHovered] = useState(-1);
  const sheet = designer.getWorkbook().getActiveSheet();
  const presetName = currentMarginPreset(sheet);
  const presetNames: (keyof typeof MARGIN_PRESETS)[] = [
    'Normal',
    'Wide',
    'Narrow',
  ];
  const presets = presetNames.map((name) => ({
    name,
    command: name,
    values: MARGIN_PRESETS[name],
  }));
  const effective = printInfoInternals(printInfoOf(sheet))._marginEffective();
  const customValues = {
    top: effective.top,
    bottom: effective.bottom,
    left: effective.left,
    right: effective.right,
    header: effective.header,
    footer: effective.footer,
  };
  // The custom card represents the current sheet, and clicking it only closes the gallery.
  const cards =
    presetName === 'Custom'
      ? [
          ...presets,
          { name: 'Custom Margins', command: '', values: customValues },
        ]
      : presets;
  const activeIndex = cards.findIndex(
    (card) =>
      card.name === (presetName === 'Custom' ? 'Custom Margins' : presetName),
  );
  const canvasHeight = cards.length * MARGIN_CARD_H;
  const inch = (value: number): string =>
    `${(Number(value) / 100).toString()}"`;
  const label = (key: string, fallback: string): string =>
    resource(designer, `\${res.ribbon.menus.${key}}`) || fallback;
  const cardAt = (event: MouseEvent<HTMLCanvasElement>): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientY - rect.top) / MARGIN_CARD_H);
    return index >= 0 && index < cards.length ? index : -1;
  };
  const paint = (canvas: HTMLCanvasElement | null): void => {
    if (!canvas) return;
    const labelRows = cards.map((card) => [
      [
        label('top', 'Top:'),
        inch(card.values.top),
        label('bottom', 'Bottom:'),
        inch(card.values.bottom),
      ],
      [
        label('left', 'Left:'),
        inch(card.values.left),
        label('right', 'Right:'),
        inch(card.values.right),
      ],
      [
        label('header', 'Header:'),
        inch(card.values.header),
        label('footer', 'Footer:'),
        inch(card.values.footer),
      ],
    ]);
    paintMarginsCards(
      canvas,
      cards,
      labelRows,
      activeIndex,
      hovered,
      !!canvas.closest('[data-theme="dark"]'),
    );
  };
  const customTitle =
    resource(designer, '${res.ribbon.commands.customMargins}') ||
    'Custom Margins...';
  return (
    <Flex vertical role="menu">
      {/* The canvas and its spread-template scaffold are the drawn gallery (B5). */}
      <div className="gc-designer-component-spread-template-container gc-designer-list-content-item-focusable gc">
        <table
          style={{
            borderCollapse: 'collapse',
            borderSpacing: 0,
            lineHeight: 0,
          }}
        >
          <tbody>
            <tr>
              <td style={{ padding: 0 }}>
                <canvas
                  ref={paint}
                  className="gc-designer-margins-canvas"
                  data-w={MARGIN_CANVAS_W}
                  data-h={canvasHeight}
                  style={{
                    width: MARGIN_CANVAS_W,
                    height: canvasHeight,
                    display: 'block',
                  }}
                  onMouseMove={(event) => setHovered(cardAt(event))}
                  onMouseLeave={() => setHovered(-1)}
                  onClick={(event) => {
                    event.stopPropagation();
                    const index = cardAt(event);
                    if (index < 0) return;
                    if (cards[index].command)
                      designer.executeCommand(
                        'marginSelector',
                        'marginSelector',
                        cards[index].command,
                      );
                    designer.openMenu = null;
                    designer.invalidate();
                  }}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Divider style={{ marginBlock: token.marginXXS }} />
      <Button
        type="text"
        role="menuitem"
        aria-label={customTitle}
        data-command="menu.customMargins"
        className="gc-designer-ribbon-list-item-container"
        style={{ textAlign: 'start', justifyContent: 'flex-start' }}
        onClick={(event) => {
          event.stopPropagation();
          designer.executeCommand('customMargins', 'customMargins');
          designer.openMenu = null;
          designer.invalidate();
        }}
      >
        {customTitle}
      </Button>
    </Flex>
  );
};
