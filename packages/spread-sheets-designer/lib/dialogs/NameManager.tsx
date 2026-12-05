import { Button, Flex, Typography, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  definedNameValue,
  definedNames,
  matchNameFilter,
  nameFilterLabel,
  nameFilters,
  type DefinedNameEntry,
} from '../defined-names.ts';
import { resolveText } from '../resolve.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { NameManagerTable } from './NameManagerTable.tsx';
import {
  nameManagerText,
  nameManagerColumns,
  type NameSort,
} from './name-manager-columns.ts';

interface NameManagerProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const NameManager: FC<NameManagerProps> = ({
  designer,
  data,
  update,
}) => {
  const { token } = theme.useToken();
  const caption = (key: string, fallback: string): string =>
    nameManagerText(designer, key, fallback);
  // Parked Name Manager dialogs read the current workbook again after New/Edit/Delete.
  // The data snapshot is needed only in harnesses without a live workbook.
  // The template's data dictionary is untyped, but names and sort are supplied by Name Manager.
  let entries = (data.names ?? []) as DefinedNameEntry[];
  try {
    const workbook = designer.getWorkbook?.();
    if (workbook) entries = definedNames(workbook);
  } catch {
    /* harness */
  }
  const filter = String(data.filter ?? '');
  const sort = data.sort as NameSort | undefined; // Template binding stores the column and direction.
  const valueOf = (entry: DefinedNameEntry): string =>
    definedNameValue(designer.gc, designer.getWorkbook(), entry);
  const columns = nameManagerColumns(designer, valueOf);
  let visible = entries.filter((entry) =>
    matchNameFilter(entry, filter, valueOf(entry)),
  );
  if (sort) {
    const column = columns.find((candidate) => candidate.key === sort.key);
    if (column)
      visible = [...visible].sort(
        (a, b) =>
          column.text(a).localeCompare(column.text(b)) * (sort.direction || 1),
      );
  }
  const selected =
    visible.find((entry) => entry.id === data.selected) ?? visible[0];
  const disabled = !selected || selected.readOnly;
  const filterCaption = caption('filterWith', 'Filter with:');
  const filterLabel = filter
    ? caption(`nameFilter${filter}`, nameFilterLabel(filter))
    : caption('filter', 'Filter');
  const options = nameFilters.map(([value, label]) => ({
    value,
    text: caption(`nameFilter${value}`, label),
  }));
  const actions = [
    {
      label: caption('nameNewBtn', 'New...'),
      disabled: false,
      run: () => designer.showNewName(),
    },
    {
      label: caption('nameEditBtn', 'Edit...'),
      disabled,
      run: () => {
        if (selected && !selected.readOnly) designer.showNewName(selected.id);
      },
    },
    {
      label: resolveText('${res.delete}', designer.resources) || 'Delete',
      disabled,
      run: () => {
        if (selected && !selected.readOnly)
          void designer.confirmDeleteName(selected.id);
      },
    },
  ];
  const handleActionKey = (event: KeyboardEvent, run: () => void): void => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      run();
    }
  };
  return (
    <Flex
      vertical
      gap="small"
      className="gc-name-manager"
      style={{ minWidth: 0 }}
    >
      <Flex gap="small" align="center" wrap className="gc-name-toolbar">
        {actions.map((action) => (
          <Button
            key={action.label}
            size="small"
            aria-label={action.label}
            aria-disabled={action.disabled || undefined}
            disabled={action.disabled}
            tabIndex={action.disabled ? -1 : 0}
            onClick={action.run}
            onKeyDown={(event) => handleActionKey(event, action.run)}
          >
            {action.label}
          </Button>
        ))}
        <Flex
          align="center"
          gap="small"
          wrap
          style={{ marginInlineStart: 'auto', maxWidth: '100%', minWidth: 0 }}
        >
          <Typography.Text>{filterCaption}</Typography.Text>
          <DialogCombo
            ariaLabel={filterCaption}
            value={filter}
            displayText={filterLabel}
            initialHighlight={0}
            style={{ width: token.controlHeight * 6, maxWidth: '100%' }}
            options={options}
            onChange={(value) => update('filter', value)}
          />
        </Flex>
      </Flex>
      <NameManagerTable
        label={caption('nameManager', 'Name Manager')}
        entries={visible}
        columns={columns}
        showHeader
        selected={selected?.id}
        sort={sort}
        onSort={(key) =>
          update('sort', {
            key,
            direction: sort?.key === key && sort.direction === 1 ? -1 : 1,
          })
        }
        onSelect={(id) => update('selected', id)}
        onEdit={(id) => designer.showNewName(id)}
      />
    </Flex>
  );
};
