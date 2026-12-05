import { Checkbox, Flex } from 'antd';
import { useId, type FC, type KeyboardEvent, type ReactNode } from 'react';
import { RadioNameContext } from './radio-name-context.ts';
import { TemplateRadio } from './TemplateRadio.tsx';

export interface CustomOption {
  text: string;
  value: unknown;
}

// Retain the internal names used by the existing widget contract tests.
// These now exercise the same controls as the dialog bodies.
export { DialogCombo as CustomSelect } from './DialogCombo.tsx';
export { PageSetupSpinner as TrialSpinner } from './PageSetupSpinner.tsx';
export { useRadioName } from './radio-name-context.ts';

interface CustomCheckboxProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
  tabStop?: boolean;
}

export const CustomCheckbox: FC<CustomCheckboxProps> = ({
  checked,
  onChange,
  label,
  disabled,
  className,
  tabStop,
}) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (disabled || (event.key !== ' ' && !(tabStop && event.key === 'Enter')))
      return;
    event.preventDefault();
    event.stopPropagation();
    onChange(!checked);
  };
  return (
    <Flex
      className={className}
      tabIndex={tabStop ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (!disabled && event.currentTarget === event.target)
          onChange(!checked);
      }}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        aria-label={label}
        tabIndex={-1}
        skipGroup
        onChange={(event) => onChange(event.target.checked)}
      >
        {label}
      </Checkbox>
    </Flex>
  );
};

interface CustomRadioProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
  className?: string;
  groupName?: string;
}

export const CustomRadio: FC<CustomRadioProps> = ({
  onChange,
  groupName,
  ...props
}) => <TemplateRadio {...props} name={groupName} onSelect={onChange} />;

interface CustomRadioGroupProps {
  children: ReactNode;
  className?: string;
  name?: string;
}

/** Share the native radio name without owning or overriding template bindings. */
export const CustomRadioGroup: FC<CustomRadioGroupProps> = ({
  children,
  className,
  name,
}) => {
  const id = useId();
  return (
    <div
      role="radiogroup"
      className={`gc-radio-group${className ? ` ${className}` : ''}`}
    >
      <RadioNameContext.Provider
        value={name ?? `gc-radio${id.replace(/:/g, '')}`}
      >
        {children}
      </RadioNameContext.Provider>
    </div>
  );
};

/* TASK 152 (`.probe/t152/t2csteps-official.json`, `dom.json`, `list.cjs extras`): the trial's
 * canvas/text-list widgets park their core clipboard helper INSIDE the dialog — one 166x36
 * textarea (and a second 164x34 one where the list also offers copy/paste), both at the VIEWPORT
 * origin, invisible but present in the layout tree (Name Manager got the same treatment in
 * TASK 148 for its filter editor). Without it the DOM probe reports those boxes as
 * official-only for Text to Columns, the CF rule editor and the CF Rules Manager. */
interface ParkedClipboardEditorsProps {
  second?: boolean;
}

export const ParkedClipboardEditors: FC<ParkedClipboardEditorsProps> = ({
  second = false,
}) => {
  return (
    <>
      {/* TASK 152 round 7 (battery T2C/cf textarea pair): the trial's 166x36 editor enumerates
       * first and matches :hover; the 164x34 sibling never does (it sits under the modal
       * overlay in the trial). pointer-events:none reproduces that hover pattern exactly. */}
      <textarea
        className="gc-parked-clipboard-editor"
        tabIndex={-1}
        aria-hidden="true"
        readOnly
      />
      {second && (
        <textarea
          className="gc-parked-clipboard-editor gc-parked-clipboard-editor2"
          tabIndex={-1}
          aria-hidden="true"
          readOnly
        />
      )}
    </>
  );
};
