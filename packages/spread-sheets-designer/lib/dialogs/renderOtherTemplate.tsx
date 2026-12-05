import type { IComponentRenderType } from '../types.ts';
import { HyperlinkPlaceBody } from './InsertDialogs.tsx';
import {
  RemoveDuplicatesBody,
  SortDialogBody,
  SubtotalDialogBody,
  TextToColumnsWizard,
  ValidationHighlightBody,
} from './DataDialogs.tsx';
import { TabColorEditor } from './TabColorEditor.tsx';
import { DialogOptionList } from './DialogOptionList.tsx';
import { useTemplateRenderContext } from './template-render-context.ts';
import { dh } from './dialog-render-values.ts';
import { UnhideSheetList } from './UnhideSheetList.tsx';
import { FindResults } from './FindResults.tsx';
import { renderPivotTemplate } from './renderPivotTemplate.tsx';

export function renderOtherTemplate(
  component: IComponentRenderType,
  ctx: ReturnType<typeof useTemplateRenderContext>,
) {
  const { data, update } = ctx;
  switch (component.type) {
    case 'MoveOrCopySheetList': {
      // The Move or Copy controller supplies sheet-name strings through the template draft.
      const rows = [
        ...(data.names as string[]).map((name) => ({
          label: name,
          value: name,
        })),
        {
          label: dh(ctx.designer, 'moveToEnd', '(move to end)'),
          value: '(move to end)',
        },
      ];
      return (
        <DialogOptionList
          visibleRows={5}
          listbox
          label={dh(ctx.designer, 'beforeSheet', 'Before sheet:')}
          options={rows.map((row, index) => ({
            key: index,
            label: row.label,
            selected: data.before === row.value,
          }))}
          onSelect={(index) => update('before', rows[index]?.value)}
        />
      );
    }
    case 'TabColorEditor':
      return (
        <TabColorEditor designer={ctx.designer} data={data} update={update} />
      );
    case 'UnhideSheetList':
      return (
        <UnhideSheetList designer={ctx.designer} data={data} update={update} />
      );
    case 'CustomSortBody':
      return (
        <SortDialogBody designer={ctx.designer} data={data} update={update} />
      );
    case 'RemoveDuplicatesBody':
      return (
        <RemoveDuplicatesBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'TextToColumnsWizard':
      return (
        <TextToColumnsWizard
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'SubtotalBody':
      return (
        <SubtotalDialogBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'ValidationHighlight':
      return (
        <ValidationHighlightBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'HyperlinkPlace':
      return <HyperlinkPlaceBody designer={ctx.designer} update={update} />;
    case 'FindResults':
      return <FindResults data={data} />;
    default:
      return renderPivotTemplate(component, ctx);
  }
}
