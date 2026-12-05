import React, { type FC } from 'react';
import { DialogCombo } from './DialogCombo.tsx';

/** Rule dropdown with explicit keyboard commit and an optional sample color. */
interface SelProps {
  value: unknown;
  options: { text: string; value: unknown }[];
  onChange: (value: unknown) => void;
  ariaLabel: string;
  className?: string;
  swatch?: React.CSSProperties;
  fieldTabIndex?: number;
}

export const Sel: FC<SelProps> = (props) => (
  <DialogCombo
    className={`gc-cf-combo${props.className ? ` ${props.className}` : ''}`}
    ariaLabel={props.ariaLabel}
    value={props.value}
    options={props.options}
    onChange={props.onChange}
    swatchStyle={props.swatch}
    fieldTabIndex={props.fieldTabIndex}
  />
);
