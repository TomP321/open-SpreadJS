
/**
 * Catalog of common event names, separate from sheet and workbook events.
 * @remarks Partial: CurrentUserChanged is exposed as a constant; UserManager
 * currently dispatches identity changes under the string 'currentChanged'.
 */
export class CommonEvents {
  static CurrentUserChanged = 'CurrentUserChanged';
}
