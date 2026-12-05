import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommandGroup } from '../../types.ts';
import { isBig } from '../../app-helpers.ts';
import { DropdownControl } from '../dropdown-controls/DropdownControl.tsx';
import { RibbonCommandButton } from '../direct-controls/RibbonCommandButton.tsx';
import { CheckBoxControl } from '../direct-controls/CheckBoxControl.tsx';
import { LabelControl } from '../direct-controls/LabelControl.tsx';
import { ComboBoxControl } from '../combo-controls/ComboBoxControl.tsx';
import { SpinnerControl } from '../combo-controls/SpinnerControl.tsx';
import { FontSizeControl } from '../combo-controls/FontSizeControl.tsx';
import { ThemeControl } from '../theme-controls/ThemeControl.tsx';
import { ColorPickerControl } from '../color-controls/ColorPickerControl.tsx';
import { TemplateRowControl } from '../combo-controls/TemplateRowControl.tsx';
import { resolveCommandControl } from './resolve-command-control.ts';

interface CommandControlProps {
  name: string;
  node?: ICommandGroup;
}

export const CommandControl: FC<CommandControlProps> = ({ name, node }) => {
  const designer = useDesigner();
  const resolved = resolveCommandControl(designer, name);
  if (!resolved) return null;
  const { command, state, type, label, title, disabled } = resolved;
  // TASK 135: the official draws Sheet Options dividers as context-guarded
  // `RibbonSeparator` commands, not config separators.
  if (type === 'RibbonSeparator')
    return <div className="gc-designer-ribbon-separator" />;
  if (type === 'SolidSpreadTemplate')
    return (
      <TemplateRowControl
        name={name}
        command={command}
        state={state}
        title={title}
        text={label}
        disabled={disabled}
      />
    );
  if (type === 'checkbox' || type === 'dbclickCheckbox')
    return (
      <CheckBoxControl
        name={name}
        command={command}
        state={state}
        title={title}
        text={label}
        disabled={disabled}
      />
    );
  if (
    name === 'ThemeSetting' ||
    name === 'ThemeColors' ||
    name === 'ThemeFonts'
  )
    return <ThemeControl name={name} title={title} />;
  if (type === 'label')
    return (
      <LabelControl
        name={name}
        text={label || title}
        title={title}
        icon={command.iconClass}
        width={command.maxWidth}
      />
    );
  if (type === 'spinner')
    return <SpinnerControl name={name} state={state} title={title} />;
  if (name === 'fontSize')
    return (
      <FontSizeControl
        name={name}
        command={command}
        state={state}
        title={title}
      />
    );
  if (type === 'comboBox' || type === 'editableSelect')
    return (
      <ComboBoxControl
        name={name}
        command={command}
        state={state}
        title={title}
        text={label}
        editable={type === 'editableSelect' || command.comboWidth === 100}
      />
    );
  if (type === 'colorPicker')
    return (
      <ColorPickerControl
        name={name}
        command={command}
        state={state}
        title={title}
        disabled={disabled}
      />
    );
  if (
    type === 'dropdown' ||
    type === 'RibbonList' ||
    type === 'RibbonSplitListItem' ||
    node?.children ||
    node?.commands
  )
    return <DropdownControl name={name} node={node} />;
  const big = isBig(designer, command);
  return (
    <RibbonCommandButton
      name={name}
      command={command}
      title={title}
      text={big ? label || title : label}
      big={big}
      disabled={disabled}
    />
  );
};
