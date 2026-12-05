// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DesignerIcon } from '../lib/icons.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('Designer icon consumer theme', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function render(consumerTheme: ThemeConfig, names: string[]) {
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          names.map((className) =>
            createElement(DesignerIcon, { className, key: className }),
          ),
        ),
      ),
    );
  }

  function icon(name: string): SVGSVGElement {
    const result = host.querySelector<SVGSVGElement>(
      'svg[data-icon="' + name + '"]',
    );
    if (!result) throw new Error('Missing icon ' + name);
    return result;
  }

  it('updates decorative paints from the active provider without changing geometry or identity', () => {
    const names = [
      'file-menu-back',
      'file-menu-save',
      'context-new-threaded-comment',
    ];
    render(
      {
        token: {
          colorText: '#123456',
          colorPrimary: '#0055aa',
          colorBgContainer: '#eeeeee',
          colorSuccess: '#006644',
        },
      },
      names,
    );
    const back = icon(names[0]);
    const save = icon(names[1]);
    const comment = icon(names[2]);
    const shape = back.firstElementChild;
    expect(shape?.getAttribute('stroke')).toBe('var(--designer-icon-text)');
    expect(back.style.getPropertyValue('--designer-icon-text')).toBe('#123456');
    expect(
      save.querySelector('[fill="var(--designer-icon-primary)"]'),
    ).not.toBeNull();
    expect(save.style.getPropertyValue('--designer-icon-primary')).toBe(
      '#0055aa',
    );
    expect(
      save.querySelector('[fill="var(--designer-icon-surface)"]'),
    ).not.toBeNull();
    expect(save.style.getPropertyValue('--designer-icon-surface')).toBe(
      '#eeeeee',
    );
    expect(comment.style.getPropertyValue('--designer-icon-success')).toBe(
      '#006644',
    );
    expect(
      comment.querySelector('[stroke="var(--designer-icon-success)"]'),
    ).not.toBeNull();

    const darkTheme: ThemeConfig = {
      algorithm: theme.darkAlgorithm,
      token: {
        colorText: '#efefef',
        colorPrimary: '#22ccff',
        colorBgContainer: '#222222',
        colorSuccess: '#44cc77',
      },
    };
    render(darkTheme, names);
    const darkTokens = theme.getDesignToken(darkTheme);
    expect(icon(names[0])).toBe(back);
    expect(back.firstElementChild).toBe(shape);
    expect(back.style.getPropertyValue('--designer-icon-text')).toBe('#efefef');
    expect(save.style.getPropertyValue('--designer-icon-primary')).toBe(
      darkTokens.colorPrimary,
    );
    expect(save.style.getPropertyValue('--designer-icon-surface')).toBe(
      '#222222',
    );
    expect(comment.style.getPropertyValue('--designer-icon-success')).toBe(
      darkTokens.colorSuccess,
    );
    expect(back.getAttribute('aria-hidden')).toBe('true');
    expect(back.getAttribute('viewBox')).toBe('0 0 32 32');
  });

  it('preserves chart and workbook colour sample paints while adapting the surrounding glyph', () => {
    const names = [
      'ribbon-button-change-colors',
      'ribbon-shape-style-2',
      'fore-color-icon',
    ];
    render({ token: { colorPrimary: '#aacc33', colorText: '#223344' } }, names);
    const chartGeometry = icon(names[0]).innerHTML;
    const shapeGeometry = icon(names[1]).innerHTML;
    const font = icon(names[2]);
    expect(chartGeometry).toContain('#4472c4');
    expect(shapeGeometry).toContain('#2e75b6');
    expect(font.querySelector('[fill="#000000"]')).not.toBeNull();
    expect(
      font.querySelector('[fill="var(--designer-icon-text)"]'),
    ).not.toBeNull();

    render(
      {
        algorithm: theme.darkAlgorithm,
        token: { colorPrimary: '#9900ff', colorText: '#eeeeee' },
      },
      names,
    );
    expect(icon(names[0]).innerHTML).toBe(chartGeometry);
    expect(icon(names[1]).innerHTML).toBe(shapeGeometry);
    expect(font.querySelector('[fill="#000000"]')).not.toBeNull();
    expect(font.style.getPropertyValue('--designer-icon-text')).toBe('#eeeeee');
  });
});
