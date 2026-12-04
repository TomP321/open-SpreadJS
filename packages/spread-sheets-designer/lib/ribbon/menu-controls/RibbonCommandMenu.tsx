import { Flex, Menu, theme } from 'antd';
import { useRef, useState, type FC, type KeyboardEvent } from 'react';
import { useDesigner } from '../../store.ts';
import { hasFlyout, ribbonMenuEntries, runRibbonMenuCommand, type MenuNode, type RibbonMenuCommand } from './ribbon-menu-model.ts';
import { ribbonMenuItems } from './ribbon-menu-items.tsx';
import { RibbonCommandFlyout } from './RibbonCommandFlyout.tsx';
import { ColorMenu } from '../color-controls/ColorMenu.tsx';
import { ConditionalFormattingFlyout } from '../conditional-controls/ConditionalFormattingFlyout.tsx';

interface RibbonCommandMenuProps {
  nodes: MenuNode[];
  textOnly?: boolean;
  onBack?: () => void;
}

interface OpenFlyout {
  key: string;
  anchor: HTMLElement;
  focus: boolean;
}

export const RibbonCommandMenu: FC<RibbonCommandMenuProps> = ({ nodes, textOnly = false, onBack }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const container = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<OpenFlyout | null>(null);
  const entries = ribbonMenuEntries(designer, nodes);
  const commands = entries.filter((entry) => entry.kind === 'command');
  const active = commands.find((entry) => entry.key === open?.key && !entry.disabled);
  const close = (): void => setOpen(null);
  const openEntry = (entry: RibbonMenuCommand, target: EventTarget | null, focus = false): void => {
    if (!(target instanceof HTMLElement) || entry.disabled || !hasFlyout(entry)) {
      close();
      return;
    }
    setOpen({ key: entry.key, anchor: target, focus });
  };
  const goBack = (): void => {
    open?.anchor.focus();
    close();
  };
  const handleKey = (event: KeyboardEvent<HTMLElement>): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.closest('.os-ribbon-command-menu') !== container.current) return;
    if (event.key === 'ArrowLeft' && onBack) {
      event.stopPropagation();
      event.preventDefault();
      onBack();
    }
    if (event.key !== 'ArrowRight') return;
    const entry = commands.find((item) => item.key === target.closest('[data-ribbon-entry]')?.getAttribute('data-ribbon-entry'));
    if (!entry || entry.disabled || !hasFlyout(entry)) return;
    event.stopPropagation();
    event.preventDefault();
    openEntry(entry, target.closest('[data-ribbon-entry]'), true);
  };
  const items = ribbonMenuItems(entries, textOnly, active?.key, token, {
    onHover: (entry, event) => openEntry(entry, event.currentTarget),
    onActivate: (entry, event) => {
      event.stopPropagation();
      if (entry.disabled) return;
      if (!hasFlyout(entry)) runRibbonMenuCommand(designer, entry.name);
      else if (open?.key === entry.key) close();
      else openEntry(entry, event.currentTarget, event.type === 'keydown');
    },
  });
  return (
    <Flex vertical className="os-ribbon-command-menu" ref={container}
      onMouseLeave={close}
      onMouseOver={(event) => {
        if (event.target instanceof Element && event.target.closest('.os-ribbon-command-menu') === container.current
          && event.target.closest('[role="menuitem"][aria-disabled="true"]')) close();
      }}
      onKeyDown={handleKey} style={{ position: 'relative' }}>
      <Menu mode="vertical" items={items} selectedKeys={commands.filter((entry) => entry.checked).map((entry) => entry.key)}
        style={{ borderInlineEnd: 0 }} />
      {active && open && container.current && <RibbonCommandFlyout key={active.key} anchor={open.anchor} container={container.current}
        title={active.title} focus={open.focus} onBack={goBack}>
        <RibbonCommandFlyoutContent entry={active} onBack={goBack} />
      </RibbonCommandFlyout>}
    </Flex>
  );
};

interface RibbonCommandFlyoutContentProps {
  entry: RibbonMenuCommand;
  onBack: () => void;
}

const RibbonCommandFlyoutContent: FC<RibbonCommandFlyoutContentProps> = ({ entry, onBack }) => {
  if (entry.color) return <ColorMenu command={entry.name} />;
  if (['dataBar', 'colorScalesList', 'iconSetList'].includes(entry.name))
    return <ConditionalFormattingFlyout command={entry.name} />;
  return <RibbonCommandMenu nodes={entry.children} onBack={onBack} />;
};
