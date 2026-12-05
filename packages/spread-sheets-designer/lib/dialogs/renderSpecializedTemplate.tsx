import type { IComponentRenderType } from '../types.ts';
import {
  FunctionArgumentsBody,
  InsertFunctionBody,
} from './FunctionDialogs.tsx';
import { GoToBody, GoToSpecialBody, SeriesBody } from './GoToDialogs.tsx';
import {
  CellStatesManagerBody,
  CreateCellStateBody,
} from './CellStatesDialogs.tsx';
import {
  NewFormattingRuleBody,
  RuleManagerBody,
} from './ConditionalFormattingDialogs.tsx';
import { CfQuickRuleBody } from './CfQuickRuleDialog.tsx';
import { ChangeChartTypeBody, InsertChartBody } from './ChartTypeDialogs.tsx';
import {
  HiddenEmptyCellsBody,
  SelectDataBody,
  type SelectDataDraft,
} from './SelectDataDialogs.tsx';
import { NewTableStyleBody, NewPivotStyleBody } from './TableStyleDialogs.tsx';
import { FormulaSparklineBody } from './FormulaSparklineDialogs.tsx';
import { CellTypeSettingBody } from './CellTypeSettingDialogs.tsx';
import {
  BarcodeBody,
  MoveChartBody,
  PageHeaderFooter,
  PageMargins,
  PageSheetTab,
  PageSetupPage,
  SlicerFieldList,
} from './InsertDialogs.tsx';
import {
  FindOptions,
  FindOptionsRow,
  FindResultsSection,
} from './FindDialog.tsx';
import { SettingsBody } from './SettingsDialog.tsx';
import { BuiltInFileIconsEditor, TabStyleEditor } from './IconStyleEditors.tsx';
import { sheetSettingTabs, spreadSettingTabs } from '../settings-model.ts';
import { NameManager } from './NameManager.tsx';
import { useTemplateRenderContext } from './template-render-context.ts';
import { ValidationCriteria } from './ValidationCriteria.tsx';
import { renderOtherTemplate } from './renderOtherTemplate.tsx';
import { CellStyleFormatButton } from './CellStyleFormatButton.tsx';

export function renderSpecializedTemplate(
  component: IComponentRenderType,
  ctx: ReturnType<typeof useTemplateRenderContext>,
) {
  const { data, update } = ctx;
  switch (component.type) {
    case 'CellStyleFormatButton':
      return <CellStyleFormatButton designer={ctx.designer} />;
    case 'BarcodeBody':
      return <BarcodeBody data={data} update={update} />;
    case 'MoveChartBody':
      return <MoveChartBody data={data} update={update} />;
    case 'SlicerFieldList':
      return <SlicerFieldList data={data} update={update} />;
    case 'PageSetupPage':
      return <PageSetupPage data={data} ctx={ctx} update={update} />;
    case 'PageMargins':
      return <PageMargins data={data} ctx={ctx} update={update} />;
    case 'PageHeaderFooter':
      return <PageHeaderFooter data={data} ctx={ctx} update={update} />;
    case 'PageSheetTab':
      return <PageSheetTab data={data} ctx={ctx} update={update} />;
    case 'FindOptions':
      return (
        <FindOptions data={data} update={update} designer={ctx.designer} />
      );
    case 'FindOptionsRow':
      return (
        <FindOptionsRow data={data} update={update} designer={ctx.designer} />
      );
    case 'FindResultsSection':
      return <FindResultsSection data={data} />;
    case 'ValidationCriteria':
      return (
        <ValidationCriteria
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'NameManager':
      return (
        <NameManager designer={ctx.designer} data={data} update={update} />
      );
    case 'InsertFunctionEditor':
      return (
        <InsertFunctionBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'GoToEditor':
      return <GoToBody designer={ctx.designer} data={data} update={update} />;
    case 'GoToSpecialEditor':
      return (
        <GoToSpecialBody designer={ctx.designer} data={data} update={update} />
      );
    case 'SeriesEditor':
      return <SeriesBody designer={ctx.designer} data={data} update={update} />;
    case 'NewTableStyleEditor':
      return (
        <NewTableStyleBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    /* TASK 93: the New Pivot Table Style dialog body. */
    case 'NewPivotStyleEditor':
      return (
        <NewPivotStyleBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    /* TASK 93 item 3: the per-type formula sparkline dialogs. */
    case 'FormulaSparklineEditor':
      return (
        <FormulaSparklineBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    /* TASK 144: the Cell Types gallery setting dialogs (11 dedicated types). */
    case 'CellTypeSettingEditor':
      return (
        <CellTypeSettingBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'CellStatesManagerEditor':
      return (
        <CellStatesManagerBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'CreateCellStateEditor':
      return (
        <CreateCellStateBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'NewFormattingRuleEditor':
      return (
        <NewFormattingRuleBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'RuleManagerEditor':
      return (
        <RuleManagerBody designer={ctx.designer} data={data} update={update} />
      );
    /* TASK 109: the Conditional Format quick rules (Greater Than…, Top 10 Items…, …). */
    case 'CfQuickRuleEditor':
      return (
        <CfQuickRuleBody designer={ctx.designer} data={data} update={update} />
      );
    case 'ChangeChartTypeEditor':
      return (
        <ChangeChartTypeBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    /* TASK 109: the Insert ▸ Charts dialog body. */
    case 'InsertChartEditor':
      return (
        <InsertChartBody designer={ctx.designer} data={data} update={update} />
      );
    /* TASK 116: the Select Data Source dialog and its sub-dialogs. */
    case 'SelectDataEditor':
      // The Select Data template's controller initializes this specific draft in the generic data bag.
      return (
        <SelectDataBody
          designer={ctx.designer}
          data={data as typeof data & SelectDataDraft}
          update={update}
        />
      );
    case 'HiddenEmptyCellsEditor':
      return <HiddenEmptyCellsBody data={data} update={update} />;
    case 'FunctionArgumentsEditor':
      return (
        <FunctionArgumentsBody
          designer={ctx.designer}
          data={data}
          update={update}
        />
      );
    case 'SpreadSettingsEditor':
      return (
        <SettingsBody
          designer={ctx.designer}
          data={data}
          update={update}
          tabs={spreadSettingTabs}
          kind="spread"
        />
      );
    case 'SheetSettingsEditor':
      return (
        <SettingsBody
          designer={ctx.designer}
          data={data}
          update={update}
          tabs={sheetSettingTabs}
          kind="sheet"
        />
      );
    case 'BuiltInFileIconsEditor':
      return <BuiltInFileIconsEditor data={data} update={update} />;
    case 'TabStyleEditor':
      return <TabStyleEditor data={data} update={update} />;
    default:
      return renderOtherTemplate(component, ctx);
  }
}
