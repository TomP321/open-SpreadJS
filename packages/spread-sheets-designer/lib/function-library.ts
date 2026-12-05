/*
 * Formula-function library used by the Formulas tab galleries and the function
 * dialogs.
 *
 * The category names, the member lists and the order inside every list are the
 * v19 trial's own: read from the running component through the public designer
 * API (`Designer.getCommand(name).dropdownList`) and from the open Insert
 * Function dialog (`Designer.getTemplate('insertFunctionDialogTemplate')` gives
 * the category order). Descriptions and argument names come from our core's
 * function catalog.
 */

export {
  activeCalcLanguage,
  syncCalcLanguageDescriptions,
  syncCalcLanguageDescriptionsForActivePackage,
  functionDisplayName,
  functionListSeparator,
} from './function-library/calc-language.ts';
export {
  functionDescriptionLocalized,
  functionDescription,
} from './function-library/function-description.ts';
export {
  functionCategories,
  recommendedCategory,
  allCategory,
} from './function-library/category-names.ts';
export { functionCategoryDisplay } from './function-library/category-display.ts';
export {
  ribbonHiddenFunctions,
  ribbonCategories,
  moreFunctionCategories,
  functionGalleryCategories,
} from './function-library/ribbon-categories.ts';
export { categoryFunctions } from './function-library/category-functions.ts';
export { allFunctions } from './function-library/all-functions.ts';
export { ribbonCategoryFunctions } from './function-library/ribbon-category-functions.ts';
export { ribbonFunctions } from './function-library/ribbon-functions.ts';
export { searchFunctions } from './function-library/search-functions.ts';
export {
  categoryList,
  dialogCategories,
  categoryOf,
} from './function-library/dialog-categories.ts';
export {
  functionParameters,
  functionArgumentRows,
  functionSignature,
  formulaFromArguments,
} from './function-library/function-arguments.ts';
