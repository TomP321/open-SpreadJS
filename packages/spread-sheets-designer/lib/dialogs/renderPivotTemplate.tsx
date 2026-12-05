import type { IComponentRenderType } from '../types.ts';
import {
  FieldSettingsBody,
  InsertPivotTableBody,
  MovePivotTableBody,
  PivotTableOptionsBody,
  PivotGroupingBody,
  ValueFieldSettingsBody,
  CalculatedFieldBody,
  CalculatedItemBody,
  ReportFilterPagesBody,
  SolveOrderBody,
} from '../pivot-dialogs.tsx';
import { useTemplateRenderContext } from './template-render-context.ts';

export function renderPivotTemplate(
  component: IComponentRenderType,
  ctx: ReturnType<typeof useTemplateRenderContext>,
) {
  const { data, update } = ctx;
  switch (component.type) {
    case 'PivotCreateBody':
      return (
        <InsertPivotTableBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'PivotMoveBody':
      return <MovePivotTableBody data={data} update={update} />;
    case 'PivotValueFieldBody':
      return (
        <ValueFieldSettingsBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'PivotFieldSettingsBody':
      return (
        <FieldSettingsBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'PivotOptionsBody':
      return <PivotTableOptionsBody data={data} update={update} />;
    /* TASK 93: the Grouping dialog body. */
    case 'PivotGroupingBody':
      return <PivotGroupingBody data={data} update={update} />;
    /* TASK 77: Fields, Items & Sets dialogs + the report-filter confirmation. */
    case 'PivotCalcFieldBody':
      return (
        <CalculatedFieldBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'PivotCalcItemBody':
      return (
        <CalculatedItemBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'PivotSolveOrderBody':
      return (
        <SolveOrderBody designer={ctx.designer} data={data} update={update} />
      );
    case 'PivotReportFilterBody':
      return <ReportFilterPagesBody data={data} />;
    default:
      return undefined;
  }
}
