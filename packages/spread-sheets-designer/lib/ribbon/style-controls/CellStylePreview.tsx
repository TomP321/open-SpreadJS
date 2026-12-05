import { Typography, theme } from 'antd';
import type { CSSProperties, FC } from 'react';

interface CellStylePreviewProps {
  text: string;
  preview: CSSProperties;
  plain?: boolean;
}

/** The colors and fonts here are the previewed cell's data, not UI chrome. */
export const CellStylePreview: FC<CellStylePreviewProps> = ({
  text,
  preview,
  plain,
}) => {
  const { token } = theme.useToken();
  return (
    <Typography.Text
      ellipsis
      style={{
        display: 'block',
        width: '100%',
        textAlign: plain ? 'start' : 'center',
        border: plain
          ? undefined
          : `${token.lineWidth}px solid ${token.colorBorder}`,
        paddingInline: token.paddingXXS,
        ...preview,
      }}
    >
      {text}
    </Typography.Text>
  );
};
