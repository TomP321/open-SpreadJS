/* Find & Replace: optional search settings and results from the template data. */
import React, { type FC } from 'react';
import { Button, Checkbox, Flex, Typography, theme } from 'antd';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { resolveText, getResources } from '../resolve.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { FindResultsTable } from './FindResultsTable.tsx';
import type { FindResultRow } from './useFindResultsTableColumns.ts';

interface FindOptionsProps {
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
  designer?: Designer;
}

/** `Option >>` / `Option <<` toggle of both tabs. */
export const FindOptionsToggle: FC<FindOptionsProps> = ({
  data,
  update,
  designer,
}) => {
  const open = !!data.optionsOpen;
  const option =
    (designer
      ? resolveText('${res.findDialog.option}', designer.resources)
      : '') || 'Option';
  return (
    <Flex className="gc-find-options-row" justify="end" wrap>
      {/* TASK 148 (trial accessibility): the toggle button's accessible name is just "Option"
       * (the `>>`/`<<` arrow is decoration in the text content). */}
      <Button
        size="small"
        className="gc-find-options-button"
        aria-label={option}
        aria-expanded={open}
        onClick={() => update('optionsOpen', !open)}
      >
        {open ? `${option} <<` : `${option} >>`}
      </Button>
    </Flex>
  );
};

export const FindOptionsRow: FC<FindOptionsProps> = ({
  data,
  update,
  designer,
}) => {
  const { token } = theme.useToken();
  const res = designer?.resources;
  const t = (key: string, fallback: string): string =>
    (res ? resolveText(`\${res.findDialog.${key}}`, res) : '') || fallback;
  return (
    <Flex
      className="gc-find-options-row"
      justify="end"
      align="center"
      gap="small"
      wrap
    >
      {!!data.optionsOpen && (
        <Flex
          className="gc-dialog-column-set gc-find-option-row"
          align="center"
          gap="small"
          wrap
          style={{ minWidth: 0, maxWidth: '100%' }}
        >
          <Typography.Text className="gc-dialog-label">
            {t('within', 'Within:')}
          </Typography.Text>
          <DialogCombo
            className="gc-find-select"
            ariaLabel={t('within', 'Within:')}
            style={{ width: token.controlHeight * 5, maxWidth: '100%' }}
            value={String(data.within ?? 'sheet')}
            options={[
              [t('workSheet', 'WorkSheet'), 'sheet'],
              [t('workBook', 'Workbook'), 'workbook'],
            ].map(([text, value]) => ({ text, value }))}
            onChange={(next) => update('within', String(next))}
          />
        </Flex>
      )}
      <FindOptionsToggle data={data} update={update} designer={designer} />
    </Flex>
  );
};

/** The options block; rendered only while open. Defaults match the trial:
 *  Search = By Rows, Look in = Formulas (Within lives on the `FindOptionsRow`). */
export const FindOptions: FC<FindOptionsProps> = ({
  data,
  update,
  designer,
}) => {
  const { token } = theme.useToken();
  if (!data.optionsOpen) return null;
  const res = designer?.resources;
  const t = (key: string, fallback: string): string =>
    (res ? resolveText(`\${res.findDialog.${key}}`, res) : '') || fallback;
  // TASK 149 (ex/find matchcase/matchexactly/wildcards, official battery): the trial's option boxes
  // carry the caption as the checkbox's accessible name (the earlier ours run could not click them).
  const box = (path: string, label: string): React.ReactElement => (
    <Checkbox
      className="gc-template-checkbox"
      key={path}
      aria-label={label}
      checked={!!data[path]}
      skipGroup
      onChange={(event) => update(path, event.target.checked)}
    >
      {label}
    </Checkbox>
  );
  const label = (text: string): React.ReactElement => (
    <Typography.Text className="gc-dialog-label gc-find-option-row">
      {text}
    </Typography.Text>
  );
  const select = (
    path: string,
    ariaText: string,
    items: [string, string][],
    onChange: (next: string) => void,
  ): React.ReactElement => (
    <DialogCombo
      className="gc-find-select"
      ariaLabel={ariaText}
      style={{ width: token.controlHeight * 5, maxWidth: '100%' }}
      value={String(data[path] ?? items[0][1])}
      options={items.map(([text, value]) => ({ text, value }))}
      onChange={(next) => onChange(String(next))}
    />
  );
  return (
    <Flex vertical className="gc-find-options" gap="small">
      <Flex align="center" gap="small" wrap>
        {label(t('search', 'Search:'))}
        {select(
          'searchOrder',
          t('search', 'Search:'),
          [
            [t('byRows', 'By Rows'), 'rows'],
            [t('byColumns', 'By Columns'), 'columns'],
          ],
          (next) => update('searchOrder', next),
        )}
        {box('matchCase', t('matchcase', 'Match case'))}
        {box('matchExactly', t('matchexactly', 'Match exactly'))}
      </Flex>
      <Flex align="center" gap="small" wrap>
        {label(t('lookin', 'Look in:'))}
        {select(
          'lookIn',
          t('lookin', 'Look in:'),
          [
            [t('values', 'Values'), 'values'],
            [t('formula', 'Formulas'), 'formulas'],
            [t('cellTags', 'Cell Tags'), 'cellTags'],
            [t('comments', 'Comments'), 'comments'],
            [t('threadedComments', 'Threaded Comments'), 'threadedComments'],
          ],
          (next) => update('lookIn', next),
        )}
        {box('useWildcards', t('usewildcards', 'Use wildcards'))}
        {box('ignoreHidden', t('ignoreHidden', 'Ignore Hidden'))}
      </Flex>
    </Flex>
  );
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
      <FindResultsTable
        rows={rows}
        includeBook={false}
        className="gc-find-results"
        ariaLabel={
          resolveText('${res.dialogs.searchResults}', getResources()) ||
          'Search results'
        }
      />
    </Flex>
  );
};
