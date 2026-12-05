import React from 'react';

const svg = (path: React.ReactNode, size = 14): React.ReactElement => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
    {path}
  </svg>
);

export const addIcon = svg(
  <path
    d="M8 2.5v11M2.5 8h11"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  />,
  13,
);
export const removeIcon = svg(
  <path
    d="M3.5 3.5l9 9m0-9-9 9"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  />,
  13,
);
export const copyIcon = svg(
  <>
    <rect
      x="5.5"
      y="2.5"
      width="8"
      height="8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path
      d="M10.5 13.5h-8v-8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </>,
);
export const upIcon = svg(<path d="M8 3l5 6H3z" fill="currentColor" />, 14);
export const downIcon = svg(<path d="M8 13L3 7h10z" fill="currentColor" />, 14);
export const selectAllIcon = svg(
  <>
    <rect
      x="2"
      y="2"
      width="5"
      height="5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <path
      d="M9.5 5l2 2 4-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <rect
      x="2"
      y="9"
      width="5"
      height="5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <path
      d="M9.5 12l2 2 4-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </>,
);
export const unselectAllIcon = svg(
  <>
    <rect
      x="2"
      y="2"
      width="5"
      height="5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <path
      d="M9.5 3.5l5 5m0-5-5 5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <rect
      x="2"
      y="9"
      width="5"
      height="5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <path
      d="M9.5 10.5l5 5m0-5-5 5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
  </>,
);
