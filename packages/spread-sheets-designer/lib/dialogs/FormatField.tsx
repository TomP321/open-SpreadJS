import React, { type FC } from 'react';
import { Label } from './FormatLabel.tsx';

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

export const Field: FC<FieldProps> = ({ label, children }) => {
  return (
    <div className="gc-format-field gc-format-button-field">
      <Label text={label} />
      {children}
    </div>
  );
};
