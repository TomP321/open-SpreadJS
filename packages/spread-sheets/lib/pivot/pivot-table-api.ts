import type { PivotInitializationApi } from './pivot-table-initialization.ts';
import type { PivotIdentityPositionApi } from './pivot-table-identity-position.ts';
import type { PivotAppearanceApi } from './pivot-table-appearance.ts';
import type { PivotSourceApiApi } from './pivot-table-source-api.ts';
import type { PivotFieldInfoApi } from './pivot-table-field-info.ts';
import type { PivotFieldAddApi } from './pivot-table-field-add.ts';
import type { PivotFieldUpdateApi } from './pivot-table-field-update.ts';
import type { PivotFieldItemsApi } from './pivot-table-field-items.ts';
import type { PivotSlicerItemsApi } from './pivot-table-slicer-items.ts';
import type { PivotSlicerSelectionApi } from './pivot-table-slicer-selection.ts';
import type { PivotSlicerConnectionsApi } from './pivot-table-slicer-connections.ts';
import type { PivotFilterApiApi } from './pivot-table-filter-api.ts';
import type { PivotSubtotalApiApi } from './pivot-table-subtotal-api.ts';
import type { PivotShowAsApiApi } from './pivot-table-show-as-api.ts';
import type { PivotFormattersApi } from './pivot-table-formatters.ts';
import type { PivotDisplayOptionsApi } from './pivot-table-display-options.ts';
import type { PivotNodeValuesApi } from './pivot-table-node-values.ts';
import type { PivotOverwriteValuesApi } from './pivot-table-overwrite-values.ts';
import type { PivotDataFieldValueApi } from './pivot-table-data-field-value.ts';
import type { PivotDetailsApi } from './pivot-table-details.ts';
import type { PivotAreaRangesApi } from './pivot-table-area-ranges.ts';
import type { PivotStyleApiApi } from './pivot-table-style-api.ts';
import type { PivotConditionalRulesApi } from './pivot-table-conditional-rules.ts';
import type { PivotCalcFieldApiApi } from './pivot-table-calc-field-api.ts';
import type { PivotCalcItemApiApi } from './pivot-table-calc-item-api.ts';
import type { PivotGroupApiApi } from './pivot-table-group-api.ts';
import type { PivotLayoutControlApi } from './pivot-table-layout-control.ts';
import type { PivotRestoreFieldsApi } from './pivot-table-restore-fields.ts';
import type { PivotRangeAreasApi } from './pivot-table-range-areas.ts';
import type { PivotLifecycleApi } from './pivot-table-lifecycle.ts';
import type { PivotSerializeApi } from './pivot-table-serialize.ts';
import type { PivotDeserializeApi } from './pivot-table-deserialize.ts';
import type { PivotJsonApi } from './pivot-table-json.ts';
import type { PivotCacheJsonApi } from './pivot-table-cache-json.ts';
import type { PivotLayoutApplyApi } from './pivot-table-layout-apply.ts';
import type { PivotChangeEventsApi } from './pivot-table-change-events.ts';
// Public method groups installed on the original PivotTable prototype.
declare module './pivot-table.ts' {
  interface PivotTable
    extends
      PivotInitializationApi,
      PivotIdentityPositionApi,
      PivotAppearanceApi,
      PivotSourceApiApi,
      PivotFieldInfoApi,
      PivotFieldAddApi,
      PivotFieldUpdateApi,
      PivotFieldItemsApi,
      PivotSlicerItemsApi,
      PivotSlicerSelectionApi,
      PivotSlicerConnectionsApi,
      PivotFilterApiApi,
      PivotSubtotalApiApi,
      PivotShowAsApiApi,
      PivotFormattersApi,
      PivotDisplayOptionsApi,
      PivotNodeValuesApi,
      PivotOverwriteValuesApi,
      PivotDataFieldValueApi,
      PivotDetailsApi,
      PivotAreaRangesApi,
      PivotStyleApiApi,
      PivotConditionalRulesApi,
      PivotCalcFieldApiApi,
      PivotCalcItemApiApi,
      PivotGroupApiApi,
      PivotLayoutControlApi,
      PivotRestoreFieldsApi,
      PivotRangeAreasApi,
      PivotLifecycleApi,
      PivotSerializeApi,
      PivotDeserializeApi,
      PivotJsonApi,
      PivotCacheJsonApi,
      PivotLayoutApplyApi,
      PivotChangeEventsApi {}
}
