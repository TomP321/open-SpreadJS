import React, { type FC } from 'react';
import { theme, Button, Flex } from 'antd';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { CfManagerTable } from './CfManagerTable.tsx';
import type { Props } from './cf-dialog-props.ts';
import type { RuleRow } from './cf-rule-row.ts';
import { L } from './CfLabel.tsx';
import { Sel } from './CfSelect.tsx';

/** The body of the "Conditional Formatting Rules Manager" dialog. */
export const RuleManagerBody: FC<Props> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const surface = useDialogSurfaceStyle();
  // The rules manager command supplies RuleRow entries through dynamic dialog data.
  const rows = (data.rules ?? []) as RuleRow[];
  // The trial lists rules with the highest priority first — newest added at the top.
  const shown = [...rows].reverse();
  const selected = Number(data.selected ?? -1);
  const selectedIndex = shown[selected]?.index ?? selected;
  /* TASK 152 (`.probe/t152/dom.json` + `detail-official-*.json`): the trial's rule toolbar buttons
   * are 96x28 (New Rule... 96, Edit Rule... 92.7, Delete Rule 96.7, Move Up/Down 32) with our
   * counterparty's own glyph at +6,+6 (13.7x16) and the caption at +24.7 (20 tall); the two move
   * buttons carry the glyph only. Icons are our own paths (TASK 151 owns icons.tsx, so they live
   * here next to the dialog that uses them). */
  const toolIcon = (
    kind: 'add' | 'edit' | 'del' | 'up' | 'down',
  ): React.ReactElement => {
    const stroke: React.SVGProps<SVGPathElement> = {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    };
    return (
      <span className="gc-cf-tool-icon" aria-hidden="true">
        <svg width="1em" height="1em" viewBox="0 0 14 16">
          {kind === 'add' && (
            <>
              <path d="M2 1.5h6.5L12 5v9.5H2z" {...stroke} />
              <path d="M5.3 8.4h3.4M7 6.7v3.4" {...stroke} />
            </>
          )}
          {kind === 'edit' && (
            <>
              <path d="M2 13.9h10.5" {...stroke} />
              <path d="M3 11.2 9.6 4.6l1.8 1.8L4.8 13 3 13.9z" {...stroke} />
            </>
          )}
          {kind === 'del' && (
            <>
              <path d="M2 1.5h6.5L12 5v9.5H2z" {...stroke} />
              <path d="M4.6 8.4h4.8" {...stroke} />
            </>
          )}
          {kind === 'up' && (
            <path
              d="M8 12.5 2.5 7 8 1.5"
              transform="rotate(90 8 8)"
              {...stroke}
            />
          )}
          {kind === 'down' && (
            <path
              d="M8 3.5 13.5 9 8 14.5"
              transform="rotate(90 8 8)"
              {...stroke}
            />
          )}
        </svg>
      </span>
    );
  };
  const tool = (
    label: string,
    disabled: boolean,
    onClick: () => void,
    act: 'add' | 'edit' | 'del' | 'up' | 'down',
    arrow?: 'up' | 'down',
  ): React.ReactElement => (
    // Unavailable actions remain focusable and visually subdued; the caller
    // keeps the original no-op guards and Enter still submits the dialog.
    <Button
      size="small"
      data-dialog-default-enter
      onKeyDown={(event) => {
        if (event.key === ' ') event.preventDefault();
      }}
      data-cf-act={act}
      className="gc-cf-tool"
      onClick={onClick}
      style={{ color: disabled ? token.colorTextDisabled : undefined }}
      aria-label={
        arrow
          ? T(
              arrow === 'up' ? 'moveUp' : 'moveDown',
              arrow === 'up' ? 'Move Up' : 'Move Down',
            )
          : undefined
      }
      icon={toolIcon(act)}
    >
      {arrow ? undefined : label}
    </Button>
  );
  return (
    <Flex vertical gap="small" className="gc-cf-manager" style={surface}>
      <Flex align="center" wrap gap="small" className="gc-cf-manager-scope">
        {/* TASK 152 (battery key `combobox:Show formatting rules for:  `): the trial's aria-label
         * carries the label text INCLUDING its trailing space; the field is not a Tab stop there. */}
        <L>{T('showFormattingRulesFor', 'Show formatting rules for:')}</L>
        <Sel
          ariaLabel={`${T('showFormattingRulesFor', 'Show formatting rules for:')} `}
          fieldTabIndex={-1}
          value={String(data.scope ?? 'selection')}
          options={[
            {
              text: T('currentSelection', 'Current Selection'),
              value: 'selection',
            },
            { text: T('thisSheet', 'This Sheet'), value: 'sheet' },
            ...(() => {
              const wb = designer.getWorkbook();
              const active = wb.getActiveSheet().name();
              return Array.from({ length: wb.getSheetCount() }, (_, i) =>
                wb.getSheet(i).name(),
              )
                .filter((n) => n !== active)
                .map((n) => ({
                  text: `${T('sheetScopePrefix', 'Sheet:')} ${n}`,
                  value: `sheet:${n}`,
                }));
            })(),
          ]}
          onChange={(next) =>
            designer.refreshConditionalRuleManager(String(next))
          }
        />
      </Flex>
      <Flex wrap gap="small" className="gc-cf-manager-toolbar">
        {tool(
          T('newRule', 'New Rule...'),
          false,
          () => designer.newConditionalRule(),
          'add',
        )}
        {/* TASK 146 (cf/conditionFormatManageRule.disabled Edit/Delete): the trial renders these
         * toolbar buttons ENABLED even with zero rules; the click is a no-op without a selection. */}
        {tool(
          T('editRuleEllipsis', 'Edit Rule...'),
          false,
          () => {
            if (selected >= 0) designer.editConditionalRule(selectedIndex);
          },
          'edit',
        )}
        {tool(
          T('deleteRule', 'Delete Rule'),
          false,
          () => {
            if (selected >= 0) designer.deleteConditionalRule(selectedIndex);
          },
          'del',
        )}
        {tool(
          '',
          selected < 0 || selected === 0,
          () => {
            if (selected >= 0) designer.moveConditionalRule(selectedIndex, 1);
          },
          'up',
          'up',
        )}
        {tool(
          '',
          selected < 0 || selected >= shown.length - 1,
          () => {
            if (selected >= 0 && selected < shown.length - 1)
              designer.moveConditionalRule(selectedIndex, -1);
          },
          'down',
          'down',
        )}
      </Flex>
      {/* TASK 146 (cf/conditionFormatManageRule ctrl "textarea"): the trial keeps an off-screen
       * cell editor attached to its canvas rule list; ours keeps the same hidden-editing slot. */}
      <textarea
        className="gc-cf-manager-editor"
        aria-hidden="true"
        tabIndex={-1}
        value=""
        readOnly
      />
      <CfManagerTable
        rows={shown}
        selected={selected}
        onSelect={(index) => update('selected', index)}
        onToggle={(row) =>
          designer.toggleConditionalRuleStop(row.index, !row.stopIfTrue)
        }
      />
    </Flex>
  );
};
