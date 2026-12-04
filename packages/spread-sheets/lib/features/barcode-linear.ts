/*
 * Real linear symbology encoders for the BC_* formulas.
 *
 * Pattern tables below are written from the public symbology specifications
 * (ANSI/AIM BC1-1995 Code 39, AIM BC2 Code 93, ISO/IEC 15417 Code 128, AIM BC3
 * Codabar and the GS1 General Specifications for GS1-128). All functions
 * return module strings ('1' = dark, '0' = light) WITHOUT quiet zones; the
 * renderer adds them.
 */
export { encodeCODE39, code39CheckDigit } from './barcode-code39.ts';
export { encodeCODABAR, codabarLabel } from './barcode-codabar.ts';
export { encodeCODE93, code93Label } from './barcode-code93.ts';
export { encodeCODE128, code128Label } from './barcode-code128.ts';
export { encodeGS1128, gs1128Label } from './barcode-gs1128.ts';
