import { T } from './t.ts';

/** First line of the rule description box, per rule type (reference wording). */
export function cfEditorCaption(type: number): string {
  switch (type) {
    case 0:
      return T(
        'ruleCaptionAllCells',
        'Format all cells based on their values:',
      );
    case 2:
      return T('ruleCaptionRank', 'Format cells that rank in the:');
    case 3:
      return T('ruleCaptionAverage', 'Format cells that are:');
    case 4:
      return T('ruleCaptionUnique', 'Format all:');
    case 5:
      return T(
        'ruleCaptionFormula',
        'Format values where this formula is true:',
      );
    default:
      return T('ruleCaptionContain', 'Format only cells with:');
  }
}
