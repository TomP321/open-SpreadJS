import { type FC } from 'react';

interface LabelProps { text: string; className?: string }

export const Label: FC<LabelProps> = ({ text, className }) => {
  return <div className={`gc-dialog-label${className ? ` ${className}` : ''}`}>{text}</div>;
};
