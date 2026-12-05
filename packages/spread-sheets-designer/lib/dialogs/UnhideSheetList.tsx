import { useState, type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { DialogOptionList } from './DialogOptionList.tsx';
import { dh } from './dialog-render-values.ts';

interface UnhideSheetListProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string, value: unknown) => void;
}

export const UnhideSheetList: FC<UnhideSheetListProps> = ({
  designer,
  data,
  update,
}) => {
  // The unhide controller stores both available and selected sheet names in the dynamic draft.
  const names = data.names as string[];
  const selected = data.selected as string[];
  const [anchor, setAnchor] = useState(0);
  // TASK 121: the list is keyboard-driven — arrows move the highlighted row, Space toggles it.
  const [cursor, setCursor] = useState(0);
  return (
    <DialogOptionList
      visibleRows={6}
      listbox
      multiple
      label={dh(designer, 'unhideSheets', 'Unhide one or more sheets:')}
      options={names.map((name, index) => ({
        key: index,
        label: name,
        selected: selected.includes(name),
        active: cursor === index,
      }))}
      onHighlight={setCursor}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          event.stopPropagation();
          setCursor((at) =>
            Math.max(
              0,
              Math.min(
                names.length - 1,
                at + (event.key === 'ArrowDown' ? 1 : -1),
              ),
            ),
          );
        } else if (
          (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
          event.target instanceof HTMLElement &&
          event.target.matches('[role=option]') &&
          names.length > 1
        ) {
          const options = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
          );
          const index = options.indexOf(event.target);
          const next =
            options[
              Math.max(
                0,
                Math.min(
                  options.length - 1,
                  index + (event.key === 'ArrowRight' ? 1 : -1),
                ),
              )
            ];
          event.preventDefault();
          event.stopPropagation();
          next?.focus();
          next?.dispatchEvent(
            new MouseEvent('click', { bubbles: true, ctrlKey: true }),
          );
        } else if (event.key === 'Home') {
          event.preventDefault();
          event.stopPropagation();
          setCursor(0);
        } else if (event.key === 'End') {
          event.preventDefault();
          event.stopPropagation();
          setCursor(names.length - 1);
        } else if (event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          const name = names[cursor];
          if (name)
            update(
              'selected',
              selected.includes(name)
                ? selected.filter((item) => item !== name)
                : [...selected, name],
            );
          setAnchor(cursor);
        }
      }}
      onSelect={(index, event) => {
        const name = names[index];
        if (event.shiftKey)
          update(
            'selected',
            names.slice(Math.min(anchor, index), Math.max(anchor, index) + 1),
          );
        else if (event.ctrlKey || event.metaKey) {
          update(
            'selected',
            selected.includes(name)
              ? selected.filter((item) => item !== name)
              : [...selected, name],
          );
          setAnchor(index);
        } else {
          update('selected', [name]);
          setAnchor(index);
        }
        setCursor(index);
      }}
    />
  );
};
