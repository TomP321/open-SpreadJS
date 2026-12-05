import { Button, Flex, Input, Typography, theme } from 'antd';
import { useMemo, type FC } from 'react';
import { FunctionOptionList } from './FunctionOptionList.tsx';
import { T } from './t.ts';
import {
  allCategory,
  categoryList,
  dialogCategories,
  functionCategoryDisplay,
  functionDescriptionLocalized,
  functionDisplayName,
  functionSignature,
  recommendedCategory,
} from '../function-library.ts';
import type { FunctionDialogProps } from './function-dialog-data.ts';

export const InsertFunctionBody: FC<FunctionDialogProps> = ({
  designer,
  data,
  update,
}) => {
  const { token } = theme.useToken();
  const search = String(data.search ?? '');
  const categories = dialogCategories(search);
  const category = categories.includes(String(data.category))
    ? String(data.category)
    : categories[0];
  const names = useMemo(
    () => categoryList(category, search),
    [category, search],
  );
  const selected = names.includes(String(data.function))
    ? String(data.function)
    : (names[0] ?? '');
  const signature = selected ? functionSignature(selected) : '';
  const select = (name: string): void => {
    update('function', name);
  };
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
    <Flex vertical gap="middle" className="gc-if-body" style={{ minWidth: 0 }}>
      <Typography.Text className="gc-if-label">
        {T('searchForAFunction', 'Search for a function:')}
      </Typography.Text>
      <Flex align="center" gap="small" wrap className="gc-if-search">
        <svg
          className="gc-if-search-icon"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <circle
            cx="6.5"
            cy="6.5"
            r="4.5"
            fill="none"
            stroke="#6b6b6b"
            strokeWidth="1.2"
          />
          <path d="M10 10l4.5 4.5" stroke="#6b6b6b" strokeWidth="1.4" />
        </svg>
        <Input
          aria-label={T('searchForAFunction', 'Search for a function:')}
          style={{ flex: `1 1 ${token.controlHeight * 8}px`, minWidth: 0 }}
          value={search}
          onChange={(event) => handleSearch(event.target.value)}
        />
        {search && (
          <Button
            aria-label={T('clear', 'Clear')}
            onClick={() => handleSearch('')}
          >
            {T('clear', 'Clear')}
          </Button>
        )}
      </Flex>
      <Flex gap="middle" wrap className="gc-if-lists">
        <FunctionOptionList
          label={T('functionCategory', 'Function Category:')}
          names={categories}
          selected={category}
          displayName={(name) =>
            functionCategoryDisplay(designer.resources, name)
          }
          onSelect={handleCategory}
        />
        <FunctionOptionList
          label={T('functionList', 'Function List:')}
          names={names}
          virtual
          selected={selected}
          displayName={functionDisplayName}
          onSelect={select}
          onOpen={(name) => designer.openFunctionArguments(name)}
        />
      </Flex>
      <Typography.Text
        strong
        className="gc-if-signature"
        style={{ overflowWrap: 'anywhere' }}
      >
        {signature}
      </Typography.Text>
      <Typography.Paragraph
        className="gc-if-description"
        style={{ overflowWrap: 'anywhere' }}
      >
        {selected
          ? functionDescriptionLocalized(designer.resources, selected)
          : ''}
      </Typography.Paragraph>
    </Flex>
  );
};
