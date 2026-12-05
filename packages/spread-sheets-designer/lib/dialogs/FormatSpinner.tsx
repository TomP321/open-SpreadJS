import { Button, Flex, Input, Space } from 'antd';
import { useState, type CSSProperties, type FC } from 'react';
import { T } from './t.ts';

interface FormatSpinnerProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
  min?: number;
  max?: number;
  ariaLabel?: string;
  style?: CSSProperties;
}

/** Keep the draft text, live integer updates and separate step actions. */
export const FormatSpinner: FC<FormatSpinnerProps> = ({
  value,
  onChange,
  className,
  min = -90,
  max = 999,
  ariaLabel,
  style,
}) => {
  const [text, setText] = useState(String(value));
  const [previous, setPrevious] = useState(value);
  if (!Object.is(previous, value)) {
    setPrevious(value);
    setText(String(value));
  }
  const clamp = (v: number): number =>
    Math.min(max, Math.max(min, Math.round(v)));
  const commit = (): void => {
    const n = Math.round(Number(text));
    if (text.trim() === '' || !Number.isFinite(n)) {
      setText(String(value));
      onChange(clamp(Number(value)));
    } else {
      const next = clamp(n);
      setText(String(next));
      onChange(next);
    }
  };
  const step = (delta: number): void => onChange(clamp(Number(value) + delta));
  return (
    <Flex
      className={`gc-format-spinner${className ? ` ${className}` : ''}`}
      style={style}
    >
      <Space.Compact block>
        <Input
          size="small"
          className="gc-format-spinner-input"
          aria-label={ariaLabel}
          value={text}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            const n = Math.round(Number(next));
            if (next.trim() !== '' && Number.isFinite(n)) onChange(clamp(n));
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commit();
            }
          }}
        />
        <Flex vertical className="gc-format-spinner-buttons">
          <Button
            size="small"
            aria-label={T('increase', 'Increase')}
            onClick={() => step(1)}
          >
            ▴
          </Button>
          <Button
            size="small"
            aria-label={T('decrease', 'Decrease')}
            onClick={() => step(-1)}
          >
            ▾
          </Button>
        </Flex>
      </Space.Compact>
    </Flex>
  );
};
