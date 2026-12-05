import type { DesignerApi as Designer } from '../designer-api.ts';
import { type FC, useState } from 'react';
import { Flex, Typography, Input } from 'antd';
import { T } from './t.ts';
import { DialogOptionList } from './DialogOptionList.tsx';

/** Go To: the names list (click fills the reference editor) plus the editor. */
interface GoToBodyProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const GoToBody: FC<GoToBodyProps> = ({ data, update }) => {
  // The Go To template supplies the names array through the dynamic DialogData payload.
  const names = (data.names as string[]) ?? [];
  const [selected, setSelected] = useState(-1);
  return (
    <Flex
      vertical
      gap="small"
      className="gc-goto-dialog"
      style={{ minWidth: 0 }}
    >
      <Typography.Text>{T('goTo2', 'Go to:')}</Typography.Text>
      <DialogOptionList
        visibleRows={6}
        label={T('goTo2', 'Go to:')}
        options={names.map((name, index) => ({
          key: index,
          label: name,
          selected: index === selected,
        }))}
        onSelect={(index) => {
          setSelected(index);
          update('reference', names[index]);
        }}
      />
      <Typography.Text>{T('reference', 'Reference:')}</Typography.Text>
      <Input
        size="small"
        className="gc-dialog-input gc-template-input gc-goto-reference"
        aria-label={T('reference', 'Reference:')}
        value={String(data.reference ?? '')}
        onChange={(event) => update('reference', event.target.value)}
        autoFocus
      />
    </Flex>
  );
};
