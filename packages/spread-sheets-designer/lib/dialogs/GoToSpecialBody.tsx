import { Flex, theme } from 'antd';
import type { FC, ReactElement } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { SpecialRadio } from './SpecialRadio.tsx';
import { RowCheckbox } from './RowCheckbox.tsx';
import { T } from './t.ts';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';

interface GoToSpecialBodyProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

/** Go To Special: the two-column Select group. */
export const GoToSpecialBody: FC<GoToSpecialBodyProps> = ({ data, update }) => {
  const { token } = theme.useToken();
  const indent = { marginInlineStart: token.paddingLG };
  const column = { flex: `1 1 ${token.controlHeight * 5}px`, minWidth: 0 };
  const current = (path: string): string => String(data[path] ?? '');
  const option = current('option') || 'notes';
  const isConstants = option === 'constants',
    isFormulas = option === 'formulas';
  const filtersOn = isConstants || isFormulas;
  const radio = (value: string, label: string): ReactElement => (
    <SpecialRadio
      label={label}
      checked={option === value}
      onClick={() => update('option', value)}
    />
  );
  const levelGroup = (owner: string): ReactElement => {
    const disabled = option !== owner;
    const value = String(data[`${owner}Level`] ?? 'direct');
    return (
      <Flex
        vertical
        gap="small"
        style={indent}
        className={`gc-goto-levels${disabled ? ' disabled' : ''}`}
      >
        <CustomRadioGroup className="gc-gs-g4">
          <SpecialRadio
            label={T('directOnly', 'Direct only')}
            checked={value === 'direct'}
            disabled={disabled}
            onClick={() => update(`${owner}Level`, 'direct')}
          />
          <SpecialRadio
            label={T('allLevels', 'All levels')}
            checked={value === 'all'}
            disabled={disabled}
            onClick={() => update(`${owner}Level`, 'all')}
          />
        </CustomRadioGroup>
      </Flex>
    );
  };
  return (
    <Flex vertical className="gc-goto-special" style={{ minWidth: 0 }}>
      <TemplateGroupBox
        className="gc-goto-select-group"
        label={T('select', 'Select')}
      >
        <Flex wrap gap="middle" className="gc-goto-columns">
          <Flex vertical gap="small" style={column} className="gc-goto-column">
            {/* The six named groups retain separate native radio Tab stops. */}
            <CustomRadioGroup className="gc-gs-g1">
              {radio('notes', T('notes', 'Notes'))}
              {radio('constants', T('constants', 'Constants'))}
              {radio('formulas', T('formulas', 'Formulas'))}
            </CustomRadioGroup>
            <Flex
              vertical
              gap="small"
              style={indent}
              className={`gc-goto-filters${filtersOn ? '' : ' disabled'}`}
            >
              <RowCheckbox
                label={T('numbers', 'Numbers')}
                checked={data.numbers !== false}
                disabled={!filtersOn}
                onChange={(value) => update('numbers', value)}
              />
              <RowCheckbox
                label={T('text', 'Text')}
                checked={data.text !== false}
                disabled={!filtersOn}
                onChange={(value) => update('text', value)}
              />
              <RowCheckbox
                label={T('logicals', 'Logicals')}
                checked={data.logicals !== false}
                disabled={!filtersOn}
                onChange={(value) => update('logicals', value)}
              />
              <RowCheckbox
                label={T('errors', 'Errors')}
                checked={data.errors !== false}
                disabled={!filtersOn}
                onChange={(value) => update('errors', value)}
              />
            </Flex>
            <CustomRadioGroup className="gc-gs-g2">
              {radio('blanks', T('blanks', 'Blanks'))}
              {radio('currentRegion', T('currentRegion', 'Current region'))}
              {radio('currentArray', T('currentArray', 'Current array'))}
              {radio('objects', T('objects', 'Objects'))}
            </CustomRadioGroup>
          </Flex>
          <Flex vertical gap="small" style={column} className="gc-goto-column">
            <CustomRadioGroup className="gc-gs-g3">
              {radio('rowDifferences', T('rowDifferences', 'Row differences'))}
              {radio(
                'columnDifferences',
                T('columnDifferences', 'Column differences'),
              )}
              {radio('precedents', T('precedents', 'Precedents'))}
              {radio('dependents', T('dependents', 'Dependents'))}
            </CustomRadioGroup>
            {/* The dependency-level pair sits below Dependents. */}
            {levelGroup('dependents')}
            <CustomRadioGroup className="gc-gs-g5">
              {radio('lastCell', T('lastCell', 'Last cell'))}
              {radio('visibleCells', T('visibleCells', 'Visible cells only'))}
              {radio(
                'conditionalFormats',
                T('conditionalFormats', 'Conditional formats'),
              )}
              {radio(
                'dataValidation',
                T('gotoDataValidation', 'Data validation'),
              )}
            </CustomRadioGroup>
            <Flex
              vertical
              gap="small"
              style={indent}
              className={`gc-goto-levels${option === 'conditionalFormats' || option === 'dataValidation' ? '' : ' disabled'}`}
            >
              <CustomRadioGroup className="gc-gs-g6">
                <SpecialRadio
                  label={T('all', 'All')}
                  checked={String(data.formatLevel ?? 'all') === 'all'}
                  disabled={
                    option !== 'conditionalFormats' &&
                    option !== 'dataValidation'
                  }
                  onClick={() => update('formatLevel', 'all')}
                />
                <SpecialRadio
                  label={T('same', 'Same')}
                  checked={String(data.formatLevel ?? 'all') === 'same'}
                  disabled={
                    option !== 'conditionalFormats' &&
                    option !== 'dataValidation'
                  }
                  onClick={() => update('formatLevel', 'same')}
                />
              </CustomRadioGroup>
            </Flex>
          </Flex>
        </Flex>
      </TemplateGroupBox>
    </Flex>
  );
};
