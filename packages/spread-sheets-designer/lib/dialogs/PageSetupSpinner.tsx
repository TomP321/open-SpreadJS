import { Button, Input, Space } from 'antd';
import { useState, type FC, type KeyboardEvent } from 'react';
import { T } from './t.ts';

interface PageSetupSpinnerProps {
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  className?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  step?: number;
  freeText?: { text: string; onText: (text: string) => void };
}

/** Numeric draft editor with explicit stepping and support for the Auto sentinel. */
export const PageSetupSpinner: FC<PageSetupSpinnerProps> = ({
  value,
  onChange,
  ariaLabel,
  className,
  min = 0,
  max = 999,
  disabled,
  step = 1,
  freeText,
}) => {
  const externalText = disabled ? '' : (freeText?.text ?? String(value));
  const [draft, setDraft] = useState({ externalText, text: externalText });
  if (draft.externalText !== externalText)
    setDraft({ externalText, text: externalText });
  const text = draft.externalText === externalText ? draft.text : externalText;
  const setText = (next: string) => setDraft({ externalText, text: next });
  const clamp = (number: number): number =>
    Math.min(
      max,
      Math.max(
        min,
        step < 1 ? Math.round(number * 100) / 100 : Math.round(number),
      ),
    );
  const commit = (): void => {
    const number = Number(text);
    if (freeText) {
      freeText.onText(
        text.trim() === '' || (Number.isFinite(number) && !/[a-z]/i.test(text))
          ? String(Number.isFinite(number) ? clamp(number) : value)
          : text,
      );
      return;
    }
    if (text.trim() === '' || !Number.isFinite(number)) setText(String(value));
    else {
      const next = clamp(number);
      setText(String(next));
      onChange(next);
    }
  };
  const handleChange = (next: string): void => {
    setText(next);
    if (freeText) {
      freeText.onText(next);
      return;
    }
    const number = Number(next);
    if (next.trim() !== '' && Number.isFinite(number)) onChange(clamp(number));
  };
  const stepBy = (delta: number): void => {
    const next = clamp((Number.isFinite(value) ? value : min) + delta * step);
    if (freeText) freeText.onText(String(next));
    else onChange(next);
  };
  // The previous step controls were focusable click actions; Enter still belongs
  // to the dialog default and Space does not change the spinner value.
  const handleStepKey = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === ' ') event.preventDefault();
  };
  return (
    <Space.Compact className={className} size="small">
      <Input
        aria-label={ariaLabel}
        inputMode="decimal"
        value={text}
        disabled={disabled}
        onChange={(event) => handleChange(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          }
        }}
      />
      <Button
        disabled={disabled}
        data-dialog-default-enter
        onKeyDown={handleStepKey}
        aria-label={T('increase', 'Increase')}
        onClick={() => stepBy(1)}
      >
        +
      </Button>
      <Button
        disabled={disabled}
        data-dialog-default-enter
        onKeyDown={handleStepKey}
        aria-label={T('decrease', 'Decrease')}
        onClick={() => stepBy(-1)}
      >
        −
      </Button>
    </Space.Compact>
  );
};
