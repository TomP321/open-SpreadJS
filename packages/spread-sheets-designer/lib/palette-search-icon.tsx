import { theme } from 'antd';
import type { FC } from 'react';

export const PaletteSearchIcon: FC = () => {
  const { token } = theme.useToken();
  return (
    <svg
      width={token.fontSizeLG}
      height={token.fontSizeLG}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="4.6" />
      <path d="M10.6 10.6 14 14" />
    </svg>
  );
};
