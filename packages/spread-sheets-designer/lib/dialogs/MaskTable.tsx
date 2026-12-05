import type { FC } from 'react';

interface MaskTableProps {
  className: string;
  label: string;
  head: readonly [string, string];
  rows: readonly (readonly [string, string])[];
}

/** Two-column read-only reference table of the Mask tab (header row + one row per entry). */
export const MaskTable: FC<MaskTableProps> = ({
  className,
  label,
  head,
  rows,
}) => (
  <div className={`gc-mask-table ${className}`} role="table" aria-label={label}>
    <div className="gc-mask-table-row gc-mask-table-head" role="row">
      <span role="columnheader">{head[0]}</span>
      <span role="columnheader">{head[1]}</span>
    </div>
    {rows.map(([first, second]) => (
      <div key={first} className="gc-mask-table-row" role="row">
        <span role="cell">{first}</span>
        <span role="cell">{second}</span>
      </div>
    ))}
  </div>
);
