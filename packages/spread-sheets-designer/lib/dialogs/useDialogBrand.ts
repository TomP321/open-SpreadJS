import { theme } from 'antd';
import type { CSSProperties } from 'react';

const LIGHT_BRAND = '#217346';
const DARK_BRAND = '#60bd81';

/** Whether a hex background is dark (relative luminance below one half). */
function isDarkHex(hex: string): boolean {
  const digits = hex.replace('#', '');
  const full =
    digits.length === 3
      ? [...digits].map((digit) => digit + digit).join('')
      : digits;
  const [red, green, blue] = [0, 2, 4].map((offset) =>
    parseInt(full.slice(offset, offset + 2), 16),
  );
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 < 0.5;
}

interface BrandStyle extends CSSProperties {
  '--designer-brand': string;
}

/** Style that carries the brand colour of the primary dialog button: the reference green, lighter on a dark surface. */
export function useDialogBrandStyle(): BrandStyle {
  const { token } = theme.useToken();
  return {
    '--designer-brand': isDarkHex(token.colorBgBase) ? DARK_BRAND : LIGHT_BRAND,
  };
}
