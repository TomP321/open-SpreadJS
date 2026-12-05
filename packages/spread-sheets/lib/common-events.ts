
/**
 * Catalogo dei nomi degli eventi comuni, distinto dagli eventi del foglio e del workbook.
 * @remarks Parziale: CurrentUserChanged è esposto come costante; UserManager
 * attualmente notifica i cambi di identità con la stringa 'currentChanged'.
 */
export class CommonEvents {
  static CurrentUserChanged = 'CurrentUserChanged';
}
