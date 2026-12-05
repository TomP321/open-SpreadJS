import { useState } from 'react';
import { enabledEntries, type ContextMenuEntry } from './context-menu-model.ts';

export function useContextMenuNavigation(
  entries: ContextMenuEntry[],
  onClose: () => void,
) {
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [highlight, setHighlight] = useState<string | undefined>();
  const top = enabledEntries(entries);
  const parent = top.find((item) => openKeys.includes(item.key));
  const sub = parent?.children ? enabledEntries(parent.children) : undefined;

  const handleOpenChange = (keys: string[]): void => {
    const key = keys.at(-1);
    setOpenKeys(key ? [key] : []);
    if (key) setHighlight(key);
    else
      setHighlight((current) =>
        sub?.some((item) => item.key === current) ? parent?.key : current,
      );
  };
  const handleKey = (event: KeyboardEvent): void => {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('input,textarea,[contenteditable="true"]')
    )
      return;
    const list = sub ?? top;
    const index = list.findIndex((item) => item.key === highlight);
    const item = list[index];
    const stop = (): void => {
      event.preventDefault();
      event.stopPropagation();
    };
    switch (event.key) {
      case 'Escape':
        stop();
        onClose();
        break;
      case 'ArrowDown':
      case 'ArrowUp': {
        stop();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        let nextIndex = index + direction;
        if (index < 0 && direction < 0) nextIndex = list.length - 1;
        setHighlight(
          list.length
            ? list[(nextIndex + list.length) % list.length]?.key
            : undefined,
        );
        break;
      }
      case 'Home':
        stop();
        setHighlight(list[0]?.key);
        break;
      case 'End':
        stop();
        setHighlight(list.at(-1)?.key);
        break;
      case 'ArrowRight':
        if (!sub && item?.children) {
          stop();
          handleOpenChange([item.key]);
        }
        break;
      case 'ArrowLeft':
        if (sub) {
          stop();
          handleOpenChange([]);
          setHighlight(parent?.key);
        }
        break;
      case 'Enter':
      case ' ': {
        stop();
        if (!item) break;
        if (item.children) {
          handleOpenChange([item.key]);
          setHighlight(enabledEntries(item.children)[0]?.key);
        } else {
          item.action?.();
          onClose();
        }
        break;
      }
      default:
        break;
    }
  };
  return { openKeys, highlight, setHighlight, handleOpenChange, handleKey };
}
