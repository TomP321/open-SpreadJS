import { Button, Flex, Typography } from 'antd';
import { type FC, useState } from 'react';
import {
  applyCalcFieldAdd,
  applyCalcFieldDelete,
  applyCalcFieldModify,
  calcFieldEntries,
} from '../pivot-designer.ts';
import { T } from '../dialogs/t.ts';
import { CalcFieldList } from './calc-field-list.tsx';
import { CalcInputRow } from './calc-input-row.tsx';
import { appendReference, stringList } from './calc-model.ts';
import type { PivotBodyProps } from './types.ts';

export const CalculatedFieldBody: FC<PivotBodyProps> = ({
  designer,
  data,
  update,
}) => {
  const [name, setName] = useState(String(data.name ?? 'Field1'));
  const [formula, setFormula] = useState(String(data.formula ?? '= 0'));
  const [created, setCreated] = useState(() => stringList(data.calcFields));
  const [selected, setSelected] = useState(0);
  const fields = [...stringList(data.sourceFields), ...created];
  const exists = created.includes(name) || created.includes(`Sum of ${name}`);
  const refresh = (): void => {
    const pivot = designer.activePivot();
    setCreated(pivot ? calcFieldEntries(pivot).map((field) => field.name) : []);
  };
  const insertField = (): void => {
    const field = fields[selected];
    if (!field) return;
    const next = appendReference(formula, field);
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
          if (exists) applyCalcFieldModify(designer, name, formula);
          else applyCalcFieldAdd(designer, name, formula);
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
          applyCalcFieldDelete(designer, name);
          refresh();
        }}
      />
      <Typography.Text>{T('fields', 'Fields:')}</Typography.Text>
      <CalcFieldList
        items={fields}
        selected={selected}
        onSelect={setSelected}
        label={T('fields2', 'Fields')}
      />
      <Button size="small" onClick={insertField}>
        {T('insertField', 'Insert Field')}
      </Button>
    </Flex>
  );
};
