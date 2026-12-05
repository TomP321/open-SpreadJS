import type { FC } from 'react';
import { TemplateRadio } from './TemplateRadio.tsx';

interface SpecialRadioProps {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
}

/** A Go To Special choice with the shared native-radio keyboard model. */
export const SpecialRadio: FC<SpecialRadioProps> = ({
  checked,
  disabled,
  label,
  onClick,
}) => (
  <TemplateRadio
    label={label}
    checked={checked}
    disabled={disabled}
    onSelect={() => onClick()}
  />
);
