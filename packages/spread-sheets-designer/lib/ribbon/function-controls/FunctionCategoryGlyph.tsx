import { theme } from 'antd';
import type { FC } from 'react';

interface FunctionCategoryGlyphProps {
  category: string;
}

/** Original vector artwork for the category, with its dimensions and colors inherited from the consumer. */
export const FunctionCategoryGlyph: FC<FunctionCategoryGlyphProps> = ({
  category,
}) => {
  const { token } = theme.useToken();
  const frame = {
    width: token.fontSizeLG,
    height: token.fontSizeLG,
    viewBox: '0 0 18 18',
    'aria-hidden': true,
  };
  switch (category) {
    case 'Statistical':
      return (
        <svg {...frame}>
          <path
            d="M3 2.5v12h12.5"
            fill="none"
            stroke={token.colorTextSecondary}
            strokeWidth="1.2"
          />
          <path
            d="M4.5 12 7 8.5l2.5 2L14 4.5"
            fill="none"
            stroke={token.colorError}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Engineering':
      return (
        <svg {...frame}>
          <path
            d="M9 2.5 4.5 15M9 2.5 13.5 15"
            fill="none"
            stroke={token.colorError}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M6.4 10.2h5.2"
            fill="none"
            stroke={token.colorError}
            strokeWidth="1.1"
          />
          <circle cx="9" cy="3.1" r="1.5" fill={token.colorPrimary} />
        </svg>
      );
    case 'Information':
      return (
        <svg {...frame}>
          <circle
            cx="9"
            cy="9"
            r="6.2"
            fill={token.colorPrimaryBg}
            stroke={token.colorPrimary}
            strokeWidth="1.4"
          />
          <path
            d="M9 5.6V9l2.4 1.7"
            fill="none"
            stroke={token.colorPrimary}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Database':
      return (
        <svg {...frame}>
          <path
            d="M4 4.6c0-1.2 2.2-2.1 5-2.1s5 .9 5 2.1v8.8c0 1.2-2.2 2.1-5 2.1s-5-.9-5-2.1z"
            fill={token.colorPrimaryBg}
            stroke={token.colorPrimary}
            strokeWidth="1.2"
          />
          <path
            d="M4 7.9c0 1.2 2.2 2.1 5 2.1s5-.9 5-2.1M4 11.4c0 1.2 2.2 2.1 5 2.1s5-.9 5-2.1"
            fill="none"
            stroke={token.colorPrimary}
            strokeWidth="1"
          />
        </svg>
      );
    case 'Web':
      return (
        <svg {...frame}>
          <circle
            cx="9"
            cy="9"
            r="6.2"
            fill={token.colorPrimaryBg}
            stroke={token.colorPrimary}
            strokeWidth="1.3"
          />
          <path
            d="M9 2.8c-2.1 1.7-3.1 4-3.1 6.2S6.9 13.5 9 15.2c2.1-1.7 3.1-4 3.1-6.2S11.1 4.5 9 2.8zM3 9h12"
            fill="none"
            stroke={token.colorPrimary}
            strokeWidth="1"
          />
        </svg>
      );
    default:
      return null;
  }
};
