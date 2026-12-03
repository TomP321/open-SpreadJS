import { bool, type RecordValue } from './common.ts';
import { child, children, parseXml, type XmlNode } from './xml.ts';
import { builtinFormats } from './style-formats.ts';
import { defaultTheme, readColor } from './style-colors.ts';
import { borderStyles, hAligns, vAligns } from './style-enums.ts';
/* TASK 155 item 10 (probe `.probe/t155/o2.json`, battery `__runO2`, export→import round trip read
 * through the public API): the trial resolves an imported font into its four long-hands and reports
 * THOSE — `bold 11pt Calibri` becomes `fontSize()="14.6667px"`, `fontWeight()="bold"`,
 * `fontStyle()="normal"`, `fontFamily()="Calibri"`, `font()="normal bold 14.6667px Calibri"`;
 * `20px Arial` -> `normal normal 20px Arial`, `italic 12pt "Times New Roman"` ->
 * `italic normal 16px 'Times New Roman'`, a bare `bold` -> `normal bold 14.6667px Calibri` and a
 * bare `14pt` -> `normal normal 18.6667px Calibri`. Sizes are reported in CSS pixels (points are
 * multiplied by 4/3), anything the file leaves out is filled from the workbook's Normal font
 * (11pt Calibri = 14.6667px, weight and style `normal`), and a multi-word family is quoted. */
const IMPORT_NORMAL_PX = Number(((11 * 4) / 3).toFixed(4)); // 14.6667px, the trial's Normal font size
function importedFontSize(value: string): string {
  const n = parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return `${IMPORT_NORMAL_PX}px`;
  // XLSX `<sz val>` is in points; a unit already carried by the value is respected.
  let px = n;
  if (!/px$/i.test(value)) px = /pc$/i.test(value) ? n * 16 : n * (4 / 3);
  return `${Number(px.toFixed(4))}px`;
}
function importedFamily(name: string): string {
  let quoted = name;
  if (!/^['"].*['"]$/.test(name) && /\s/.test(name)) quoted = `'${name}'`;
  return quoted;
}
function readFont(n: XmlNode|undefined,theme:string[]):RecordValue {
  if(!n)return {};const s:RecordValue={};const name=child(n,'name')?.attrs.val,size=child(n,'sz')?.attrs.val;
  const bold=child(n,'b'),italic=child(n,'i');
  if(name)s.fontFamily=importedFamily(name);
  s.fontSize=importedFontSize(size??'11');
  s.fontWeight=bold&&bool(bold.attrs.val,true)?'bold':'normal';
  s.fontStyle=italic&&bool(italic.attrs.val,true)?'italic':'normal';
  s.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily??'Calibri'}`;
  const c=readColor(child(n,'color'),theme);if(c)s.foreColor=c;
  if(child(n,'u'))s.textDecoration=child(n,'u')?.attrs.val==='double'?2:1;if(child(n,'strike'))s.textDecoration=Number(s.textDecoration??0)|4;
  const scheme=child(n,'scheme')?.attrs.val;if(scheme)s.themeFont=scheme==='major'?'Headings':'Body';
  return s;
}
function readFill(n:XmlNode|undefined,theme:string[]):RecordValue {const p=child(n,'patternFill');const c=readColor(child(p,'fgColor'),theme);return p?.attrs.patternType==='solid'&&c?{backColor:c}:{};}
function readBorder(n:XmlNode|undefined,theme:string[]):RecordValue {
  const s:RecordValue={};for(const [xml,key] of [['left','borderLeft'],['right','borderRight'],['top','borderTop'],['bottom','borderBottom'],['diagonal','diagonalDown']]){const b=child(n,xml);if(!b?.attrs.style)continue;const style=borderStyles.indexOf(b.attrs.style);s[key]={color:readColor(child(b,'color'),theme)??'#000000',style:Math.max(0,style)};if(xml==='diagonal'){if(bool(n?.attrs.diagonalUp))s.diagonalUp=s[key];if(!bool(n?.attrs.diagonalDown))delete s[key];}}return s;
}
export interface ReadStyles { styles: RecordValue[]; formats:string[]; dxfs:RecordValue[]; theme:string[] }
export function readStyles(xml:string,theme:string[]=defaultTheme): ReadStyles {
  const root=xml?parseXml(xml):undefined;
  const fontNodes=children(child(root,'fonts'),'font'),fonts=fontNodes.map(n=>readFont(n,theme)),fills=children(child(root,'fills'),'fill').map(n=>readFill(n,theme)),borders=children(child(root,'borders'),'border').map(n=>readBorder(n,theme));
  const formats:Record<number,string>={...builtinFormats};for(const n of children(child(root,'numFmts'),'numFmt'))formats[+n.attrs.numFmtId]=n.attrs.formatCode;
  const all=children(child(root,'cellXfs'),'xf');const effectiveFormats:string[]=[];
  const styles=all.map(n=>{const a=n.attrs;const s:RecordValue={vAlign:2,...fonts[+(a.fontId??0)],...fills[+(a.fillId??0)],...borders[+(a.borderId??0)]};
    // TASK 115 (official trial probe, off-fmt.xlsx + `.probe/t115` import dump): a cell xf whose font
    // carries no colour is stored as EXPLICIT auto by the trial (`getStyle(0,0).foreColor === null` on
    // the imported cell style) — such cells never inherit the sheet default's `Text 1` colour, while
    // cells without any own xf do. Mark those styles with `foreColor: null` to reproduce both.
    const fi=+(a.fontId??0);if(fontNodes[fi]&&readColor(child(fontNodes[fi],'color'),theme)===undefined)s.foreColor=null;
    const format=formats[+(a.numFmtId??0)]??'General';effectiveFormats.push(format);if(format!=='General')s.formatter=format;
    const al=child(n,'alignment');if(al){const a=al.attrs;if(a.horizontal)s.hAlign=Math.max(0,hAligns.indexOf(a.horizontal));if(a.vertical)s.vAlign=Math.max(0,vAligns.indexOf(a.vertical));if(a.wrapText!==undefined)s.wordWrap=bool(a.wrapText);if(a.shrinkToFit!==undefined)s.shrinkToFit=bool(a.shrinkToFit);if(a.indent)s.textIndent=+a.indent;if(a.textRotation){const rotation=+a.textRotation;if(rotation===255)s.textOrientation=255;else s.textOrientation=rotation>90?90-rotation:rotation;}}
    const protection=child(n,'protection');if(protection?.attrs.locked!==undefined)s.locked=bool(protection.attrs.locked);if(protection?.attrs.hidden!==undefined)s.hidden=bool(protection.attrs.hidden);if(bool(a.quotePrefix))s.quotePrefix=true;
    return s;});
  // TASK 115 (excf probe): Excel CF dxf fills carry the colour in <bgColor> with NO patternType
  // (trial applies it as backColor); normal cell fills keep the strict solid+fgColor semantics.
  const dxfFill=(n:XmlNode|undefined):RecordValue=>{const p=child(n,'patternFill');const c=readColor(child(p,'fgColor'),theme)??readColor(child(p,'bgColor'),theme);return c?{backColor:c}:{};};
  const dxfs=children(child(root,'dxfs'),'dxf').map(n=>({...readFont(child(n,'font'),theme),...dxfFill(child(n,'fill')),...readBorder(child(n,'border'),theme),...(child(n,'numFmt')?{formatter:child(n,'numFmt')!.attrs.formatCode}:{})}));
  return {styles:styles.length?styles:[{}],formats:effectiveFormats.length?effectiveFormats:['General'],dxfs,theme};
}
