import type { ReactElement, ReactNode } from 'react';

// The miniature renders template sample data, not Designer control styling.
export type NamedTemplatePreview = [
  name: string,
  value: string,
  preview: ReactNode,
];
export const td = (
  v: string,
  color?: string,
  align: 'left' | 'right' = 'right',
): ReactElement => (
  <div
    style={{
      fontSize: 7,
      lineHeight: '9px',
      color: color ?? '#333333',
      textAlign: align,
      whiteSpace: 'nowrap',
    }}
  >
    {v}
  </div>
);
export const bar = (
  width: number,
  color: string,
  value: string,
  alignRight = false,
): ReactElement => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      height: 9,
      position: 'relative',
    }}
  >
    <div
      style={{
        width,
        background: color,
        height: 7,
        marginLeft: alignRight ? 'auto' : 0,
      }}
    />
    <span
      style={{ fontSize: 7, position: 'absolute', right: 2, color: '#333333' }}
    >
      {value}
    </span>
  </div>
);
