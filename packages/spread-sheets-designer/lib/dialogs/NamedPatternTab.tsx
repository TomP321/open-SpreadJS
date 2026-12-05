import { useMemo, type FC } from 'react';
import { Button, Flex, Input, theme } from 'antd';
import { NamedPatternTable } from './NamedPatternTable.tsx';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt, st } from './settings-labels.ts';

/** Named Patterns tab over the public `InputMask.namedPattern()` API. */
export const NamedPatternTab: FC = () => {
  const { designer, data, update } = useSettingsDialogContext();
  const { token } = theme.useToken();
  const inputMask = designer.gc.Spread.Sheets.InputMask;
  const patterns = useMemo(
    () => data.patterns ?? inputMask?.getNamedPatterns?.() ?? [],
    [data.patterns, inputMask],
  );
  const write = (next: { name: string; pattern: string }[]): void =>
    update('patterns', next);
  const name = String(data.patternName ?? '');
  const pattern = String(data.patternValue ?? '');
  return (
    <Flex className="gc-setting-named-patterns" wrap gap="middle" align="start">
      <Flex
        className="gc-setting-col gc-setting-pattern-form"
        vertical
        gap="small"
      >
        <div className="gc-setting-label">{rt(designer, st('name'))}</div>
        <Input
          size="small"
          aria-label={rt(designer, st('name'))}
          value={name}
          onChange={(event) => update('patternName', event.target.value)}
        />
        <div className="gc-setting-label gc-setting-pattern-label">
          {rt(designer, st('pattern'))}
        </div>
        <Input.TextArea
          className="gc-setting-pattern-text"
          style={{ minHeight: token.controlHeight * 2 }}
          aria-label={rt(designer, st('pattern'))}
          value={pattern}
          onChange={(event) => update('patternValue', event.target.value)}
        />
        <Flex className="gc-setting-pattern-buttons" wrap gap="small">
          <Button
            size="small"
            onClick={() => {
              const trimmed = name.trim();
              if (!trimmed) return;
              const rest = patterns.filter((entry) => entry.name !== trimmed);
              write([...rest, { name: trimmed, pattern }]);
            }}
          >
            {rt(designer, '${res.add}') || 'Add'}
          </Button>
          <Button
            size="small"
            onClick={() => {
              const trimmed = name.trim();
              if (!trimmed) return;
              write(patterns.filter((entry) => entry.name !== trimmed));
              update('patternName', '');
              update('patternValue', '');
            }}
          >
            {rt(designer, '${res.delete}') || 'Delete'}
          </Button>
        </Flex>
      </Flex>
      <Flex className="gc-setting-col" vertical gap="small">
        <div className="gc-setting-label">
          {rt(designer, st('namedPatternsList'))}
        </div>
        <NamedPatternTable
          label={rt(designer, st('namedPatternsList'))}
          nameLabel={rt(designer, st('name'))}
          patternLabel={rt(designer, st('pattern'))}
          patterns={patterns}
          selected={name}
          onSelect={(entry) => {
            update('patternName', entry.name);
            update('patternValue', entry.pattern);
          }}
        />
      </Flex>
    </Flex>
  );
};
