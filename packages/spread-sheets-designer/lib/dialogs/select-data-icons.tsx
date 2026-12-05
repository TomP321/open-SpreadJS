import type { FC } from 'react';

export const PlusIcon: FC = () => (
  <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
    <rect
      x="1.5"
      y="1.5"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
    />
    <path d="M8 4.5V11.5M4.5 8H11.5" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
export const EditIcon: FC = () => (
  <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M2 12.5L10 4.5L12.5 7L4.5 15H2Z" fill="currentColor" />
    <path d="M11 3.5L13.5 6L14.5 5L12 2.5Z" fill="currentColor" />
  </svg>
);
export const RemoveIcon: FC = () => (
  <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

interface CaretIconProps {
  up: boolean;
}

export const CaretIcon: FC<CaretIconProps> = ({ up }) => (
  <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
    <path d={up ? 'M3 11L8 5L13 11Z' : 'M3 5L8 11L13 5Z'} fill="currentColor" />
  </svg>
);
