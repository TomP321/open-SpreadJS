import type { FC } from 'react';

interface TableThemePreviewProps {
  name: string;
}

/** Existing miniature drawing of the preset, independent of the UI theme. */
export const TableThemePreview: FC<TableThemePreviewProps> = ({ name }) => {
  const number = Number(/(\d+)$/.exec(name)?.[1] ?? '0');
  const solidHeader = !name.startsWith('light');
  const classes = `gc-designer-table-preview ${name}${solidHeader ? ' sd-solid-header' : ''}${number % 3 === 1 ? ' sd-col-bands' : ''}`;
  return (
    <div className={classes} data-theme={name} aria-hidden="true">
      <div className="gc-designer-table-preview-header" />
      <div className="gc-designer-table-preview-row" />
      <div className="gc-designer-table-preview-row alt" />
      <div className="gc-designer-table-preview-row" />
      <div className="gc-designer-table-preview-row alt" />
      <div className="gc-designer-table-preview-row" />
    </div>
  );
};
