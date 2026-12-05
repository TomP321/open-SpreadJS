import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommandGroup } from '../../types.ts';
import { commandOf, resource } from '../../app-helpers.ts';
import { Typography } from 'antd';
import { DropdownControl } from '../dropdown-controls/DropdownControl.tsx';
import { ShapeInsertGallery } from '../gallery-controls/ShapeInsertGallery.tsx';
import { ShapeStylesGallery } from '../gallery-controls/ShapeStylesGallery.tsx';
import { CommandControl } from './CommandControl.tsx';
import { nodeKey } from './group-model.ts';

/* Shape Styles: one inline gallery (two rows of seven "Abc" tiles, scroll and "show all" buttons) stands for
 * the seven tile commands and the launcher of the config; the other six entries render nothing. */
const SHAPE_STYLE_RE = /^shapeStyle[1-7]$/;

interface ConfigNodeProps {
  node: ICommandGroup | string;
  rootLevel?: boolean;
}

export const ConfigNode: FC<ConfigNodeProps> = ({ node, rootLevel }) => {
  const designer = useDesigner();
  if (typeof node === 'string') {
    if (node === 'separator')
      return rootLevel ? (
        <div className="gc-designer-ribbon-separator" />
      ) : (
        <div className="gc-designer-component-separator-vertical" />
      );
    if (node === 'shapeStyle1') return <ShapeStylesGallery />;
    if (SHAPE_STYLE_RE.test(node) || node === 'shapeStylesMore') return null;
    if (node === 'shapeFormatInsertShapes') return <ShapeInsertGallery />;
    return <CommandControl name={node} />;
  }
  if (node.type === 'separator') {
    const compact = !rootLevel || !!node.className?.startsWith('rb-sep');
    const separatorClass = compact
      ? 'gc-designer-component-separator-vertical'
      : 'gc-designer-ribbon-separator';
    return (
      <div
        className={`${separatorClass}${node.className ? ` ${node.className}` : ''}`}
      />
    );
  }
  const commandName =
    typeof node.command === 'string' ? node.command : undefined;
  if (commandName === 'shapeStylesMore') return null;
  if (node.command && typeof node.command === 'object') {
    return (
      <Typography.Text strong>
        {resource(
          designer,
          node.command.title ?? node.command.commandName ?? '',
        )}
      </Typography.Text>
    );
  }
  if (node.children || node.commands) {
    if (commandName) {
      const command = commandOf(designer, commandName);
      if (command?.type === 'comboBox' || command?.type === 'editableSelect')
        return <CommandControl name={commandName} />;
      return <DropdownControl name={commandName} node={node} />;
    }
    return (
      <div
        className={`gc-designer-component-container gc-designer-flex-default${node.direction === 'vertical' ? ' gc-designer-component-container-vertical' : ''}${node.className ? ` ${node.className}` : ''}`}
        data-direction={node.direction ?? 'row'}
      >
        {(node.children ?? node.commands ?? []).map((child, index) => (
          <ConfigNode key={nodeKey(child, index)} node={child} />
        ))}
      </div>
    );
  }
  if (commandName) return <CommandControl name={commandName} />;
  return null;
};
