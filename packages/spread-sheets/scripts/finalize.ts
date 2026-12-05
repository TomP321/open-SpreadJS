import fs from 'node:fs';
import { annotateContract, modelContractDocs } from './contract-docs.ts';
import { formattingContractDocs } from './formatting-contract-docs.ts';
import { commandContractDocs } from './command-contract-docs.ts';
import { validationContractDocs } from './validation-contract-docs.ts';
import { conditionalFormattingContractDocs } from './conditional-formatting-contract-docs.ts';
import { filterOutlineContractDocs } from './filter-outline-contract-docs.ts';
import { tableBindingContractDocs } from './table-binding-contract-docs.ts';
import { commentContractDocs } from './comment-contract-docs.ts';
import { cellTypeContractDocs } from './cell-type-contract-docs.ts';
import { cellExtrasContractDocs } from './cell-extras-contract-docs.ts';
import { drawingContractDocs } from './drawing-contract-docs.ts';
import { shapeEnumContractDocs } from './shape-enum-contract-docs.ts';
import { rangeOperationsContractDocs } from './range-operations-contract-docs.ts';
import { domControlsContractDocs } from './dom-controls-contract-docs.ts';
import { slicerContractDocs } from './slicer-contract-docs.ts';
import { dataContractDocs } from './data-contract-docs.ts';
import { tableSheetContractDocs } from './tablesheet-contract-docs.ts';
import { pivotClassContractDocs } from './pivot-class-contract-docs.ts';
import { pivotEnumContractDocs } from './pivot-enum-contract-docs.ts';
import { calcContractDocs } from './calc-contract-docs.ts';
import { reportScenarioContractDocs } from './report-scenario-contract-docs.ts';
import { printContractDocs } from './print-contract-docs.ts';
import { sparklineContractDocs } from './sparkline-contract-docs.ts';
import { dataChartContractDocs } from './datachart-contract-docs.ts';
import { ganttContractDocs } from './gantt-contract-docs.ts';
import { workbookMetadataContractDocs } from './workbook-metadata-contract-docs.ts';
import { styleEnumContractDocs } from './style-enum-contract-docs.ts';
import { cellMutationContractDocs } from './cell-mutation-contract-docs.ts';
import { integrationContractDocs } from './integration-contract-docs.ts';
import { chartContractDocs } from './chart-contract-docs.ts';
import { barcodeContractDocs } from './barcode-contract-docs.ts';

// Vite's single-entry declaration bundling uses package.json's types path.
for (const ext of ['d.ts', 'd.cts']) {
  fs.renameSync(
    `dist/gc.spread.sheets.${ext}`,
    `dist/gc.spread.sheets.internals.${ext}`,
  );
}
const contract = annotateContract(
  fs.readFileSync('lib/generated/contract.txt', 'utf8'),
  new Map([
    ...modelContractDocs(),
    ...formattingContractDocs(),
    ...commandContractDocs(),
    ...validationContractDocs(),
    ...conditionalFormattingContractDocs(),
    ...filterOutlineContractDocs(),
    ...tableBindingContractDocs(),
    ...commentContractDocs(),
    ...cellTypeContractDocs(),
    ...cellExtrasContractDocs(),
    ...drawingContractDocs(),
    ...shapeEnumContractDocs(),
    ...rangeOperationsContractDocs(),
    ...domControlsContractDocs(),
    ...slicerContractDocs(),
    ...dataContractDocs(),
    ...tableSheetContractDocs(),
    ...pivotClassContractDocs(),
    ...pivotEnumContractDocs(),
    ...calcContractDocs(),
    ...reportScenarioContractDocs(),
    ...printContractDocs(),
    ...sparklineContractDocs(),
    ...dataChartContractDocs(),
    ...ganttContractDocs(),
    ...workbookMetadataContractDocs(),
    ...styleEnumContractDocs(),
    ...cellMutationContractDocs(),
    ...integrationContractDocs(),
    ...barcodeContractDocs(),
    ...chartContractDocs(),
  ]),
);
// Only `productInfo` is declared beyond the vendor contract (it is measured on the trial
// runtime). The barcode layer's `_registerBarcodeFunctions` hook is deliberately undeclared
// and non-enumerable so the public surface equals the d.ts (TASK 73).
const extras =
  '\ndeclare namespace GC.Spread.Sheets {\n  const productInfo: { readonly name: string; readonly version: string };\n}\n';
const namedExports =
  '\nexport { GC };\nexport import Spread = GC.Spread;\nexport import Data = GC.Data;\nexport import Pivot = GC.Pivot;\n';
for (const ext of ['d.ts', 'd.cts']) {
  fs.writeFileSync(
    `dist/gc.spread.sheets.${ext}`,
    contract + extras + namedExports,
  );
}
