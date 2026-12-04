/* TASK 68: the Find & Replace option section. The trial keeps the dialog
 * collapsed at 508 x 205, grows it when `Option >>` opens the Within / Search /
 * Look in combos with the four checkboxes, and shows the `N cell(s) found`
 * label plus the result list after `Find All`.
 * TASK 87: every label that exists in the resource tree (`findDialog.*`) is
 * resolved through the designer resources, so a language package (e.g. Italian)
 * loaded before designer creation localises the dialog. */
import React, { type FC } from 'react';
import { Button, Checkbox, Flex, Typography } from 'antd';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { resolveText, getResources } from '../resolve.ts';
import { CustomSelect } from './custom-widgets.tsx';
import { FindResultsTable } from './FindResultsTable.tsx';
import type { FindResultRow } from './useFindResultsTableColumns.ts';

interface FindOptionsProps {
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
  designer?: Designer;
}

/** `Option >>` / `Option <<` toggle of both tabs. */
export const FindOptionsToggle: FC<FindOptionsProps> = ({ data, update, designer }) => {
  const open = !!data.optionsOpen;
  const option = (designer ? resolveText('${res.findDialog.option}', designer.resources) : '') || 'Option';
  return (
    <div className="gc-find-options-row">
      {/* TASK 148 (trial accessibility): the toggle button's accessible name is just "Option"
        * (the `>>`/`<<` arrow is decoration in the text content). */}
      <Button size="small" className="gc-find-options-button" aria-label={option} aria-expanded={open} onClick={() => update('optionsOpen', !open)}>{open ? `${option} <<` : `${option} >>`}</Button>
    </div>
  );
};

export function FindOptionsRow({ data, update, designer }: { data: DialogData; update: (path: string | undefined, value: unknown) => void; designer?: Designer }): React.ReactElement {
  const res = designer?.resources;
  const t = (key: string, fallback: string): string => (res ? resolveText(`\${res.findDialog.${key}}`, res) : '') || fallback;
  return (
    <div className="gc-find-options-row" style={{ display: 'flex', alignItems: 'flex-end' }}>
      {!!data.optionsOpen && (
        <div className="gc-dialog-column-set gc-find-option-row" style={{ flex: '0 0 auto' }}>
          <span className="gc-dialog-label">{t('within', 'Within:')}</span>
          <CustomSelect className="gc-dialog-select gc-find-select" ariaLabel={t('within', 'Within:')} style={{ width: 102 }} value={String(data.within ?? 'sheet')} options={[[t('workSheet', 'WorkSheet'), 'sheet'], [t('workBook', 'Workbook'), 'workbook']].map(([text, value]) => ({ text, value }))} onChange={(next) => update('within', String(next))} />
        </div>
      )}
      <FindOptionsToggle data={data} update={update} designer={designer} />
    </div>
  );
}

/** The options block; rendered only while open. Defaults match the trial:
 *  Search = By Rows, Look in = Formulas (Within lives on the `FindOptionsRow`). */
export const FindOptions: FC<FindOptionsProps> = ({ data, update, designer }) => {
  if (!data.optionsOpen) return null;
  const res = designer?.resources;
  const t = (key: string, fallback: string): string => (res ? resolveText(`\${res.findDialog.${key}}`, res) : '') || fallback;
  const cell = { display: 'flex', alignItems: 'center' } as const;
  // TASK 149 (ex/find matchcase/matchexactly/wildcards, official battery): the trial's option boxes
  // carry the caption as the checkbox's accessible name (the earlier ours run could not click them).
  const box = (path: string, label: string): React.ReactElement => (
    <Checkbox className="gc-template-checkbox" key={path} aria-label={label} checked={!!data[path]}
      skipGroup onChange={(event) => update(path, event.target.checked)}>{label}</Checkbox>
  );
  const label = (text: string): React.ReactElement => <span className="gc-dialog-label gc-find-option-row" style={{ ...cell, height: 22 }}>{text}</span>;
  const select = (path: string, ariaText: string, items: [string, string][], onChange: (next: string) => void): React.ReactElement => (
    <CustomSelect className="gc-dialog-select gc-find-select" ariaLabel={ariaText} style={{ width: 102 }} value={String(data[path] ?? items[0][1])} options={items.map(([text, value]) => ({ text, value }))} onChange={(next) => onChange(String(next))} />
  );
  return <div className="gc-find-options" style={{ display: 'grid', gridTemplateColumns: '81px 150px 120px auto', columnGap: 0, rowGap: 8, gap: 0, padding: '7px 0 0', margin: 0, border: 'none' }}>
    {label(t('search', 'Search:'))}
    {select('searchOrder', t('search', 'Search:'), [[t('byRows', 'By Rows'), 'rows'], [t('byColumns', 'By Columns'), 'columns']], (next) => update('searchOrder', next))}
    {box('matchCase', t('matchcase', 'Match case'))}
    {box('matchExactly', t('matchexactly', 'Match exactly'))}
    {label(t('lookin', 'Look in:'))}
    {select('lookIn', t('lookin', 'Look in:'), [[t('values', 'Values'), 'values'], [t('formula', 'Formulas'), 'formulas'], [t('cellTags', 'Cell Tags'), 'cellTags'], [t('comments', 'Comments'), 'comments'], [t('threadedComments', 'Threaded Comments'), 'threadedComments']], (next) => update('lookIn', next))}
    {box('useWildcards', t('usewildcards', 'Use wildcards'))}
    {box('ignoreHidden', t('ignoreHidden', 'Ignore Hidden'))}
  </div>;
};

interface FindResultsSectionProps {
  data: DialogData;
}

/** The count and result list shown after Find All. */
export const FindResultsSection: FC<FindResultsSectionProps> = ({ data }) => {
  if (data.resultsShown !== true) return null;
  // The search controller supplies these rows through the untyped template data bag.
  const rows = (data.results as FindResultRow[]) ?? [];
  return (
    <Flex vertical className="gc-find-results-section" gap="small">
      <Typography.Text>{String(data.resultsLabel ?? '')}</Typography.Text>
      <FindResultsTable rows={rows} includeBook={false} className="gc-find-results"
        ariaLabel={resolveText('${res.dialogs.searchResults}', getResources()) || 'Search results'} />
    </Flex>
  );
};
