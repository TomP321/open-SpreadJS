import { Button, Flex, Typography } from 'antd';
import { type FC, useState } from 'react';
import {
  applyCalcItemAdd,
  applyCalcItemDelete,
  pivotItemNames,
} from '../pivot-designer.ts';
import { T } from '../dialogs/t.ts';
import { CalcFieldList } from './calc-field-list.tsx';
import { CalcInputRow } from './calc-input-row.tsx';
import { appendReference, stringList } from './calc-model.ts';
import type { PivotBodyProps } from './types.ts';

export const CalculatedItemBody: FC<PivotBodyProps> = ({
  designer,
  data,
  update,
}) => {
  const [name, setName] = useState(String(data.name ?? 'Formula1'));
  const [formula, setFormula] = useState(String(data.formula ?? '= 0'));
  const [fieldIndex, setFieldIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [added, setAdded] = useState<string[]>([]);
  const pivot = designer.activePivot();
  const sourceName = String(data.sourceName ?? '');
  const fields = stringList(data.pivotFields);
  const initialItems = stringList(data.items);
  const items = [
    ...initialItems,
    ...added.filter((item) => !initialItems.includes(item)),
  ];
  const created = pivot
    ? pivot.getCalcItems(sourceName).map((item) => String(item.calcItemName))
    : [];
  const exists = created.includes(name);
  const refresh = (): void =>
    setAdded(pivot ? pivotItemNames(pivot, sourceName) : []);
  const insertReference = (reference: string): void => {
    const next = appendReference(formula, reference);
    update('formula', next);
    setFormula(next);
  };
  return (
    <Flex vertical gap="small">
      <CalcInputRow
        label={T('name2', 'Name:')}
        inputLabel={T('name', 'Name')}
        value={name}
        onChange={setName}
        action={exists ? 'Modify' : 'Add'}
        onAction={() => {
          applyCalcItemAdd(designer, sourceName, name, formula);
          refresh();
        }}
      />
      <CalcInputRow
        label={T('formula', 'Formula:')}
        inputLabel={T('formula2', 'Formula')}
        value={formula}
        onChange={setFormula}
        action={T('delete', 'Delete')}
        onAction={() => {
          applyCalcItemDelete(designer, sourceName, name);
          refresh();
        }}
      />
      <Flex gap="small">
        <Flex vertical flex={1} gap="small">
          <Typography.Text>{T('fields', 'Fields:')}</Typography.Text>
          <CalcFieldList
            items={fields}
            selected={fieldIndex}
            onSelect={(index) => {
              setFieldIndex(index);
              setItemIndex(0);
              update('sourceName', fields[index] ?? '');
            }}
            label={T('fields2', 'Fields')}
          />
          <Button
            size="small"
            onClick={() => {
              if (fields[fieldIndex]) insertReference(fields[fieldIndex]);
            }}
          >
            {T('insertField', 'Insert Field')}
          </Button>
        </Flex>
        <Flex vertical flex={1} gap="small">
          <Typography.Text>{T('items', 'Items:')}</Typography.Text>
          <CalcFieldList
            items={items}
            selected={itemIndex}
            onSelect={setItemIndex}
            label={T('items2', 'Items')}
          />
          <Button
            size="small"
            onClick={() => {
              if (items[itemIndex])
                insertReference(`${sourceName}[${items[itemIndex]}]`);
            }}
          >
            {T('insertItem', 'Insert Item')}
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
};
