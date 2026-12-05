import { Flex, Typography } from 'antd';
import { useCallback, useMemo, useState, type FC } from 'react';
import { FunctionArgumentField } from './FunctionArgumentField.tsx';
import {
  functionArgumentRows,
  functionDescriptionLocalized,
  functionDisplayName,
  functionListSeparator,
} from '../function-library.ts';
import type { FunctionDialogProps } from './function-dialog-data.ts';

/** Preview line: filled arguments only, without the fields' `=` prefixes. TASK 89: localized name + separator. */
function preview(name: string, args: string[]): string {
  const values = args
    .map((value) =>
      String(value ?? '')
        .replace(/^=/, '')
        .trim(),
    )
    .filter((value) => value.length > 0);
  return `Formula = ${functionDisplayName(name)}(${values.join(functionListSeparator())})`;
}

export const FunctionArgumentsBody: FC<FunctionDialogProps> = ({
  designer,
  data,
  update,
}) => {
  const name = String(data.function ?? '');
  const parameters = useMemo(() => functionArgumentRows(name), [name]);
  const args = useMemo(
    () => parameters.map((_, index) => String((data.args ?? [])[index] ?? '')),
    [parameters, data.args],
  );
  const [picking, setPicking] = useState(-1);
  // The callback detaches before re-arming with the latest argument values.
  const bindPicker = useCallback(
    (element: HTMLDivElement | null): void => {
      if (!element) {
        designer.functionArgumentPicker(-1, () => undefined);
        return;
      }
      designer.functionArgumentPicker(picking, (address) =>
        update(
          'args',
          args.map((value, index) =>
            index === picking ? `=${address}` : value,
          ),
        ),
      );
    },
    [picking, designer, args, update],
  );
  const setArg = (index: number, value: string): void =>
    update(
      'args',
      args.map((current, at) => (at === index ? value : current)),
    );
  return (
    <Flex ref={bindPicker} vertical gap="middle" style={{ minWidth: 0 }}>
      <Typography.Title level={5}>{functionDisplayName(name)}</Typography.Title>
      <Flex vertical gap="small">
        {parameters.map((parameter, index) => (
          <FunctionArgumentField
            key={`${parameter}-${index}`}
            parameter={parameter}
            value={args[index]}
            picking={picking === index}
            onFocus={() => setPicking(index)}
            onChange={(value) => setArg(index, value)}
            onToggle={() => setPicking(picking === index ? -1 : index)}
          />
        ))}
      </Flex>
      <Typography.Paragraph style={{ overflowWrap: 'anywhere' }}>
        {functionDescriptionLocalized(designer.resources, name)}
      </Typography.Paragraph>
      <Typography.Text style={{ overflowWrap: 'anywhere' }}>
        {preview(name, args)}
      </Typography.Text>
    </Flex>
  );
};
