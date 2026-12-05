/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 149 Italian battery (apps/designer-compare enum-*-it-ours): dialog labels and validation
 * messages the Italian Designer must show in Italian. Keys cited here are looked up by the dialog
 * code (`dialogs`/`formatDialog`/`messages` trees) and were missing or hardcoded English in the
 * battery dump — each test pins the Italian value now rendered.
 */
import { describe, expect, it } from 'vitest';
import { italianResources } from '../lib/main.ts';

const d = (italianResources as any).dialogs;
const f = (italianResources as any).formatDialog;
const m = (italianResources as any).messages;

describe('TASK 149 Italian dialog keys (it enum)', () => {
  it('Corner Fold position check-boxes on the Decoration tab', () => {
    expect(d.foldLeftTop).toBe('In alto a sinistra');
    expect(d.foldRightTop).toBe('In alto a destra');
    expect(d.foldLeftBottom).toBe('In basso a sinistra');
    expect(d.foldRightBottom).toBe('In basso a destra');
  });
  it('DV Highlight Style Position combo (position + option names)', () => {
    expect(d.position).toBe('Posizione:');
    expect(d.topLeft).toBe('In alto a sinistra');
    expect(d.outsideLeft).toBe('Esterno sinistro');
    expect(d.outsideRight).toBe('Esterno destro');
  });
  it('Page Setup margins, print area and titles fields', () => {
    expect(d.marginTop).toBe('Superiore:');
    expect(d.marginLeft).toBe('Sinistro:');
    expect(d.marginRight).toBe('Destro:');
    expect(d.marginBottom).toBe('Inferiore:');
    expect(d.printArea).toBe('Area di stampa:');
    expect(d.rowsToRepeatAtTop).toBe('Righe da ripetere in alto:');
    expect(d.columnsToRepeatAtLeft).toBe('Colonne da ripetere a sinistra:');
    expect(d.horizontally).toBe('Orizzontalmente');
    expect(d.vertically).toBe('Verticalmente');
    expect(d.gridlines).toBe('Griglie');
    expect(d.showBorders).toBe('Mostra bordi');
    expect(d.blackAndWhite).toBe('Bianco e nero');
    expect(d.rowAndColumnHeadings).toBe('Intestazioni di riga e colonna');
    expect(d.differentOddAndEvenPages).toBe(
      'Diverso per le pagine pari e dispari',
    );
    expect(d.differentFirstPage).toBe('Diverso per la prima pagina');
  });
  it('Format Cells Border edge buttons and corner-radius inputs', () => {
    expect(d.topLine).toBe('Riga superiore');
    expect(d.horizontalInnerLine).toBe('Riga interna orizzontale');
    expect(d.bottomLine).toBe('Riga inferiore');
    expect(d.topLeftRadius).toBe('Raggio angolo superiore sinistro');
    expect(d.bottomRightRadius).toBe('Raggio angolo inferiore destro');
  });
  it('Format Cells color labels via the formatDialog tree (fmt helper)', () => {
    expect(f.color2).toBe('Colore:');
    expect(f.textWord).toBe('Testo');
  });
  it('New Name / Go To validation messages in the messages tree (ex/new-name)', () => {
    expect(m.nameNotValid).toBe('Il nome immesso non è valido.');
    expect(m.nameNotValidOrConflict).toContain('sintassi errata');
    expect(m.nameAlreadyExists).toBe(
      'Il nome immesso esiste già. Immettere un nome univoco.',
    );
    expect(m.enterReferenceOrFormula).toBe(
      'Immettere un riferimento o una formula.',
    );
  });
});
