import { theme } from 'antd';
import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ReactNode,
  type SVGProps,
} from 'react';

// The existing vector artwork shares these decorative inks. Map their roles once,
// rather than recomputing the SVG tree on every render or on each theme change.
const inks = {
  text: '#000000 #1a1a1a #262626 #333333 #3b3b3b #3d3d3d #3f3f3f #44546a #454545 #4a4a4a #4d4d4d #555555 #595959 #5f5f5f #606060 #666666 #6b6b6b',
  primary:
    '#008272 #00b0f0 #244d98 #2e6da4 #2e75b6 #3070c0 #367fc9 #3b72b8 #3c7fd0 #3f7fc0 #4472b8 #4472c4 #4a80c8 #4a87c8 #4a90d9 #4b8bd2 #4f81c9 #5b96cf #5b9bd5 #6f9fd8 #7030a0 #8546a8 #e83e8c',
  success: '#157631 #2e7d42 #3fa65f #45ba6f #6cc07f #70ad47 #7fd49a',
  primaryBorder: '#61a5e4 #7cabdc #7fb2e5 #7fb3e0 #81befc #85bbfc #8fc3f5',
  secondary:
    '#6e6e6e #6f6f6e #6f6f6f #707070 #767676 #7a7a7a #7b818d #7d7d7d #7d828b #7f7f7f #808080 #848484 #888888 #8a8a8a #8c8c8c #8f8f8f #999999',
  primaryBg:
    '#7f9fc6 #8fb4de #99bee3 #9dc3e6 #9dc7f0 #a6c8f0 #a8cbf2 #a9c9ea #b3d7fd #bdd7ee #bfdefd #c6e0f6 #c7d8f5 #c7e3f8 #cde3f6 #d4e9fe #d6e9f8 #dce6f6',
  warning:
    '#8c6d3f #c55a11 #c96f00 #d19d00 #e07030 #e0704a #e2703a #e5b873 #e8663c #e8940f #ed7d31 #ee8815 #ef9c12 #f07030 #f0813c #f09010 #f2704d #f2c230 #f39c12 #f5c400 #f6a886 #f6c850 #f8a33d #f8c44c #fa7541 #ff9a3a #ffc000 #ffca00 #ffce54 #ffd000 #ffd25a #ffd95d #ffe47f',
  successBg: '#8fd69f #a1dcb6',
  border:
    '#9a9a9a #9b9b9b #9e9e9e #a5a5a5 #a6a6a6 #a8a8a8 #b0b0b0 #b1b1b1 #b2b2b2 #b3b3b3 #b4b8bf #b5b5b5 #b8b8b8 #bbbbbb #bdbdbd #c4c4c4 #c5c5c5 #c8c8c8 #c9c9c9',
  error:
    '#c66 #d87f74 #d9534a #e03c31 #e0503c #e59187 #e65249 #e8907f #ef8f89 #f07050',
  fill: '#cfcfcf #d2d2d2 #d4d4d4 #d5d5d5 #d6d6d6 #d8d8d8 #d9d9d9 #dadada #dcdcdc #dde1e8 #e0e0e0 #e2e2e2 #e6e6e6 #e7e6e6 #ececec #efefef #f2f2f2',
  errorBg: '#e5968c #ef9d92 #efb8ae #f7c5c0',
  surface: '#f7f7f7 #ffffff',
  warningBg: '#f8cbad #f8dfa0 #fae3b0 #fcb99f #fff0b8 #fff3c4',
};
type InkRole = keyof typeof inks;
type IconStyle = CSSProperties & Record<`--designer-icon-${InkRole}`, string>;

const paint = new Map<string, string>();
for (const [role, colours] of Object.entries(inks)) {
  for (const colour of colours.split(' '))
    paint.set(colour, `var(--designer-icon-${role})`);
}

const mapPaint = (colour: string | undefined): string | undefined =>
  colour === undefined
    ? undefined
    : (paint.get(colour.toLowerCase()) ?? colour);

// These glyphs illustrate formatting/data, not the chrome surrounding them.
// Their colours (including contrast on the preview background) are intentional.
const workbookPreviews = new Set([
  'sparkline-color-icon',
  'ribbon-thumbnail-themes',
  'ribbon-button-themecolors',
  'ribbon-button-themefonts',
  'ribbon-button-cellstyles',
  'ribbon-button-conditionalformat',
  'ribbon-button-databars',
  'ribbon-button-colorscales',
  'ribbon-button-iconsets',
  'ribbon-button-change-colors',
  'ribbon-button-chart-styles',
  'ribbon-thumbnail-chartstyles',
  'ribbon-button-chart-column',
  'ribbon-button-chart-treemap',
  'ribbon-button-chart-funnel',
  'ribbon-button-chart-line',
  'ribbon-button-chart-pie',
  'ribbon-button-chart-combo',
  'ribbon-button-chart-scatter',
  'ribbon-button-sparkline-marker-color',
  'menu-celldropdown-colorpicker',
  // Shape ordering illustration: the two contrasting sample shapes identify the object being moved.
  'ribbon-thumbnail-shape-bring-forward',
  'ribbon-thumbnail-shape-send-backward',
]);

function themeArtwork(content: ReactNode, preserveBlack: boolean): ReactNode {
  return Children.map(content, (child) => {
    if (!isValidElement<SVGProps<SVGElement>>(child)) return child;
    const { fill, stroke, children } = child.props;
    // Only the foreground-colour swatch's actual black sample stays fixed.
    const themedFill =
      preserveBlack && fill === '#000000' ? fill : mapPaint(fill);
    const themedStroke = mapPaint(stroke);
    const themedChildren =
      children === undefined
        ? undefined
        : themeArtwork(children, preserveBlack);
    // React.Children.map maintains stable list keys; fragments receive only children.
    if (fill === themedFill && stroke === themedStroke) {
      if (children === themedChildren) return child;
      return cloneElement(child, { children: themedChildren });
    }
    return cloneElement(child, {
      fill: themedFill,
      stroke: themedStroke,
      children: themedChildren,
    });
  });
}

export const themedIcon = (name: string, content: ReactNode): ReactNode => {
  if (workbookPreviews.has(name) || name.startsWith('ribbon-shape-style-'))
    return content;
  return themeArtwork(content, name === 'fore-color-icon');
};

export function useIconStyle(): IconStyle {
  const { token } = theme.useToken();
  return {
    '--designer-icon-text': token.colorText,
    '--designer-icon-secondary': token.colorTextSecondary,
    '--designer-icon-border': token.colorBorder,
    '--designer-icon-fill': token.colorFillSecondary,
    '--designer-icon-surface': token.colorBgContainer,
    '--designer-icon-primary': token.colorPrimary,
    '--designer-icon-primaryBg': token.colorPrimaryBg,
    '--designer-icon-primaryBorder': token.colorPrimaryBorder,
    '--designer-icon-error': token.colorError,
    '--designer-icon-errorBg': token.colorErrorBg,
    '--designer-icon-warning': token.colorWarning,
    '--designer-icon-warningBg': token.colorWarningBg,
    '--designer-icon-success': token.colorSuccess,
    '--designer-icon-successBg': token.colorSuccessBg,
  };
}
