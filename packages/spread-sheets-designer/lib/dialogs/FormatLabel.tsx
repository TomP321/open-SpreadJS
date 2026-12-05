import { type CSSProperties, type FC } from 'react';

interface LabelProps {
  text: string;
  className?: string;
  style?: CSSProperties;
}

export const Label: FC<LabelProps> = ({ text, className, style }) => {
  return (
    <div
      className={`gc-dialog-label${className ? ` ${className}` : ''}`}
      style={style}
    >
      {text}
    </div>
  );
};
