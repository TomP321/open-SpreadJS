/**
 * TASK 124 (it-IT function names): the localized Italian names parse through the calc
 * language package and answer exactly what the same English formula answers — pinned here
 * against the official SpreadJS 19.2.5 trial's answers recorded in the TASK 124 battery
 * (`.probe/t124/battery-official-en.json`, English side; the localized call produces the
 * same value on our engine, verified in TASK 126).
 *
 * With the `it` package active the argument separator is `;` and the decimal point is `,`
 * (the it-it culture), so the localized forms below use `;` between arguments.
 *
 * Grid: A1:A3 = 1,2,3; B1:C3 = 4|abc / 5|null / TRUE|0; D1 = formula `=1/0` (#DIV/0!).
 */
import { afterEach, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const LP = GC.Spread.CalcEngine.LanguagePackages;

afterEach(() => {
  LP.languagePackages(null);
});

const CASES: { id: string; formula: string; expect: unknown }[] = [
  {
    id: 'AGGREGATE#0',
    formula: 'AGGREGA(1;2;3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BAHTTEXT#5',
    formula: 'BAHTTESTO(0)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BESSELK#0',
    formula: 'BESSEL.K(1;2)',
    expect: { t: 'num', v: 1.62483889863518 },
  },
  {
    id: 'BESSELY#0',
    formula: 'BESSEL.Y(1;2)',
    expect: { t: 'num', v: -1.65068260681625 },
  },
  {
    id: 'BIN2HEX#1',
    formula: 'BINARIO.HEX("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BIN2HEX#5',
    formula: 'BINARIO.HEX(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'BIN2OCT#1',
    formula: 'BINARIO.OCT("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BIN2OCT#5',
    formula: 'BINARIO.OCT(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'CHIINV#0', formula: 'INV.CHI(1;2)', expect: { t: 'num', v: 0 } },
  {
    id: 'CHITEST#1',
    formula: 'TEST.CHI("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'CHITEST#4',
    formula: 'TEST.CHI(D1;1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'CORREL#2',
    formula: 'CORRELAZIONE(A1:A3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'CORREL#3',
    formula: 'CORRELAZIONE(B1:C3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  { id: 'COUNTIF#3', formula: 'CONTA.SE(B1:C3;1)', expect: { t: 'num', v: 1 } },
  {
    id: 'COUNTIFS#2',
    formula: 'CONTA.PIÙ.SE(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COUNTIFS#3',
    formula: 'CONTA.PIÙ.SE(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COUNTIFS#4',
    formula: 'CONTA.PIÙ.SE(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COVAR#0',
    formula: 'COVARIANZA(1;2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'COVAR#1',
    formula: 'COVARIANZA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COVAR#2',
    formula: 'COVARIANZA(A1:A3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'CRITBINOM#0',
    formula: 'CRIT.BINOM(1;2;3)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'CRITBINOM#5',
    formula: 'CRIT.BINOM(0;-1;10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DATE#5',
    formula: 'DATA(0;-1;10000000000)',
    expect: { t: 'str', v: '/OADate(NaN)/' },
  },
  {
    id: 'DATE#6',
    formula: 'DATA(DATE(2023;1;1);DATE(1900;2;28);DATE(2023;1;1))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DAVERAGE#2',
    formula: 'DB.MEDIA(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DAVERAGE#3',
    formula: 'DB.MEDIA(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DAVERAGE#4',
    formula: 'DB.MEDIA(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'DAYS#5', formula: 'GIORNI(0;-1)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'DAYS360#5',
    formula: 'GIORNO360(0;-1;10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DBCS#4',
    formula: 'ORDINAMENTO.DBCS(D1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'DBCS#5', formula: 'ORDINAMENTO.DBCS(0)', expect: { t: 'str', v: '' } },
  {
    id: 'DCOUNT#2',
    formula: 'DB.CONTA.NUMERI(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNT#3',
    formula: 'DB.CONTA.NUMERI(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNT#4',
    formula: 'DB.CONTA.NUMERI(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNTA#2',
    formula: 'DB.CONTA.VALORI(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNTA#3',
    formula: 'DB.CONTA.VALORI(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNTA#4',
    formula: 'DB.CONTA.VALORI(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DEC2BIN#5',
    formula: 'DECIMALE.BINARIO(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DEC2HEX#5',
    formula: 'DECIMALE.HEX(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DEC2OCT#5',
    formula: 'DECIMALE.OCT(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DMAX#2',
    formula: 'DB.MAX(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMAX#3',
    formula: 'DB.MAX(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMAX#4',
    formula: 'DB.MAX(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMIN#2',
    formula: 'DB.MIN(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMIN#3',
    formula: 'DB.MIN(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMIN#4',
    formula: 'DB.MIN(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'DOLLAR#5', formula: 'VALUTA(0;-1)', expect: { t: 'str', v: '$0' } },
  {
    id: 'DOLLARDE#5',
    formula: 'VALUTA.DEC(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DOLLARFR#5',
    formula: 'VALUTA.FRAZ(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DPRODUCT#2',
    formula: 'DB.PRODOTTO(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DPRODUCT#3',
    formula: 'DB.PRODOTTO(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DPRODUCT#4',
    formula: 'DB.PRODOTTO(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEV#2',
    formula: 'DB.DEV.ST(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEV#3',
    formula: 'DB.DEV.ST(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEV#4',
    formula: 'DB.DEV.ST(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEVP#2',
    formula: 'DB.DEV.ST.POP(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEVP#3',
    formula: 'DB.DEV.ST.POP(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEVP#4',
    formula: 'DB.DEV.ST.POP(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSUM#2',
    formula: 'DB.SOMMA(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSUM#3',
    formula: 'DB.SOMMA(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSUM#4',
    formula: 'DB.SOMMA(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVAR#2',
    formula: 'DB.VAR(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVAR#3',
    formula: 'DB.VAR(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVAR#4',
    formula: 'DB.VAR(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVARP#2',
    formula: 'DB.VAR.POP(A1:A3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVARP#3',
    formula: 'DB.VAR.POP(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVARP#4',
    formula: 'DB.VAR.POP(D1;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ENCODEURL#0',
    formula: 'CODIFICA.URL()',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'FINV#0', formula: 'INV.F(1;2;3)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'FORMULATEXT#2',
    formula: 'TESTO.FORMULA(A1:A3)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'FORMULATEXT#3',
    formula: 'TESTO.FORMULA(B1:C3)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'FREQUENCY#1',
    formula: 'FREQUENZA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'FTEST#1',
    formula: 'TEST.F("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'GAMMAINV#0',
    formula: 'INV.GAMMA(1;2;3)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'GCD#3',
    formula: 'MCD(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'GETPIVOTDATA#2',
    formula: 'INFO.DATI.TAB.PIVOT(A1:A3;1;2)',
    expect: { t: 'err', v: '#REF!' },
  },
  {
    id: 'GETPIVOTDATA#3',
    formula: 'INFO.DATI.TAB.PIVOT(B1:C3;1;2)',
    expect: { t: 'err', v: '#REF!' },
  },
  {
    id: 'GETPIVOTDATA#4',
    formula: 'INFO.DATI.TAB.PIVOT(D1;1;2)',
    expect: { t: 'err', v: '#REF!' },
  },
  { id: 'GROWTH#0', formula: 'CRESCITA(1;2;3)', expect: { t: 'num', v: 1 } },
  { id: 'GROWTH#1', formula: 'CRESCITA(1;2;3;4)', expect: { t: 'num', v: 1 } },
  {
    id: 'GROWTH#2',
    formula: 'CRESCITA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HEX2BIN#1',
    formula: 'HEX.BINARIO("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HEX2BIN#5',
    formula: 'HEX.BINARIO(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'HEX2DEC#1',
    formula: 'HEX.DECIMALE("foo")',
    expect: { t: 'num', v: 15 },
  },
  {
    id: 'HEX2OCT#1',
    formula: 'HEX.OCT("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HEX2OCT#5',
    formula: 'HEX.OCT(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'HLOOKUP#0',
    formula: 'CERCA.ORIZZ(1;2;3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HLOOKUP#1',
    formula: 'CERCA.ORIZZ(1;2;3;4)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HLOOKUP#2',
    formula: 'CERCA.ORIZZ("foo";"bar";1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HYPERLINK#0',
    formula: 'COLLEG.IPERTESTUALE(1;2)',
    expect: { t: 'num', v: 2 },
  },
  {
    id: 'HYPERLINK#2',
    formula: 'COLLEG.IPERTESTUALE(A1:A3;1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HYPERLINK#3',
    formula: 'COLLEG.IPERTESTUALE(B1:C3;1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HYPGEOMDIST#5',
    formula: 'DISTRIB.IPERGEOM(0;-1;10000000000;0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'IMCSC#5', formula: 'COMP.CSC(0)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'IMCSCH#0',
    formula: 'COMP.CSCH(1)',
    expect: { t: 'str', v: '0.8509181282393216' },
  },
  { id: 'IMLN#5', formula: 'COMP.LN(0)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'IMLOG10#5',
    formula: 'COMP.LOG10(0)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'IMLOG2#5', formula: 'COMP.LOG2(0)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'IMPOWER#1',
    formula: 'COMP.POTENZA("foo";"bar")',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMPOWER#5',
    formula: 'COMP.POTENZA(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMPRODUCT#2',
    formula: 'COMP.PRODOTTO(A1:A3;1;2)',
    expect: { t: 'str', v: '12' },
  },
  {
    id: 'IMPRODUCT#3',
    formula: 'COMP.PRODOTTO(B1:C3;1;2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMPRODUCT#4',
    formula: 'COMP.PRODOTTO(D1;1;2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMSEC#0',
    formula: 'COMP.SEC(1)',
    expect: { t: 'str', v: '1.8508157176809255' },
  },
  {
    id: 'IMSECH#0',
    formula: 'COMP.SECH(1)',
    expect: { t: 'str', v: '0.6480542736638855' },
  },
  {
    id: 'IMSUM#2',
    formula: 'COMP.SOMMA(A1:A3;1;2)',
    expect: { t: 'str', v: '9' },
  },
  {
    id: 'IMSUM#3',
    formula: 'COMP.SOMMA(B1:C3;1;2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMSUM#4',
    formula: 'COMP.SOMMA(D1;1;2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'INDEX#6',
    formula: 'INDICE(0;-1;10000000000;0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'INTERCEPT#1',
    formula: 'INTERCETTA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'INTERCEPT#2',
    formula: 'INTERCETTA(A1:A3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'INTERCEPT#3',
    formula: 'INTERCETTA(B1:C3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'ISFORMULA#0',
    formula: 'VAL.FORMULA(1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ISFORMULA#1',
    formula: 'VAL.FORMULA("foo")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ISFORMULA#5',
    formula: 'VAL.FORMULA(0)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'KURT#2',
    formula: 'CURTOSI(A1:A3;1;2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'KURT#3',
    formula: 'CURTOSI(B1:C3;1;2)',
    expect: { t: 'num', v: -4.33910034602076 },
  },
  {
    id: 'KURT#5',
    formula: 'CURTOSI(0;-1;10000000000;0.5)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'LCM#5',
    formula: 'MCM(0;-1;10000000000;0.5)',
    expect: { t: 'num', v: 0 },
  },
  { id: 'LINEST#0', formula: 'REGR.LIN(1;2;3)', expect: { t: 'num', v: 0 } },
  { id: 'LINEST#1', formula: 'REGR.LIN(1;2;3;4)', expect: { t: 'num', v: 0 } },
  {
    id: 'LINEST#2',
    formula: 'REGR.LIN("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'LOGEST#0', formula: 'REGR.LOG(1;2;3)', expect: { t: 'num', v: 0 } },
  { id: 'LOGEST#1', formula: 'REGR.LOG(1;2;3;4)', expect: { t: 'num', v: 0 } },
  {
    id: 'LOGEST#2',
    formula: 'REGR.LOG("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LOGINV#0',
    formula: 'INV.LOGNORM(1;2;3)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'LOGINV#5',
    formula: 'INV.LOGNORM(0;-1;10000000000)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'MATCH#1',
    formula: 'CONFRONTA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'MATCH#5',
    formula: 'CONFRONTA(0;-1;10000000000)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'MULTINOMIAL#3',
    formula: 'MULTINOMIALE(B1:C3;1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'N#2', formula: 'NUM(A1:A3)', expect: { t: 'num', v: 1 } },
  { id: 'N#3', formula: 'NUM(B1:C3)', expect: { t: 'num', v: 4 } },
  {
    id: 'NETWORKDAYS#5',
    formula: 'GIORNI.LAVORATIVI.TOT(0;-1;10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'NORMINV#0',
    formula: 'INV.NORM(1;2;3)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'NORMINV#5',
    formula: 'INV.NORM(0;-1;10000000000)',
    expect: { t: 'num', v: -1.79769e308 },
  },
  {
    id: 'NORMSINV#0',
    formula: 'INV.NORM.ST(1)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'NORMSINV#5',
    formula: 'INV.NORM.ST(0)',
    expect: { t: 'num', v: -1.79769e308 },
  },
  {
    id: 'OCT2BIN#1',
    formula: 'OCT.BINARIO("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OCT2BIN#5',
    formula: 'OCT.BINARIO(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'OCT2HEX#1',
    formula: 'OCT.HEX("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OCT2HEX#5',
    formula: 'OCT.HEX(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'OFFSET#0',
    formula: 'SCARTO(1;2;3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OFFSET#1',
    formula: 'SCARTO(1;2;3;4;5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OFFSET#2',
    formula: 'SCARTO("foo";"bar";1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'PERCENTRANK#3',
    formula: 'PERCENT.RANGO(B1:C3;1;2)',
    expect: { t: 'num', v: 0.33 },
  },
  {
    id: 'PROB#0',
    formula: 'PROBABILITÀ(1;2;3)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'PROB#1',
    formula: 'PROBABILITÀ(1;2;3;4)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'PROB#2',
    formula: 'PROBABILITÀ("foo";"bar";1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ROMAN#5',
    formula: 'ROMANO(0;-1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'RSQ#1',
    formula: 'RQ("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'RSQ#2', formula: 'RQ(A1:A3;1)', expect: { t: 'err', v: '#N/A' } },
  { id: 'RSQ#3', formula: 'RQ(B1:C3;1)', expect: { t: 'err', v: '#N/A' } },
  {
    id: 'SERIESSUM#5',
    formula: 'SOMMA.SERIE(0;-1;10000000000;0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'SLOPE#1',
    formula: 'PENDENZA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'SLOPE#2',
    formula: 'PENDENZA(A1:A3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'SLOPE#3',
    formula: 'PENDENZA(B1:C3;1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'STEYX#0',
    formula: 'ERR.STD.YX(1;2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'STEYX#1',
    formula: 'ERR.STD.YX("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'STEYX#5',
    formula: 'ERR.STD.YX(0;-1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SUMX2MY2#1',
    formula: 'SOMMA.DIFF.Q("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'SUMX2PY2#1',
    formula: 'SOMMA.SOMMA.Q("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'SUMXMY2#1',
    formula: 'SOMMA.Q.DIFF("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'TREND#0', formula: 'TENDENZA(1;2;3)', expect: { t: 'num', v: 1 } },
  { id: 'TREND#1', formula: 'TENDENZA(1;2;3;4)', expect: { t: 'num', v: 1 } },
  {
    id: 'TREND#2',
    formula: 'TENDENZA("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TTEST#1',
    formula: 'TEST.T("foo";"bar";1;2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VDB#6',
    formula: 'AMMORT.VAR(0;-1;10000000000;0.5;1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'VLOOKUP#0',
    formula: 'CERCA.VERT(1;2;3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VLOOKUP#1',
    formula: 'CERCA.VERT(1;2;3;4)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VLOOKUP#2',
    formula: 'CERCA.VERT("foo";"bar";1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'WEEKDAY#5',
    formula: 'GIORNO.SETTIMANA(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKDAY#6',
    formula: 'GIORNO.SETTIMANA(DATE(2023;1;1);DATE(1900;2;28))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKNUM#5',
    formula: 'NUM.SETTIMANA(0;-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKNUM#6',
    formula: 'NUM.SETTIMANA(DATE(2023;1;1);DATE(1900;2;28))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WORKDAY#5',
    formula: 'GIORNO.LAVORATIVO(0;-1;10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'XLOOKUP#0',
    formula: 'CERCA.X(1;2;3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XLOOKUP#1',
    formula: 'CERCA.X(1;2;3;4;5;6)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XLOOKUP#2',
    formula: 'CERCA.X("foo";"bar";1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XMATCH#0',
    formula: 'CONFRONTA.X(1;2;3)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'XMATCH#1',
    formula: 'CONFRONTA.X(1;2;3;4)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'ZTEST#0',
    formula: 'TEST.Z(1;2;3)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'ZTEST#1',
    formula: 'TEST.Z("foo";"bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ZTEST#3',
    formula: 'TEST.Z(B1:C3;1;2)',
    expect: { t: 'num', v: 0.0668072012688581 },
  },
];

function norm(v: unknown): { t: string; v?: unknown } {
  if (v === null || v === undefined) return { t: 'empty' };
  if (v instanceof Date) return { t: 'date', v: v.toISOString() };
  if (typeof v === 'number')
    return Number.isFinite(v) ? { t: 'num', v } : { t: 'numinf', v: String(v) };
  if (typeof v === 'boolean') return { t: 'bool', v };
  if (typeof v === 'string')
    return /^#/.test(v) ? { t: 'err', v } : { t: 'str', v: v.slice(0, 80) };
  if (Array.isArray(v)) return { t: 'arr', v: v.slice(0, 12).map(norm) };
  const s = String(v);
  if (s.startsWith('#')) return { t: 'err', v: s };
  return { t: 'obj' };
}

const wb = new GC.Spread.Sheets.Workbook();
const sh = wb.getActiveSheet();
sh.setRowCount(1000);
sh.setColumnCount(30);
sh.setFormula(0, 3, '=1/0'); // D1 = #DIV/0!
sh.setValue(0, 0, 1);
sh.setValue(1, 0, 2);
sh.setValue(2, 0, 3);
sh.setValue(0, 1, 4);
sh.setValue(1, 1, '5');
sh.setValue(2, 1, true);
sh.setValue(0, 2, 'abc');
sh.setValue(1, 2, null);
sh.setValue(2, 2, 0);

for (const c of CASES) {
  it(`${c.id}: ${c.formula}`, () => {
    expect(LP.languagePackages('it')).toBe('it');
    const row = 100 + CASES.indexOf(c);
    sh.setFormula(row, 14, '=' + c.formula);
    wb.calculate();
    let got: unknown;
    try {
      got = sh.getValue(row, 14);
    } catch {
      got = '#THROW';
    }
    const n = norm(got);
    const want = c.expect as { t: string; v?: unknown };
    if (want.t === 'obj') {
      expect(n.t).toBe('obj');
      return;
    }
    if (want.t === 'num') {
      expect(n.t).toBe('num');
      expect(n.v as number).toBeCloseTo(want.v as number, 6);
      return;
    }
    expect(n).toEqual(want);
  });
}
