/*
 * Dialog bodies for the Formulas tab's function dialogs.
 *
 * Follows the running v19 trial: the Insert Function dialog offers
 * `Search for a function:`, `Function Category:` and `Function List:` galleries
 * plus the signature and description of the selected function; choosing one
 * opens `Function Arguments`, which edits one row per parameter, previews
 * `Formula = NAME(...)` and writes the formula into the active cell on OK.
 */
import { Button, Flex, Input, Typography, theme } from 'antd';
import { useCallback, useMemo, useState, type FC } from 'react';
import { FunctionOptionList } from './FunctionOptionList.tsx';
import { FunctionArgumentField } from './FunctionArgumentField.tsx';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { T } from './t.ts';
import {
  allCategory, categoryList, dialogCategories, functionArgumentRows, functionCategoryDisplay,
  functionDescriptionLocalized, functionDisplayName, functionListSeparator,
  functionSignature, recommendedCategory,
} from '../function-library.ts';

export interface FunctionDialogData {
  /** Active gallery of the Insert Function dialog. */
  category?: string;
  search?: string;
  /** Selected function name. */
  function?: string;
  /** Function Arguments rows, one entry per parameter. */
  args?: string[];
}

/** Preview line: filled arguments only, without the fields' `=` prefixes. TASK 89: localized name + separator. */
function preview(name: string, args: string[]): string {
  const values = args.map((value) => String(value ?? '').replace(/^=/, '').trim()).filter((value) => value.length > 0);
  return `Formula = ${functionDisplayName(name)}(${values.join(functionListSeparator())})`;
}

interface FunctionDialogProps {
  designer: Designer;
  data: FunctionDialogData;
  update: (path: string | undefined, value: unknown) => void;
}

export const InsertFunctionBody: FC<FunctionDialogProps> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const search = String(data.search ?? '');
  const categories = dialogCategories(search);
  const category = categories.includes(String(data.category)) ? String(data.category) : categories[0];
  const names = useMemo(() => categoryList(category, search), [category, search]);
  const selected = names.includes(String(data.function)) ? String(data.function) : names[0] ?? '';
  const signature = selected ? functionSignature(selected) : '';
  const select = (name: string): void => { update('function', name); };
  const handleSearch = (next: string): void => {
    update('search', next);
    update('category', next ? recommendedCategory : allCategory);
    const found = categoryList(next ? recommendedCategory : allCategory, next);
    if (found.length) select(found[0]);
  };
  const handleCategory = (name: string): void => {
    update('category', name);
    const first = categoryList(name, search)[0];
    if (first) select(first);
  };
  return (
    <Flex vertical gap="middle" style={{ minWidth: 0 }}>
      <Typography.Text>{T('searchForAFunction', 'Search for a function:')}</Typography.Text>
      <Flex align="center" gap="small" wrap>
        <Input aria-label={T('searchForAFunction', 'Search for a function:')}
          style={{ flex: `1 1 ${token.controlHeight * 8}px`, minWidth: 0 }} value={search} onChange={(event) => handleSearch(event.target.value)} />
        {search && <Button aria-label={T('clear', 'Clear')} onClick={() => handleSearch('')}>
          {T('clear', 'Clear')}
        </Button>}
      </Flex>
      <Flex gap="middle" wrap>
        <FunctionOptionList label={T('functionCategory', 'Function Category:')} names={categories}
          selected={category} displayName={(name) => functionCategoryDisplay(designer.resources, name)}
          onSelect={handleCategory} />
        <FunctionOptionList label={T('functionList', 'Function List:')} names={names} virtual
          selected={selected} displayName={functionDisplayName} onSelect={select}
          onOpen={(name) => designer.openFunctionArguments(name)} />
      </Flex>
      <Typography.Text strong style={{ overflowWrap: 'anywhere' }}>{signature}</Typography.Text>
      <Typography.Paragraph style={{ overflowWrap: 'anywhere' }}>{selected ? functionDescriptionLocalized(designer.resources, selected) : ''}</Typography.Paragraph>
    </Flex>
  );
};

export const FunctionArgumentsBody: FC<FunctionDialogProps> = ({ designer, data, update }) => {
  const name = String(data.function ?? '');
  const parameters = useMemo(() => functionArgumentRows(name), [name]);
  const args = useMemo(() => parameters.map((_, index) => String((data.args ?? [])[index] ?? '')), [parameters, data.args]);
  const [picking, setPicking] = useState(-1);
  // The callback detaches before re-arming with the latest argument values.
  const bindPicker = useCallback((element: HTMLDivElement | null): void => {
    if (!element) {
      designer.functionArgumentPicker(-1, () => undefined);
      return;
    }
    designer.functionArgumentPicker(picking, (address) => update('args', args.map((value, index) => (index === picking ? `=${address}` : value))));
  }, [picking, designer, args, update]);
  const setArg = (index: number, value: string): void => update('args', args.map((current, at) => (at === index ? value : current)));
  return (
    <Flex ref={bindPicker} vertical gap="middle" style={{ minWidth: 0 }}>
      <Typography.Title level={5}>{functionDisplayName(name)}</Typography.Title>
      <Flex vertical gap="small">
        {parameters.map((parameter, index) => (
          <FunctionArgumentField key={`${parameter}-${index}`} parameter={parameter}
            value={args[index]} picking={picking === index} onFocus={() => setPicking(index)}
            onChange={(value) => setArg(index, value)} onToggle={() => setPicking(picking === index ? -1 : index)} />
        ))}
      </Flex>
      <Typography.Paragraph style={{ overflowWrap: 'anywhere' }}>{functionDescriptionLocalized(designer.resources, name)}</Typography.Paragraph>
      <Typography.Text style={{ overflowWrap: 'anywhere' }}>{preview(name, args)}</Typography.Text>
    </Flex>
  );
};
